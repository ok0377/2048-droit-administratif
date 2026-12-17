// Hors connexion : la page, les crédits et tous les portraits sont mis en cache à l'installation.
// Portraits : toujours lus dans le cache (ils ne changent pas ; si l'un change, augmenter V).
// Reste (page, duo.js) : réseau d'abord pour recevoir les mises à jour, mais le cache prend le relais
// si le réseau ne répond pas en 3 s ou est absent, donc jamais d'attente sur une mauvaise connexion.
const V = "2048-droit-v7";
const PORTRAITS = ["chapus", "debre", "duguit", "hauriou", "jeze", "laferriere", "long", "montesquieu", "plessix", "rivero", "romieu", "seiller", "tawil", "tocqueville", "palais", "conseil"].map(n => "img/" + n + ".jpg");

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(["./", "index.html", "credits.html", ...PORTRAITS])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const cle = u => u.origin + u.pathname; // sans « ?duo=1 » et autres paramètres
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const reseau = () => fetch(e.request).then(r => {
    if (r.ok) { const copie = r.clone(); caches.open(V).then(c => c.put(cle(u), copie)); }
    return r;
  });
  const cache = () => caches.match(cle(u)).then(r => r || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error()));
  e.respondWith(u.pathname.endsWith(".jpg")
    ? caches.match(cle(u)).then(r => r || reseau())
    : Promise.race([reseau(), new Promise((_, non) => setTimeout(non, 3000))]).catch(cache));
});
