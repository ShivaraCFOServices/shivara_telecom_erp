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
      if (p !== 'granted') throw new Error(L('Notification ki ijaazat nahi mili. Phone ki setting mein is site ke liye chalu karein', 'Notification permission was not given. Turn it on for this site in phone settings'));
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
