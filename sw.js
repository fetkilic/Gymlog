/* GymLog - sw.js (replacement that removes itself)

   The previous sw.js cached index.html under the fixed name "gymlog-v1" and
   answered every request from that cache first. Any device that had
   registered it kept showing an old build, whatever was deployed afterwards.

   Browsers re-check this file on their own. Once a device picks up this
   version it empties the old cache, removes the worker and reloads the open
   window, after which the app is served straight from the network again.
   There is deliberately no fetch handler here. */

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    // take over the windows still controlled by the old worker, so they can be reloaded
    try { await self.clients.claim(); } catch (e) {}

    // only GymLog's own caches: caches.keys() is origin-wide and other apps live on this origin
    try {
      var keys = await caches.keys();
      await Promise.all(
        keys.filter(function (k) { return /^gymlog/i.test(k); })
            .map(function (k) { return caches.delete(k); })
      );
    } catch (e) {}

    try { await self.registration.unregister(); } catch (e) {}

    try {
      var wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      wins.forEach(function (w) {
        try { Promise.resolve(w.navigate(w.url)).catch(function () {}); } catch (e) {}
      });
    } catch (e) {}
  })());
});
