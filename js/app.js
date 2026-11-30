/* App shell: hash router, auth guard, PWA install/update */
window.App = (function () {
  var root = document.getElementById('app');
  var ROUTES = {
    'login': function () { return Screens.login(); },
    'home': function () { return Screens.home(); },
    'sale': function () { return Screens.sale(); },
    'stock': function (p) { return Screens.stock(p); },
    'stock/units': function (p, rest) { return Screens.stockUnits({ id: rest[0] }); },
    'purchase': function () { return Screens.purchase(); },
    'bills': function (p) { return Screens.bills(p); },
    'pending': function (p) { return Screens.pending(p); },
    'parties': function () { return Screens.parties(); },
    'reports': function (p) { return Screens.reports(p); },
    'expense': function () { return Screens.expense(); },
    'accounts': function () { return Screens.accounts(); },
    'ledgers': function () { return Screens.ledgers(); },
    'book': function (p, rest) { return Screens.book({ id: rest[0] }); },
    'repair': function (p) { return Screens.repair(p); },
    'purchases': function () { return Screens.purchases(); },
    'gst': function (p) { return Screens.gst(p); },
    'tally': function (p) { return Screens.tally(p); },
    'customfields': function () { return Screens.customFields(); },
    'import': function () { return Screens.importData(); },
    'console': function () { return Screens.console(); },
    'notes': function () { return Screens.notes(); },
    'more': function () { return Screens.more(); },
    'settings': function () { return Screens.settings(); },
    'branding': function () { return Screens.branding(); },
    'users': function () { return Screens.users(); },
    'locks': function () { return Screens.locks(); },
    'review': function () { return Screens.review(); },
    'audit': function () { return Screens.audit(); },
    'password': function () { return Screens.password(); },
    'kamai': function () { return Screens.kamai(); },
    'schemes': function (p) { return Screens.schemes(p); },
    'scheme/edit': function (p) { return Screens.schemeEdit(p); },
    'scheme': function (p, rest) { return Screens.scheme(rest[0]); },
    'claim': function (p, rest) { return Screens.claim(rest[0]); },
    'pricedrop': function () { return Screens.pricedrop(); },
    'margin': function (p) { return Screens.margin(p); },
    'tds': function (p) { return Screens.tds(p); },
    'activation': function () { return Screens.activation(); },
    'finance': function (p) { return Screens.finance(p); },
    'used': function (p) { return Screens.used(p); },
    'income': function (p) { return Screens.income(p); },
    'incentive/rules': function () { return Screens.incentiveRules(); },
    'incentive': function (p) { return Screens.incentive(p); },
    'dealers': function () { return Screens.dealers(); },
    'partners': function (p) { return Screens.partners(p); },
    'words': function () { return Screens.words(); },
    'series': function () { return Screens.series(); },
    'suvidha': function () { return Screens.suvidha(); },
    'inbox': function () { return Screens.inbox(); }
  };
  function parse() {
    var hsh = location.hash.replace(/^#\/?/, '') || 'home';
    var q = {}, qi = hsh.indexOf('?');
    if (qi >= 0) { hsh.slice(qi + 1).split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); }); hsh = hsh.slice(0, qi); }
    var parts = hsh.split('/');
    var route = ROUTES[parts.slice(0, 2).join('/')] ? parts.slice(0, 2).join('/') : parts[0];
    var rest = ROUTES[parts.slice(0, 2).join('/')] ? parts.slice(2) : parts.slice(1);
    return { route: route, params: q, rest: rest };
  }
  function render() {
    var r = parse();
    if (!API.state.user && r.route !== 'login') { location.hash = '#/login'; return; }
    if (API.state.user && r.route === 'login') { location.hash = '#/home'; return; }
    var consoleOnly = API.state.user && API.brand.master && !API.state.demo;
    if (consoleOnly && ['console', 'password', 'users', 'audit', 'review', 'login'].indexOf(r.route) < 0) { location.hash = '#/console'; return; }
    var fn = ROUTES[r.route] || ROUTES.home;
    UI.closeAllSheets();
    var draw = function () {
      try { var el = fn(r.params, r.rest); root.innerHTML = ''; root.appendChild(el); window.scrollTo(0, 0); if (window.Keys) Keys.panel(); }
      catch (e) { console.error(e); root.innerHTML = ''; root.appendChild(UI.h('div', { class: 'content' }, UI.h('div', { class: 'note red' }, e.message))); }
    };
    if (API.state.user && !API.state.masters && r.route !== 'login') { API.masters().then(draw, draw); } else draw();
  }
  window.addEventListener('hashchange', render);
  document.addEventListener('masters-updated', function () { /* silent refresh of cached masters */ });

  // ---- PWA: service worker + update banner ----
  function setupPwa() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      reg.addEventListener('updatefound', function () { var nw = reg.installing; nw && nw.addEventListener('statechange', function () { if (nw.state === 'installed' && navigator.serviceWorker.controller) showUpdate(); }); });
      setInterval(function () { reg.update(); }, 5 * 60 * 1000);
    }).catch(function () { });
    var refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (refreshing) return; refreshing = true; location.reload(); });
  }
  function showUpdate() {
    if (document.querySelector('.updbar')) return;
    var bar = UI.h('div', { class: 'updbar', onClick: function () { navigator.serviceWorker.getRegistration().then(function (reg) { if (reg && reg.waiting) reg.waiting.postMessage('SKIP_WAITING'); else location.reload(); }); } }, t('update_available'));
    document.body.appendChild(bar);
  }
  var deferredInstall = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredInstall = e; });
  function install() { if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; } }

  function brandUi() {
    try {
      var b = API.brand, name = b.name, logo = b.logo;
      document.title = name;
      var m = document.querySelector('meta[name=apple-mobile-web-app-title]'); if (m) m.setAttribute('content', name);
      document.querySelectorAll('link[rel=icon],link[rel=apple-touch-icon]').forEach(function (l) { l.href = logo; });
      var tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.setAttribute('content', b.theme.dark);
      // Per-shop manifest → "Add to Home screen" installs with the shop's own name & logo (data: URL manifest; icons may be data: URLs too)
      var link = document.querySelector('link[rel=manifest]');
      if (!link || b.master) return;
      var base = location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, '');
      var iconSrc = /^data:/.test(logo) ? logo : base + logo;
      var man = { name: name, short_name: name.length > 12 ? name.split(' ')[0] : name, start_url: base + '?shop=' + b.code, scope: base, display: 'standalone', background_color: b.theme.dark, theme_color: b.theme.dark,
        icons: [{ src: iconSrc, sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: base + 'icons/product-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] };
      link.href = 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify(man));
    } catch (e) { /* branding is cosmetic */ }
  }
  function boot() {
    Theme.apply(API.brand); brandUi();
    setupPwa();
    var brandP = API.loadBrand().then(function () { Theme.apply(API.brand); brandUi(); });
    API.restore().then(function () { if (!location.hash) location.hash = API.state.user ? '#/home' : '#/login'; render(); brandP.then(function () { if (location.hash === '#/login') render(); }); });
  }
  boot();
  return { render: render, install: install };
})();
