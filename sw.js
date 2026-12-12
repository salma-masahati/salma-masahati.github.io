/* مساحتي — تخزين مؤقت للتطبيق عشان يشتغل من غير نت */
var CACHE = 'masahati-v10';
var ASSETS = ['./', './index.html', './styles.css', './app.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    /* كل ملف لوحده: لو ملف واحد فشل، التنزيل الباقي بيكمل بدل ما التثبيت كله يفشل */
    return Promise.all(ASSETS.map(function (u) {
      return c.add(u).catch(function () { return null; });
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

var CORE = ['./', './index.html', './app.js', './styles.css'];

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;
  var core = req.mode === 'navigate';
  if (!core) {
    for (var i = 0; i < CORE.length; i++) {
      if (url.pathname === new URL(CORE[i], self.location.href).pathname) { core = true; break; }
    }
  }
  if (core) {
    /* الملفات الأساسية: الشبكة أولًا، والكاش وقت انقطاعها فقط */
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (hit) {
          return hit || caches.match('./index.html');
        });
      })
    );
    return;
  }
  /* باقي الأصول: الكاش أولًا */
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match('./index.html');
      });
    })
  );
});
