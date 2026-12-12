/**
 * Hand-written service worker (docs/DECISIONS.md, docs/DEVELOPMENT.md § PWA). Pages are never
 * cached: a failed navigation gets /hors-ligne. Hashed build assets, icons and fonts are cache
 * first, public gift photos stale-while-revalidate, and every other /api/* call (sessions,
 * reservations) goes straight to the network. Bump VERSION to drop every cache on the next visit.
 */
const VERSION = "v1";
const SHELL = `listayours-shell-${VERSION}`;
const STATIC = `listayours-static-${VERSION}`;
const IMAGES = `listayours-images-${VERSION}`;
const OFFLINE = "/hors-ligne";
const IMMUTABLE = /^\/(_next\/static|icons|fonts)\//;

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => keys.filter((key) => ![SHELL, STATIC, IMAGES].includes(key)))
      .then((old) => Promise.all(old.map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE)));
  } else if (url.pathname.startsWith("/api/images/")) {
    event.respondWith(staleWhileRevalidate(event));
  } else if (IMMUTABLE.test(url.pathname)) {
    event.respondWith(cacheFirst(request));
  }
});

/** The offline page plus the CSS, scripts and fonts it links, so it renders styled offline. */
async function precache() {
  const cache = await caches.open(SHELL);
  const page = await fetch(OFFLINE, { cache: "no-store" });
  if (!page.ok) throw new Error(`${OFFLINE} answered ${page.status}`);
  const assets = new Set((await page.clone().text()).match(/\/_next\/static\/[^"'\\\s)]+/g));
  await cache.put(OFFLINE, page);
  await cache.add("/manifest.webmanifest");
  await Promise.allSettled([...assets].map((asset) => cache.add(asset)));
}

async function cacheFirst(request) {
  const hit = await caches.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) await store(STATIC, request, response.clone(), 300);
  return response;
}

async function staleWhileRevalidate(event) {
  const hit = await caches.match(event.request);
  const network = fetch(event.request).then(async (response) => {
    if (response.ok) await store(IMAGES, event.request, response.clone(), 60);
    return response;
  });
  if (!hit) return network;
  event.waitUntil(network.catch(() => undefined));
  return hit;
}

/** Caches the response, then drops the oldest entries beyond `limit` (keys keep insertion order). */
async function store(name, request, response, limit) {
  const cache = await caches.open(name);
  await cache.put(request, response);
  const keys = await cache.keys();
  await Promise.all(
    keys.slice(0, Math.max(0, keys.length - limit)).map((key) => cache.delete(key)),
  );
}
