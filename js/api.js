/* API client. Real mode: POST to Apps Script. Demo mode: run the real backend code in-browser (demo-backend.js). */
window.API = (function () {
  var cfg = window.APP_CONFIG || {};
  var shopParam = (location.search.match(/[?&]shop=([a-z0-9-]+)/i) || [])[1];
  if (shopParam) { localStorage.setItem('gs_shop', shopParam.toLowerCase()); }
  if (location.search.match(/[?&]shop=($|&)/)) { localStorage.removeItem('gs_shop'); } // ?shop= (empty) → master/console
  var shopCode = localStorage.getItem('gs_shop') || '';
  var KEY = 'gs_' + (shopCode || 'master');
  // DEMO mode: no API_URL, or link ?demo=1 (sticky for this browser until ?demo=0) — runs the real backend in-browser, data stays local.
  if (/[?&]demo=1/.test(location.search)) localStorage.setItem('gs_demo', '1'); else if (/[?&]demo=0/.test(location.search)) localStorage.removeItem('gs_demo');
  var isDemo = !cfg.API_URL || localStorage.getItem('gs_demo') === '1';
  if (isDemo) KEY = 'gs_demo';
  var state = { token: localStorage.getItem(KEY + '_token') || '', user: null, settings: {}, masters: null, demo: isDemo, serverVersion: '', modules: null };
  try { state.modules = JSON.parse(localStorage.getItem(KEY + '_modules') || 'null'); } catch (e) { state.modules = null; }
  // Branding: product defaults → cached brand (instant) → fresh brand from the shop's own settings.
  var brand = { code: shopCode, master: !shopCode, product: cfg.PRODUCT_NAME, name: cfg.PRODUCT_NAME, tagline: cfg.PRODUCT_TAGLINE || '', logo: cfg.PRODUCT_LOGO, theme: Object.assign({}, cfg.PRODUCT_THEME), loaded: false };
  try { var cb = JSON.parse(localStorage.getItem(KEY + '_brand') || 'null'); if (cb && cb.name) { Object.assign(brand, cb, { loaded: false }); } } catch (e) { }
  function applyBrand(b) {
    if (!b) return;
    brand.master = !!b.master; brand.name = b.name || cfg.PRODUCT_NAME; brand.tagline = b.tagline || ''; brand.product = b.product || cfg.PRODUCT_NAME;
    brand.logo = b.logo || cfg.PRODUCT_LOGO; brand.theme = Object.assign({}, cfg.PRODUCT_THEME, b.theme || {}); brand.ui_language = b.ui_language; brand.loaded = true;
    try { localStorage.setItem(KEY + '_brand', JSON.stringify({ master: brand.master, name: brand.name, tagline: brand.tagline, product: brand.product, logo: brand.logo, theme: brand.theme })); } catch (e) { }
    if (window.Theme) Theme.apply(brand);
  }
  function loadBrand() { return call('brand.get').then(function (b) { applyBrand(b); return brand; }).catch(function () { return brand; }); }
  var device = (navigator.userAgent.indexOf('Mobile') >= 0 ? 'mobile' : 'desktop') + ' ' + (navigator.platform || '');
  var demoReady = null;

  function loadDemo() {
    if (demoReady) return demoReady;
    demoReady = new Promise(function (resolve, reject) {
      if (window.DemoBackend) return resolve();
      var s = document.createElement('script'); s.src = 'js/demo-backend.js'; s.onload = function () { resolve(); }; s.onerror = function () { reject(new Error('demo backend load failed')); };
      document.head.appendChild(s);
    }).then(function () { window.DemoBackend.init(KEY); });
    return demoReady;
  }

  function call(action, data, opts) {
    opts = opts || {};
    var body = JSON.stringify({ action: action, token: state.token, data: data || {}, device: device, shop: shopCode });
    var p;
    if (state.demo) {
      p = loadDemo().then(function () { return new Promise(function (r) { setTimeout(r, 120); }); }).then(function () { return JSON.parse(window.DemoBackend.doPost(body)); });
    } else {
      p = fetch(cfg.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, redirect: 'follow' })
        .then(function (r) { return r.json(); })
        .catch(function (e) { var er = new Error(navigator.onLine ? t('err_generic') + ' (' + e.message + ')' : t('offline')); er.network = true; throw er; });
    }
    return p.then(function (res) {
      if (res.version) state.serverVersion = res.version;
      if (!res.ok) {
        if (res.code === 401 && action !== 'auth.login') { logoutLocal(); location.hash = '#/login'; }
        var err = new Error(res.error || t('err_generic')); err.code = res.code; throw err;
      }
      return res.data;
    });
  }

  function login(username, password) {
    return call('auth.login', { username: username, password: password }).then(function (d) {
      state.token = d.token; state.user = d.user; state.settings = d.settings || {}; setModules(d.modules); if (d.words) state.words = d.words;
      localStorage.setItem(KEY + '_token', d.token);
      localStorage.setItem(KEY + '_user', JSON.stringify(d.user));
      localStorage.setItem(KEY + '_lastuser', username);
      swNote();
      return d;
    });
  }
  function restore() {
    if (!state.token) return Promise.resolve(null);
    try { state.user = JSON.parse(localStorage.getItem(KEY + '_user') || 'null'); } catch (e) { state.user = null; }
    return call('auth.me').then(function (d) { state.user = d.user; state.settings = d.settings || {}; setModules(d.modules); if (d.words) state.words = d.words; localStorage.setItem(KEY + '_user', JSON.stringify(d.user)); swNote(); return d; }).catch(function () { logoutLocal(); return null; });
  }
  function logout() { return call('auth.logout').catch(function () { }).then(logoutLocal); }
  function logoutLocal() { state.token = ''; state.user = null; state.masters = null; localStorage.removeItem(KEY + '_token'); localStorage.removeItem(KEY + '_user'); clearFast(); swNote(); }
  /** Modules switched on for this shop (Suvidha). Unknown module or no list yet = on. */
  function setModules(m) { if (!m) return; state.modules = m; try { localStorage.setItem(KEY + '_modules', JSON.stringify(m)); } catch (e) { } }
  function on(mod) { return !state.modules || state.modules[mod] !== false; }

  /**
   * fast(action, data): show what we saw last time at once, then refresh quietly.
   * .then(cb) may run twice (saved copy, then fresh copy if it changed). Use only for read screens.
   */
  var FKEY = KEY + '_f_';
  function fast(action, data) {
    var key = FKEY + (state.user ? state.user.id : '') + '_' + action + '_' + JSON.stringify(data || {}), raw = null, cached = null, cbs = [], ecbs = [];
    try { raw = localStorage.getItem(key); if (raw) cached = JSON.parse(raw); } catch (e) { cached = null; raw = null; }
    var api = { then: function (cb) { cbs.push(cb); if (cached !== null) setTimeout(function () { try { cb(cached, true); } catch (e) { console.error(e); } }, 0); return api; }, 'catch': function (cb) { ecbs.push(cb); return api; } };
    call(action, data).then(function (d) {
      var s = JSON.stringify(d); if (s === raw) return;
      try { if (s.length < 200000) localStorage.setItem(key, s); else localStorage.removeItem(key); } catch (e) { clearFast(); }
      cbs.forEach(function (cb) { cb(d, false); });
    }).catch(function (e) { if (cached === null || !e.network) ecbs.forEach(function (cb) { cb(e); }); });
    return api;
  }
  function clearFast() { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(FKEY) === 0) localStorage.removeItem(k); }); } catch (e) { } }

  /** Phone notification. The service worker reads this small note to fetch the newest message when a push arrives. */
  function swNote() {
    try { if (state.demo || !('caches' in window)) return; caches.open('sf-auth').then(function (c) { return c.put('/__sf_auth', new Response(JSON.stringify({ api: cfg.API_URL, token: state.token, shop: shopCode, lang: window.LANG3 ? LANG3() : 'hinglish', name: brand.name }))); }).catch(function () { }); } catch (e) { }
  }
  function pushState() {
    if (state.demo) return Promise.resolve('demo');
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return Promise.resolve('unsupported');
    if (Notification.permission === 'denied') return Promise.resolve('denied');
    return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (s) { return s ? 'on' : 'off'; }, function () { return 'unsupported'; });
  }
  function b64uBytes(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var bin = atob(s), out = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; }
  function pushOn() {
    return Notification.requestPermission().then(function (p) {
      if (p !== 'granted') throw new Error(L('Notification ki permission nahi mili. Phone ki setting mein is site ke liye chalu karein', 'Notification permission was not given. Turn it on for this site in phone settings'));
      return Promise.all([navigator.serviceWorker.ready, call('push.key')]);
    }).then(function (r) { return r[0].pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uBytes(r[1].key) }); })
      .then(function (sub) { swNote(); return call('push.subscribe', { endpoint: sub.endpoint }); });
  }
  function pushOff() {
    return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (s) { if (!s) return; var ep = s.endpoint; return s.unsubscribe().then(function () { return call('push.unsubscribe', { endpoint: ep }).catch(function () { }); }); });
  }
  function lastUser() { return localStorage.getItem(KEY + '_lastuser') || ''; }
  function can(perm) { var u = state.user; if (!u) return false; return u.role === 'super_admin' || (u.permissions || []).indexOf(perm) >= 0; }

  /** Masters cached in memory + localStorage; refreshed after any master write. */
  function masters(force) {
    if (!force && state.masters) return Promise.resolve(state.masters);
    if (!force) { try { var c = JSON.parse(localStorage.getItem(KEY + '_masters') || 'null'); if (c && c.ts > Date.now() - 10 * 60 * 1000) { state.masters = c.data; refreshMastersSoon(); return Promise.resolve(c.data); } } catch (e) { /* ignore */ } }
    return call('masters.all').then(function (m) { state.masters = m; try { localStorage.setItem(KEY + '_masters', JSON.stringify({ ts: Date.now(), data: m })); } catch (e) { /* quota */ } return m; });
  }
  var refreshT = null;
  function refreshMastersSoon() { clearTimeout(refreshT); refreshT = setTimeout(function () { masters(true).then(function () { document.dispatchEvent(new CustomEvent('masters-updated')); }); }, 800); }
  function invalidateMasters() { state.masters = null; localStorage.removeItem(KEY + '_masters'); }

  return { brand: brand, loadBrand: loadBrand, applyBrand: applyBrand, shopCode: shopCode, state: state, call: call, login: login, restore: restore, logout: logout, lastUser: lastUser, can: can, on: on, setModules: setModules, fast: fast, clearFast: clearFast, pushState: pushState, pushOn: pushOn, pushOff: pushOff, swNote: swNote, masters: masters, invalidateMasters: invalidateMasters, KEY: KEY };
})();

