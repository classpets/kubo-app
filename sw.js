/* Kubo 2027 offline support. Bump VERSION every time you upload new files. */
const VERSION = "kubo-2027-v2-5";
const CORE = ["./", "index.html", "manifest.json", "css/kubo.css",
  "js/config.js", "js/art-meta.js", "js/core.js", "js/audio.js", "js/lang-en.js", "js/i18n.js", "js/kasama.js", "js/character.js", "js/demo.js", "js/app.js",
  "js/views/kusina.js", "js/views/sala.js", "js/views/kwarto.js", "js/views/baul.js", "js/views/home.js", "js/views/hagdan.js", "js/views/ako.js", "js/views/settings.js",
  "fonts/caveat-latin-700-normal.woff2", "fonts/nunito-latin-400-normal.woff2", "fonts/nunito-latin-700-normal.woff2", "fonts/nunito-latin-800-normal.woff2", "fonts/sora-latin-600-normal.woff2", "fonts/sora-latin-700-normal.woff2",
  "icon-192.png", "img/logo-icon.webp", "img/logo-side.webp", "img/sky-day.webp", "img/ricefield.webp"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
    const net = fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
