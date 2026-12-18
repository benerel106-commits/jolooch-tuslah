/* Жолоочийн туслах: апп хэлбэр + утасны мэдэгдэл (Web Push) + дүрс дээрх тэмдэг (badge) */
var API = 'https://script.google.com/macros/s/AKfycby622ifQKH8OylQYUBqL8Iu1Zn7fPn-bMVcu3j-AZgqTSJdkhtgQ3heNwDUdwVT21ldTg/exec';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(function () {
    return new Response('<meta charset="utf-8"><body style="font-family:Arial;padding:24px">' +
      '<h3>Интернэт алга байна 📶</h3><p>Сүлжээ сэргэмэгц дахин нээгээрэй.</p></body>',
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }));
});
/* Дүрс дээрх тэмдэг: сануулга бүрт +1, баримт явуулахад эсвэл шинэ өдөр 0.
   iPhone (нүүр дэлгэцэнд суулгасан) дээр тоо, Android дээр мэдэгдэл байх үед цэг гарна. */
var BADGE_CACHE = 'tuslah-badge', BADGE_KEY = './__badge';
function badgeGet() {
  return caches.open(BADGE_CACHE).then(function (c) { return c.match(BADGE_KEY); })
    .then(function (r) { return r ? r.json() : { n: 0, d: '' }; })
    .catch(function () { return { n: 0, d: '' }; });
}
function badgeSet(n) {
  return caches.open(BADGE_CACHE).then(function (c) {
    return c.put(BADGE_KEY, new Response(JSON.stringify({ n: n, d: new Date().toDateString() })));
  }).then(function () {
    var nav = self.navigator;
    if (n > 0 && nav.setAppBadge) return nav.setAppBadge(n);
    if (n <= 0 && nav.clearAppBadge) return nav.clearAppBadge();
  }).catch(function () {});
}
function badgeAdd() {
  return badgeGet().then(function (b) {
    var today = new Date().toDateString();
    return badgeSet((b.d === today ? (b.n || 0) : 0) + 1);
  });
}
self.addEventListener('message', function (e) {
  if (e.data === 'clearBadge') e.waitUntil(badgeSet(0));
  else if (e.data === 'checkBadge') e.waitUntil(badgeGet().then(function (b) {
    if (b.n && b.d !== new Date().toDateString()) return badgeSet(0);
  }));
});
self.addEventListener('push', function (e) {
  e.waitUntil(self.registration.pushManager.getSubscription().then(function (sub) {
    var key = sub ? sub.endpoint.slice(-40) : '';
    return fetch(API + '?push=' + encodeURIComponent(key)).then(function (r) { return r.json(); })
      .catch(function () { return { title: 'Жолоочийн туслах', body: 'Шинэ сануулга ирлээ.' }; });
  }).then(function (m) {
    return self.registration.showNotification(m.title || 'Жолоочийн туслах', {
      body: m.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'tuslah', renotify: true
    }).then(badgeAdd);
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) if ('focus' in list[i]) return list[i].focus();
    return self.clients.openWindow('./');
  }));
});
