
const CACHE_NAME = 'ajonix-offline-v3';

self.addEventListener('install', (event) => {
    event.waitUntil(
        (async () => {
            const cache = await caches.open(CACHE_NAME);

            // Асосий HTML
            const response = await fetch('/index.html');
            await cache.put('/index.html', response.clone());
            await cache.put('/', response.clone());

            // HTML ичидаги JavaScript ва CSS файлларини топиш
            const html = await response.text();

            const assets = [
                ...html.matchAll(/(?:src|href)="([^"]*\/static\/(?:js|css)\/[^"]+)"/g)
            ].map((match) => new URL(match[1], self.location.origin).href);

            // JavaScript ва CSS ни олдиндан кэшлаш
            await cache.addAll([...new Set(assets)]);

            await self.skipWaiting();
        })()
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        (async () => {
            const names = await caches.keys();

            await Promise.all(
                names
                    .filter((name) =>
                        name.startsWith('ajonix-') &&
                        name !== CACHE_NAME
                    )
                    .map((name) => caches.delete(name))
            );

            await self.clients.claim();
        })()
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;

    if (request.method !== 'GET') return;

    const url = new URL(request.url);

    if (url.origin !== self.location.origin) return;

    event.respondWith(
        (async () => {
            const cache = await caches.open(CACHE_NAME);

            const cached = await cache.match(request);

            if (cached) return cached;

            try {
                const response = await fetch(request);

                if (response.ok) {
                    await cache.put(request, response.clone());
                }

                return response;

            } catch (error) {
                if (request.mode === 'navigate') {
                    return await cache.match('/index.html');
                }

                throw error;
            }
        })()
    );
});
