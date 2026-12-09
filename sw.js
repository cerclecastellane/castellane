/* Cercle Castellane · service worker (Fase 32)
   Guarda la app para usarla sin conexión. No toca datos personales:
   las llamadas a Supabase, Google, Microsoft, etc. siempre van a la red. */
const VERSION = 'cercle-v40';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'img/logo-lasalle.png', 'img/logo-lasalle-barra.png', 'img/login-marca.png', 'img/login-fondo.jpg', 'img/despacho-fondo.jpg', 'img/favicon-64.png', 'img/apple-touch-icon-180.png'];
const LIBS = ['https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js'];
const STATIC_HOSTS = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(CORE);
    for (const url of LIBS) {
      try { await cache.add(new Request(url, { mode: 'cors', credentials: 'omit' })); } catch (e) { /* sin red: se guardará en el primer uso */ }
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n !== VERSION && (n.startsWith('cercle-') || n === 'daw-v1')).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

async function networkFirstPage(request) {
  const cache = await caches.open(VERSION);
  try {
    const net = await Promise.race([
      fetch(request),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 6000)),
    ]);
    if (net && net.ok) cache.put('index.html', net.clone());
    return net;
  } catch (e) {
    return (await cache.match('index.html')) || (await cache.match('./')) || Response.error();
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(request);
  const refresh = fetch(request).then((res) => {
    if (res && (res.ok || res.type === 'opaque')) cache.put(request, res.clone());
    return res;
  }).catch(() => null);
  return hit || (await refresh) || Response.error();
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    if (STATIC_HOSTS.includes(url.hostname)) event.respondWith(staleWhileRevalidate(request));
    return; /* todo lo demás va directo a la red */
  }
  if (request.mode === 'navigate') { event.respondWith(networkFirstPage(request)); return; }
  event.respondWith(staleWhileRevalidate(request));
});