/* Quick: kisi bhi voucher ke andar se "+ Naya" (party, khaata, brand). Screen nahi badalti, chhota form upar khulta hai,
   save hote hi nayi cheez usi khaane mein chun li jaati hai. Voucher mein bhara hua kuch nahi chhedta. */
var Quick = (function () {
  var h = UI.h, NEW = '__new__';
  function LL(a, b) { return window.L ? window.L(a, b) : a; }
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9ऀ-ॿ]/g, ''); }
  /** Kisi bhi <select> mein aakhri line "+ Naya ..." jodta hai. create(done) form kholta hai; done({id, name}) par wo chun liya jaata hai. */
  function attach(selEl, label, create) {
    if (!selEl || selEl.__quick) return selEl; selEl.__quick = true;
    var prev = selEl.value;
    selEl.appendChild(h('option', { value: NEW }, '+ ' + label));
    selEl.addEventListener('focus', function () { if (selEl.value !== NEW) prev = selEl.value; });
    selEl.addEventListener('change', function (e) {
      if (selEl.value !== NEW) { prev = selEl.value; return; }
      e.stopImmediatePropagation(); selEl.value = prev;
      create(function (rec) {
        if (!rec || !rec.id) return;
        var had = Array.prototype.filter.call(selEl.options, function (o) { return o.value === String(rec.id); })[0];
        if (!had) selEl.insertBefore(h('option', { value: rec.id }, rec.name), selEl.options[selEl.options.length - 1]);
        selEl.value = rec.id; prev = rec.id; selEl.dispatchEvent(new Event('change'));
      });
    }, true);
    return selEl;
  }
  /** Naam pehle se ho (chhote-bade akshar, space chhod kar) to wahi lauta do, dobara mat banao. */
  function same(list, name) { var n = norm(name); return n ? (list || []).filter(function (x) { return norm(x.name) === n; })[0] : null; }
  function party(kind) { return function (done) { Screens.partyForm({ type: kind || 'Customer' }, function (p) { done(p); }); }; }
  function brand() {
    return function (done) {
      UI.prompt(LL('Naya brand', 'New brand'), LL('Brand ka name', 'Brand name')).then(function (name) {
        name = String(name || '').trim(); if (!name) return;
        var m = API.state.masters || { brands: [] }, had = same(m.brands, name); if (had) return UI.toast('Brand "' + had.name + '" ' + LL('pehle se hai. List se chunein.', 'already exists. Pick it from the list.'), 'err', 5000);
        API.call('quick.brand', { name: name }).then(function (b) { if (m.brands && !same(m.brands, b.name)) m.brands.push(b); API.invalidateMasters(); UI.toast('✔ ' + b.name, 'ok'); done(b); }).catch(function (e) { UI.toast(e.message, 'err', 5000); });
      });
    };
  }
  /** kinds: is khaane mein kis kism ke khaate chalte hain; list: abhi ke khaate (naya isi mein jud jaata hai). */
  function ledger(kinds, list) {
    var NAMES = { Bank: 'Bank A/c', Expense: LL('Expense head', 'Expense head'), Income: LL('Aamdani', 'Income'), Loan: 'Loan', Capital: LL('Partner capital', 'Partner capital') };
    var ok = (kinds || ['Expense']).filter(function (k) { return NAMES[k]; }); if (!ok.length) ok = ['Bank', 'Expense', 'Income', 'Loan', 'Capital'];
    return function (done) {
      var kind = ok[0], name = h('input', { placeholder: LL('Name', 'Name') });
      var chips = h('div', { class: 'chips', style: { flexWrap: 'wrap' } }, ok.map(function (k) { return h('button', { class: 'chip' + (k === kind ? ' on' : ''), onClick: function () { kind = k; Array.prototype.forEach.call(chips.children, function (x) { x.classList.remove('on'); }); this.classList.add('on'); } }, NAMES[k]); }));
      var btn = h('button', { class: 'btn gold mt', onClick: function () {
        var n = name.value.trim(); if (!n) return UI.toast(LL('Name likhein', 'Enter a name'), 'err');
        var had = same(list, n); if (had) return UI.toast('"' + had.name + '" ' + LL('pehle se hai. List se chunein.', 'already exists. Pick it from the list.'), 'err', 5000);
        btn.disabled = true;
        API.call('quick.ledger', { name: n, kind: kind }).then(function (l) { if (list && !list.filter(function (x) { return x.id === l.id; })[0]) list.push(Object.assign({ balance: 0 }, l)); if (API.clearFast) API.clearFast(); sh.close(); UI.toast('✔ ' + l.name, 'ok'); done(l); }).catch(function (e) { btn.disabled = false; UI.toast(e.message, 'err', 5000); });
      } }, LL('Bana do', 'Create'));
      var sh = UI.sheet(LL('Naya ledger', 'New account'), h('div', null, [ok.length > 1 ? chips : null, h('div', { class: 'field mt' }, [h('label', { class: 'lbl' }, LL('Name', 'Name')), name]), h('div', { class: 'xs mute' }, LL('Opening balance ya Tally ka name baad mein Accounts se bhar sakte hain.', 'Opening balance or Tally name can be filled later from Accounts.')), btn]));
      setTimeout(function () { name.focus(); }, 60);
    };
  }
  function canLedger(kinds) { return API.can('accounts') || ((kinds || []).indexOf('Expense') >= 0 && API.can('expense')); }
  function canItem() { return API.can('purchase') || API.can('items'); }
  return { attach: attach, party: party, brand: brand, ledger: ledger, same: same, canLedger: canLedger, canItem: canItem, label: { party: function () { return LL('Naya banao', 'Create new'); }, ledger: function () { return LL('Naya ledger', 'New account'); }, brand: function () { return LL('Naya brand', 'New brand'); } } };
})();
