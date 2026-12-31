// Service worker: guarda o app para instalar no celular e abrir sem internet.
// Gerado por app/montar.js a partir de app/sw.js.
const CACHE = "mapa-2026-12-31.6";
const CASCA = ["./", "index.html", "dados.json", "posicoes.json", "manifest.json", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CASCA.map((u) => new Request(u, { cache: "no-cache" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith("mapa-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Rede primeiro (pega atualizações); o cache só serve de reserva sem internet.
// cache: "no-cache" evita a cópia de 10 minutos que o GitHub Pages permite guardar.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Biblioteca do Supabase: cache primeiro (versão fixa na URL), num cache que sobrevive às versões do app.
  if (req.method === "GET" && url.hostname === "cdn.jsdelivr.net") {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copia = res.clone();
      caches.open("lib-mapa").then((c) => c.put(req, copia));
      return res;
    })));
    return;
  }
  // Os dados do Supabase (outra origem) vão sempre direto para a rede.
  if (req.method !== "GET" || url.origin !== self.location.origin || url.pathname.endsWith("versao.txt")) return;
  e.respondWith(
    fetch(req, { cache: "no-cache" })
      .then((res) => {
        if (res.ok && !url.search) { const copia = res.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || (req.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
