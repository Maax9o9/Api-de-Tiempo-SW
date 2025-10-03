const CACHE_NAME = 'time-weather-cache-v1-clean-arch';
const API_URL = 'https://timeapi.bio/timeapi/time';

const urlsToCache = [
    '/',
    '/index.html',
    '/style.css',
    '/app.js',
    '/sw.js'
];

self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache)));
});

self.addEventListener('activate', event => {
    const cacheWhitelist = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then(cacheNames => Promise.all(
            cacheNames.map(cacheName => {
                if (cacheWhitelist.indexOf(cacheName) === -1) {
                    return caches.delete(cacheName);
                }
            })
        ))
    );
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.keys().then(keys => {
                return Promise.all(keys.map(request => {
                    try {
                        const reqUrl = new URL(request.url);
                        if (reqUrl.pathname.includes('/src/')) {
                            return cache.delete(request);
                        }
                    } catch (e) {
                        // ignore malformed URLs
                    }
                    return Promise.resolve();
                }));
            });
        })
    );
});

self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);

    // Intercept requests to the external API URL defined earlier
    if (event.request.url.startsWith(API_URL)) {
        const cacheKey = event.request.url;
        
        event.respondWith(
            caches.open(CACHE_NAME).then(cache => {
                return cache.match(cacheKey).then(cachedResponse => {
                    
                    if (cachedResponse) {
                        self.clients.matchAll().then(clients => {
                            clients.forEach(client => client.postMessage({ type: 'OFFLINE_MODE', region: url.searchParams.get('region') }));
                        });
                        return cachedResponse;
                    }
                    
                    return fetch(event.request).then(networkResponse => {
                        
                        const responseToCache = networkResponse.clone();
                        
                        if (networkResponse && networkResponse.status === 200) {
                            cache.put(cacheKey, responseToCache);
                        }
                        
                        self.clients.matchAll().then(clients => {
                            clients.forEach(client => client.postMessage({ type: 'ONLINE_MODE' }));
                        });
                        
                        return networkResponse;
                    }).catch(error => {
                        self.clients.matchAll().then(clients => {
                            clients.forEach(client => client.postMessage({ type: 'OFFLINE_FAIL', region: url.searchParams.get('region') }));
                        });
                        // If offline and nothing cached, return a JSON 503-like response
                        try {
                            const region = (new URL(event.request.url)).searchParams.get('region');
                            return new Response(JSON.stringify({ 
                                error: 'Offline: No hay datos en caché para esta región y sin conexión.', 
                                timezone: region 
                            }), { 
                                status: 503, 
                                headers: { 'Content-Type': 'application/json' } 
                            });
                        } catch (e) {
                            return new Response(JSON.stringify({ error: 'Offline and no cache available' }), { status: 503, headers: { 'Content-Type': 'application/json' } });
                        }
                    });
                });
            })
        );
        return;
    }

    event.respondWith(
        caches.match(event.request).then(response => response || fetch(event.request))
    );
});