/* Жолоочийн туслах: апп хэлбэр + утасны мэдэгдэл (Web Push) */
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
self.addEventListener('push', function (e) {
  e.waitUntil(self.registration.pushManager.getSubscription().then(function (sub) {
    var key = sub ? sub.endpoint.slice(-40) : '';
    return fetch(API + '?push=' + encodeURIComponent(key)).then(function (r) { return r.json(); })
      .catch(function () { return { title: 'Жолоочийн туслах', body: 'Шинэ сануулга ирлээ.' }; });
  }).then(function (m) {
    return self.registration.showNotification(m.title || 'Жолоочийн туслах', {
      body: m.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'tuslah', renotify: true
    });
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) if ('focus' in list[i]) return list[i].focus();
    return self.clients.openWindow('./');
  }));
});
