/* Service worker: app-shell cache + instant update. Bump CACHE on each release (build script does it). */
var CACHE = 'sf-erp-v4.10.0';
var SHELL = ['./', './index.html', './css/app.css', './js/config.js', './js/theme.js', './js/i18n.js', './js/ui.js', './js/api.js', './js/bill.js', './js/screens.js', './js/screens2.js', './js/screens3.js', './js/screens4.js', './js/screens5.js', './js/screens6.js', './js/screens7.js', './js/screens8.js', './js/screens9.js', './js/extras.js', './js/app.js', './manifest.json', './icons/product.png', './icons/product-maskable.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== CACHE && k !== 'sf-auth'; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('message', function (e) { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // API calls (POST, other origin) always go to network
  e.respondWith(caches.match(e.request).then(function (hit) {
    var fetched = fetch(e.request).then(function (res) { if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); } return res; }).catch(function () { return hit; });
    return hit || fetched; // stale-while-revalidate: instant load, fresh next time
  }));
});

/* ---- Phone notification ----
   The push from the server is empty (a knock). We ask the server for the newest unread message and show that.
   api.js leaves a small note in the 'sf-auth' cache (API link, session token, shop, language) so we can ask. */
function sfNote() { return caches.open('sf-auth').then(function (c) { return c.match('/__sf_auth'); }).then(function (r) { return r ? r.json() : null; }).catch(function () { return null; }); }
self.addEventListener('push', function (e) {
  e.waitUntil(sfNote().then(function (n) {
    var fallback = { title: (n && n.name) || 'Shivara Telecom ERP', body: n && n.lang === 'english' ? 'New message. Tap to open' : (n && n.lang === 'hindi' ? 'नया संदेश, खोलने के लिए दबाएँ' : 'Naya sandesh, kholne ke liye dabayein'), link: '#/inbox' };
    if (!n || !n.api || !n.token) return fallback;
    return fetch(n.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'inbox.list', token: n.token, shop: n.shop, data: { limit: 5 }, device: 'sw' }) })
      .then(function (r) { return r.json(); })
      .then(function (res) { var row = res && res.ok && res.data && (res.data.rows || []).filter(function (x) { return !x.read; })[0]; return row ? { title: row.title, body: row.body || (n.name || ''), link: row.link || fallback.link, more: res.data.unread } : fallback; })
      .catch(function () { return fallback; });
  }).then(function (m) {
    return self.registration.showNotification(m.title, { body: m.body + (m.more > 1 ? '  (+' + (m.more - 1) + ')' : ''), icon: 'icons/product.png', badge: 'icons/product.png', tag: 'sf-inbox', renotify: true, data: { link: m.link } });
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var link = (e.notification.data && e.notification.data.link) || '#/inbox';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) { list[i].navigate(list[i].url.replace(/#.*$/, '') + link).catch(function () { }); return list[i].focus(); } }
    return self.clients.openWindow('./' + link);
  }));
});
