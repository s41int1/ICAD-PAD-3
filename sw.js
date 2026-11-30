const CACHE_NAME = 'sobrecota-cad-v169b';
const PLANTILLAS_CACHE = 'sobrecota-plantillas-v1';
const SHELL_URL = './';

const CODE_ASSETS = [
  './cad-styles.css',
  './cad-app.js',
  './cad-referencias.js',
  './cad-expediente.js',
  './cad-native-ipad.js',
  './cad3d.js',
  './cad3d-rhino.js',
  './manifest.json'
];

// Permanent immutable assets (Formularios MINVU PNG/PDF + Fuentes Swis721):
// Kept across app version upgrades so iPadOS Safari NEVER loses offline form images!
const PLANTILLAS_ASSETS = [
  './plantillas/f112_p1.png',
  './plantillas/f112_p2.png',
  './plantillas/f112_p3.png',
  './plantillas/f112_p4.png',
  './plantillas/f112_p5.png',
  './plantillas/f113_p1.png',
  './plantillas/f113_p2.png',
  './plantillas/f113_p3.png',
  './plantillas/f113_p4.png',
  './plantillas/formulario_1_1_2.pdf',
  './plantillas/formulario_1_1_3.pdf',
  './fonts/swissc.ttf',
  './fonts/swissci.ttf',
  './fonts/swisscb.ttf',
  './fonts/swisscbi.ttf'
];

// Safari strictly rejects SW navigation responses with res.redirected === true
// (which Cloudflare Pages triggers on /index.html -> / 308 redirects).
// Re-wrapping guarantees a clean redirected === false Response!
async function cleanResponse(res) {
  if (!res) return res;
  if (!res.redirected) return res;
  const body = await res.clone().arrayBuffer();
  const headers = new Headers(res.headers);
  headers.delete('content-encoding');
  return new Response(body, {
    status: res.status || 200,
    statusText: res.statusText || 'OK',
    headers
  });
}

async function fetchAndCacheOne(cache, url, opts = {}) {
  const attempts = opts.retries ? 2 : 1;
  for (let i = 0; i < attempts; i++) {
    try {
      const req = new Request(url, opts.reload ? { cache: 'reload' } : undefined);
      const res = await fetchWithTimeout(req, opts.timeoutMs || 12000, !!opts.reload);
      if (res && (res.status === 200 || res.type === 'opaque')) {
        const clean = await cleanResponse(res);
        await cache.put(url, clean.clone());
        return true;
      }
    } catch (_) {}
  }
  return false;
}

async function precacheAssets() {
  const codeCache = await caches.open(CACHE_NAME);
  const tplCache = await caches.open(PLANTILLAS_CACHE);
  let cachedCount = 0;

  // 1. Precache canonical HTML entry ('./') and alias it cleanly under './index.html'
  try {
    const rawShell = await fetchWithTimeout(new Request(SHELL_URL, { cache: 'reload' }), 8000, true);
    if (rawShell && rawShell.status === 200) {
      const cleanShell = await cleanResponse(rawShell);
      await codeCache.put('./', cleanShell.clone());
      await codeCache.put('./index.html', cleanShell.clone());
      cachedCount += 2;
    }
  } catch (_) {}

  // 2. Precache core JS/CSS/manifest into versioned app cache
  await Promise.all(
    CODE_ASSETS.map(async (url) => {
      if (await fetchAndCacheOne(codeCache, url, { reload: true, timeoutMs: 8000 })) {
        cachedCount++;
      }
    })
  );

  // 3. Precache Formularios MINVU (PNG + PDF) & Fonts into PERMANENT PLANTILLAS_CACHE
  //    Batched 2-by-2 so iPad Safari never throttles or drops large image fetches!
  for (let i = 0; i < PLANTILLAS_ASSETS.length; i += 2) {
    const chunk = PLANTILLAS_ASSETS.slice(i, i + 2);
    await Promise.all(
      chunk.map(async (url) => {
        const existing = await tplCache.match(url, { ignoreSearch: true });
        if (existing && existing.status === 200) {
          cachedCount++;
          return;
        }
        if (await fetchAndCacheOne(tplCache, url, { reload: false, retries: true, timeoutMs: 15000 })) {
          cachedCount++;
        }
      })
    );
  }
  return cachedCount;
}

self.addEventListener('install', (e) => {
  e.waitUntil(
    precacheAssets().then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== PLANTILLAS_CACHE)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
      .then(async () => {
        const clis = await self.clients.matchAll({ includeUncontrolled: true });
        for (const c of clis) c.postMessage({ type: 'OFFLINE_READY', cache: CACHE_NAME });
      })
  );
});

