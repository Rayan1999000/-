var C = "karawia-v26";
var SHELL = ["./", "index.html", "config.js", "cloud.js", "help.js", "export.js", "tour.js", "status.js",
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-mask-v2-192.png", "icon-mask-v2-512.png", "icon-clear-192.png", "icon-clear-512.png",

  "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css",
  "https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800&display=swap"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(C).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (n) { return n.indexOf("karawia-") === 0 && n !== C; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  var ok = u.origin === location.origin || /^(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com)$/.test(u.hostname);
  if (e.request.method !== "GET" || !ok) return; // Supabase is never cached
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok || r.type === "opaque") { var copy = r.clone(); e.waitUntil(caches.open(C).then(function (c) { return c.put(e.request, copy); })); }
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
