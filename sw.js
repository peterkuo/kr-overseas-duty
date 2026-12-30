importScripts('./version.js');

const CACHE_PREFIX = 'kr-overseas-duty-';
const CACHE = `${CACHE_PREFIX}${RELEASE}`;
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './version.js',
  './locales.js',
  './calc-kit.js',
  './calc-descriptor.js',
  './calc.js',
  './app.js',
  './site.js',
  './download.js',
  './versions.js',
  './manifest.webmanifest',
  './offline.html',
  './LICENSE',
  './icons/app-180.png',
  './icons/app-192.png',
  './icons/app-512.png'
];

async function isCacheComplete(cache) {
  for (const asset of ASSETS) {
    const hit = await cache.match(asset);
    if (!hit) return false;
  }
  return true;
}

// Reject install if addAll fails without calling skipWaiting().
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Scope cache cleanup strictly to kr-overseas-duty- prefix so sibling apps on peterkuo.github.io are NEVER touched.
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function primeCache(targetCacheName = CACHE) {
  try {
    const cache = await caches.open(targetCacheName);
    await cache.addAll(ASSETS);
    return await isCacheComplete(cache);
  } catch {
    return false;
  }
}

// Race-safe update check: writes to isolated ${CACHE_PREFIX}${latestRelease}, verifies completeness, never deletes cache on failure.
async function checkAndUpdate() {
  try {
    const res = await fetch('./version.js', { cache: 'no-store' });
    if (!res.ok) return null;
    const text = await res.text();
    const match = text.match(/RELEASE\s*=\s*'(v\d+)'/);
    if (!match) return null;
    const latestRelease = match[1];
    const remoteVer = Number(latestRelease.slice(1));
    if (remoteVer > Number(RELEASE.slice(1))) {
      const targetCache = `${CACHE_PREFIX}${latestRelease}`;
      const primed = await primeCache(targetCache);
      if (!primed) return null;
    }
    return remoteVer;
  } catch {
    return null;
  }
}

self.addEventListener('message', event => {
  const port = event.ports && event.ports[0];
  if (event.data === 'SKIP_WAITING' || (event.data && event.data.type === 'SKIP_WAITING')) {
    self.skipWaiting();
    return;
  }
  if (event.data === 'prime-installed' || event.data === 'prime-browser') {
    event.waitUntil(primeCache(CACHE).then(ok => { if (port) port.postMessage(ok); }));
    return;
  }
  if (event.data === 'check-and-update') {
    event.waitUntil(checkAndUpdate().then(ver => { if (port) port.postMessage(ver); }));
  }
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/offline.html') || url.pathname.endsWith('/version.js')) return;
  event.respondWith(
    caches.open(CACHE).then(c => c.match(event.request)).then(cached => cached || fetch(event.request))
  );
});