self.addEventListener('message', (e) => {
  if (!e.data) return;
  if (e.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (e.data.type === 'ENSURE_OFFLINE_CACHE') {
    e.waitUntil(
      precacheAssets().then(async (count) => {
        const clis = await self.clients.matchAll({ includeUncontrolled: true });
        for (const c of clis) c.postMessage({ type: 'OFFLINE_READY', cache: CACHE_NAME, count });
      })
    );
  }
});

async function fetchWithTimeout(req, timeoutMs, noCache = false) {
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    const init = {};
    if (ctrl) init.signal = ctrl.signal;
    if (noCache) init.cache = 'no-cache';
    const res = await fetch(req, init);
    if (timer) clearTimeout(timer);
    return res;
  } catch (err) {
    if (timer) clearTimeout(timer);
    throw err;
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Never intercept Cloudflare Pages internal endpoints (e.g. /cdn-cgi/)
  if (url.pathname.startsWith('/cdn-cgi/')) return;

  // 1. HTML Navigation: Fast network race (1.2s timeout) -> instant clean cached shell (zero Safari redirect error!)
  const isNav = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isNav) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const rawNet = await fetchWithTimeout(req, 1200, true);
        if (rawNet && rawNet.status === 200) {
          const cleanNet = await cleanResponse(rawNet);
          cache.put('./', cleanNet.clone());
          cache.put('./index.html', cleanNet.clone());
          return cleanNet;
        }
      } catch (_) {}
      const cached = (await cache.match('./', { ignoreSearch: true }))
        || (await cache.match('./index.html', { ignoreSearch: true }))
        || (await cache.match(req, { ignoreSearch: true }));
      if (cached) return cleanResponse(cached);
      return fetch(req);
    })());
    return;
  }

  // 2. App Shell Code & Styles (.css, .js, manifest.json): Fast Network-First (1.2s) -> Instant Offline Cache
  const isCodeOrCss = /\.(css|js|json)$/i.test(url.pathname);
  if (isCodeOrCss) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const rawNet = await fetchWithTimeout(req, 1200, true);
        if (rawNet && rawNet.status === 200) {
          const cleanNet = await cleanResponse(rawNet);
          cache.put(req, cleanNet.clone());
          return cleanNet;
        }
      } catch (_) {}
      const cached = await cache.match(req, { ignoreSearch: true });
      if (cached) return cleanResponse(cached);
      return new Response('', { status: 504, statusText: 'Offline asset missing' });
    })());
    return;
  }

  // 3. Permanent Static Assets (plantillas PNG/PDF, fonts .ttf): Strictly Cache-First in PLANTILLAS_CACHE
  const isPlantillaOrFont = /\/(plantillas|fonts)\//i.test(url.pathname) || /\.(png|pdf|ttf|woff2?)$/i.test(url.pathname);
  if (isPlantillaOrFont) {
    e.respondWith((async () => {
      const tplCache = await caches.open(PLANTILLAS_CACHE);
      const cached = (await tplCache.match(req, { ignoreSearch: true }))
        || (await caches.match(req, { ignoreSearch: true }));
      if (cached && cached.status === 200) {
        return cleanResponse(cached);
      }
      try {
        const rawNet = await fetchWithTimeout(req, 15000, false);
        if (rawNet && rawNet.status === 200) {
          const cleanNet = await cleanResponse(rawNet);
          await tplCache.put(req, cleanNet.clone());
          return cleanNet;
        }
      } catch (_) {}
      if (cached) return cleanResponse(cached);
      return new Response('', { status: 504, statusText: 'Offline plantilla missing' });
    })());
    return;
  }

  // 4. Other static assets: Cache-First + silent background refresh
  e.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(req, { ignoreSearch: true });
    const bgUpdate = fetchWithTimeout(req, 6000)
      .then(async (rawNet) => {
        if (rawNet && rawNet.status === 200) {
          const cleanNet = await cleanResponse(rawNet);
          cache.put(req, cleanNet.clone());
          return cleanNet;
        }
        return null;
      })
      .catch(() => null);

    if (cached) {
      e.waitUntil(bgUpdate);
      return cleanResponse(cached);
    }
    const netRes = await bgUpdate;
    if (netRes) return netRes;
    return new Response('', { status: 504, statusText: 'Offline asset missing' });
  })());
});
