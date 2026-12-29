// Service worker de la tienda: lo único que hace es mostrar un aviso cuando no hay
// conexión. No guarda páginas, precios ni datos del panel, así nunca se ve algo viejo.
const CACHE = "aima-offline-v1";
const OFFLINE_URL = "/offline.html";

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches
            .open(CACHE)
            .then((cache) => cache.addAll([OFFLINE_URL, "/icons/icon-192.png"]))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => key.startsWith("aima-") && key !== CACHE)
                        .map((key) => caches.delete(key))
                )
            )
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", (event) => {
    const { request } = event;
    if (request.mode === "navigate") {
        event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_URL)));
        return;
    }
    // El logo del aviso sin conexión
    if (new URL(request.url).pathname === "/icons/icon-192.png") {
        event.respondWith(fetch(request).catch(() => caches.match(request)));
    }
});
