/* Kubo 2027 offline support. Bump VERSION every time you upload new files, and the ?v= numbers in index.html. */
const VERSION = "kubo-2027-v2-19";
const CORE = ["./", "index.html", "manifest.json", "css/kubo.css",
  "js/config.js", "js/art-meta.js", "js/core.js", "js/audio.js", "js/lang-en.js", "js/i18n.js", "js/kasama.js", "js/character.js", "js/verses.js", "js/demo.js", "js/app.js",
  "js/views/kusina.js", "js/views/sala.js", "js/views/kwarto.js", "js/views/baul.js", "js/views/home.js", "js/views/hagdan.js", "js/views/ako.js", "js/views/settings.js",
  "fonts/caveat-latin-700-normal.woff2", "fonts/nunito-latin-400-normal.woff2", "fonts/nunito-latin-700-normal.woff2", "fonts/nunito-latin-800-normal.woff2", "fonts/sora-latin-600-normal.woff2", "fonts/sora-latin-700-normal.woff2",
  "icon-192.png", "img/logo-icon.webp", "img/logo-side.webp", "img/sky-day.webp", "img/ricefield.webp"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))); self.clients.claim(); });
/* Pages, code and styles: newest from the internet first, saved copy when offline, so updates show on the next open.
   Pictures and fonts: saved copy first (they rarely change), refreshed in the background. */
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const keep = r => { if (r && r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); } return r; };
  const fresh = e.request.mode === "navigate" || /\.(js|css|html|json)$/.test(url.pathname) || url.pathname.endsWith("/");
  if (fresh) { e.respondWith(fetch(e.request, { cache: "no-cache" }).then(keep).catch(() => caches.match(e.request, { ignoreSearch: true }))); return; }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => { const net = fetch(e.request).then(keep).catch(() => hit); return hit || net; }));
});
