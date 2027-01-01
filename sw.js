// karawia-v116: the app opens without internet. Data is handled by cloud.js; this only keeps the app files.
var CACHE = "karawia-v116";
var SHELL = ["./", "index.html", "config.js", "cloud.js", "export.js", "status.js", "chat.js", "theme.css", "theme.js", "manifest.webmanifest", "icon-r-192.png", "icon-r-512.png", "icon-t-192.png", "icon-t-512.png"];
var CDN = ["https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css", "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-solid-900.woff2", "https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800&display=swap", "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js"];
var HOSTS = /^(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/;
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.concat(CDN).map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (n) { return n.indexOf("karawia-") === 0 && n !== CACHE; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
function save(req, res) {
  if (res && (res.ok || res.type === "opaque")) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
  return res;
}
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  if (HOSTS.test(u.hostname)) { // libraries and fonts never change: cache first
    e.respondWith(caches.match(r).then(function (hit) { return hit || fetch(r).then(function (res) { return save(r, res); }); }));
    return;
  }
  if (u.origin !== self.location.origin) return; // server data is never cached here
  var cached = function () { return caches.match(r, { ignoreSearch: true }).then(function (h) { return h || (r.mode === "navigate" ? caches.match("index.html") : undefined); }); };
  var net = fetch(r).then(function (res) { return save(r, res); });
  e.respondWith(new Promise(function (ok, no) { // newest version when online, saved one when offline or very slow
    var slow = setTimeout(function () { cached().then(function (h) { if (h) ok(h); }); }, 4000);
    net.then(function (res) { clearTimeout(slow); ok(res); }, function () { clearTimeout(slow); cached().then(function (h) { h ? ok(h) : no(); }); });
  }));
});
