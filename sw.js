/* 청람 워리어즈 PWA service worker. Cache version must change for every published update. */
const CACHE_VERSION = 'cw-pwa-v250-kim-original-clone-effect-yang-sihu-buff';
const CACHE_PREFIX = 'cw-pwa-';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    await cache.addAll(APP_SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_VERSION)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const url = new URL(request.url);
  // Keep the public backend config fresh; never freeze placeholder credentials in the PWA cache.
  if (url.pathname.endsWith('/supabase-config.js')) {
    event.respondWith(fetch(request, { cache: 'no-store' }));
    return;
  }
  // Network-first for HTML documents so GitHub Pages updates cannot remain hidden
  // behind an older cached lobby. Keep an offline fallback to the app shell.
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_VERSION);
      try {
        const response = await fetch(request, {cache: 'no-store'});
        if (response.ok) await cache.put(new URL('./index.html', self.registration.scope).toString(), response.clone());
        return response;
      } catch (error) {
        return (await cache.match('./index.html')) || Response.error();
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_VERSION);
    const cached = await cache.match(request, {ignoreSearch: true});
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && request.destination !== 'document') cache.put(request, response.clone());
      return response;
    } catch (error) {
      throw error;
    }
  })());
});
