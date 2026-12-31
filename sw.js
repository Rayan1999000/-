// karawia-v67: no offline mode, nothing is stored in the browser cache
var PAGE = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body dir="rtl" style="margin:0;min-height:100vh;display:grid;place-content:center;gap:12px;text-align:center;background:#0f172a;color:#fff;font:18px sans-serif"><b>غير متصل بالسيرفر</b><button onclick="location.reload()" style="padding:10px 24px;border:0;border-radius:10px;font:inherit">حاول تاني</button><script>addEventListener("online",function(){location.reload()})</script>';
self.addEventListener("install", function (e) { e.waitUntil(self.skipWaiting()); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (n) { return n.indexOf("karawia-") === 0; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request).catch(function () {
    return new Response(PAGE, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }));
});
