// Mise en cache pour le fonctionnement hors ligne des applications Tartan, Dentelle et Texture.
// Pages : réseau d'abord (les mises à jour arrivent tout de suite), copie en cache si hors ligne.
const CACHE = "tartan-dentelle-texture-v2";
const ASSETS = ["./", "./index.html", "./dentelle.html", "./texture.html", "./tartan.webmanifest", "./dentelle.webmanifest", "./texture.webmanifest",
  "./icons/tartan-180.png", "./icons/tartan-192.png", "./icons/tartan-512.png",
  "./icons/dentelle-180.png", "./icons/dentelle-192.png", "./icons/dentelle-512.png",
  "./icons/texture-180.png", "./icons/texture-192.png", "./icons/texture-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const keep = res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };
  if (req.mode === "navigate" || req.destination === "document") {
    e.respondWith(fetch(req).then(keep).catch(() =>
      caches.match(req, { ignoreSearch: true }).then(m => m || caches.match("./index.html"))));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(m => m || fetch(req).then(keep)));
});
