const CACHE_NAME = 'weatherai-static-v24';
const EXTERNAL_CACHE_NAME = 'weatherai-external-v1';
const APP_SHELL = [
  './',
  './index.html',
  './404.html',
  './pages/map.html',
  './pages/cities-countries.html',
  './pages/about.html',
  './pages/privacy.html',
  './pages/favorites.html',
  './css/styles.css',
  './css/index.css',
  './css/map.css',
  './css/cities.css',
  './css/info-pages.css',
  './css/favorites.css',
  './js/i18n.js',
  './js/config.js',
  './js/map-tiles.js',
  './js/main.js',
  './js/weather-core.js',
  './js/weather.js',
  './js/weather-ai.js',
  './js/weather-compare.js',
  './js/weather-export.js',
  './js/weather-map.js',
  './js/map-page.js',
  './js/cities.js',
  './js/favorites.js',
  './locales/ru.json',
  './locales/kk.json',
  './locales/en.json',
  './locales/ru.js',
  './locales/kk.js',
  './locales/en.js',
  './img/logo.png',
  './img/favicon-32.png',
  './img/apple-touch-icon.png',
  './img/icon-192.png',
  './img/icon-512.png',
  './img/icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key !== CACHE_NAME && key !== EXTERNAL_CACHE_NAME)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = new URL('./index.html', self.location.href);
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const matchingClient = clients.find((client) => client.url.startsWith(targetUrl.origin));
      if (matchingClient) {
        return matchingClient.focus();
      }
      return self.clients.openWindow(targetUrl.href);
    })
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) {
    const isAllowedExternal = requestUrl.hostname === 'unpkg.com'
      || requestUrl.hostname === 'cdnjs.cloudflare.com'
      || requestUrl.hostname === 'fonts.googleapis.com'
      || requestUrl.hostname === 'fonts.gstatic.com'
      || requestUrl.hostname === 'api.open-meteo.com'
      || requestUrl.hostname === 'air-quality-api.open-meteo.com'
      || requestUrl.hostname === 'geocoding-api.open-meteo.com'
      || requestUrl.hostname === 'api.rainviewer.com'
      || requestUrl.hostname === 'api.bigdatacloud.net';
    if (!isAllowedExternal) return;
    const isDynamicApi = requestUrl.hostname === 'api.open-meteo.com'
      || requestUrl.hostname === 'air-quality-api.open-meteo.com'
      || requestUrl.hostname === 'geocoding-api.open-meteo.com'
      || requestUrl.hostname === 'api.rainviewer.com'
      || requestUrl.hostname === 'api.bigdatacloud.net';
    if (isDynamicApi) {
      event.respondWith(
        fetch(event.request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(EXTERNAL_CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        }).catch(async () => {
          const cached = await caches.match(event.request);
          if (cached) return cached;
          return new Response('Offline', {
            status: 503,
            statusText: 'Offline',
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
          });
        })
      );
      return;
    }
    event.respondWith(
      caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(EXTERNAL_CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      }))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(async () => {
          if (cached) return cached;
          if (event.request.mode === 'navigate') {
            const pageMatch = await caches.match(event.request, { ignoreSearch: true });
            if (pageMatch) return pageMatch;
          }
          if (event.request.mode === 'navigate') {
            if (requestUrl.pathname.includes('/pages/map.html')) {
              return caches.match('./pages/map.html');
            }
            if (requestUrl.pathname.includes('/pages/')) {
              const pageName = requestUrl.pathname.split('/').pop();
              return caches.match(`./pages/${pageName}`) || caches.match('./index.html');
            }
            return caches.match('./index.html');
          }
          return new Response('Offline', {
            status: 503,
            statusText: 'Offline',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
        });
      return cached || network;
    })
  );
});
