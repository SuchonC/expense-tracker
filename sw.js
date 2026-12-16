/* My Money service worker — tiny app-shell cache for her instance.
   Page loads are network-first so a fresh deploy wins when online,
   falling back to the cached shell when offline. Bump CACHE when the
   shell files change. All paths are relative so this works under the
   GitHub Pages subpath (/expense-tracker/). */
var CACHE = 'my-money-her-v2';
var SHELL = [
  './',
  'index.html',
  'config.js',
  'manifest.webmanifest',
  'icon.svg',
  'icon-192.png',
  'icon-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) { return cache.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k !== CACHE ? caches.delete(k) : undefined;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var isNav = event.request.mode === 'navigate';
  if (isNav) {
    // Network first, cache fallback.
    event.respondWith(
      fetch(event.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
        return res;
      }).catch(function () {
        return caches.match(event.request).then(function (hit) {
          return hit || caches.match('index.html');
        });
      })
    );
    return;
  }
  // Static shell assets: cache first, refresh in the background.
  event.respondWith(
    caches.match(event.request).then(function (hit) {
      var network = fetch(event.request).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || network;
    })
  );
});
