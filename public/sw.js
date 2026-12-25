const CACHE_PREFIX = "chesscage-offline-";
const PAGE_CACHE = `${CACHE_PREFIX}pages-v1`;
const ASSET_CACHE = `${CACHE_PREFIX}assets-v1`;
const OFFLINE_PAGE = "/offline.html";

const OFFLINE_ROUTES = [
  "/",
  "/analyse",
  "/bot",
  "/play",
  "/lernen",
  "/lernen/endspiele",
  "/lernen/inselwelt",
  "/lernen/mattsetzen",
  "/lernen/regeln",
  "/taktik",
];

const PIECE_CODES = [
  "bB", "bK", "bN", "bP", "bQ", "bR",
  "wB", "wK", "wN", "wP", "wQ", "wR",
];

const CORE_ASSETS = [
  "/manifest.webmanifest",
  "/favicon.ico",
  "/logo.png",
  "/chess-logo-180.png?v=12",
  "/chess-logo-192.png?v=12",
  "/chess-logo-192-maskable.png?v=12",
  "/chess-logo-512.png?v=12",
  "/chess-logo-512-maskable.png?v=12",
  "/stockfish/stockfish-19-lite-single.js",
  "/stockfish/stockfish-19-lite-single.wasm",
  ...PIECE_CODES.map((code) => `/chess-pieces/merida/${code}.svg`),
];

const OFFLINE_ROUTE_SET = new Set(OFFLINE_ROUTES);
const pendingAssetRequests = new Map();

function normalizePath(pathname) {
  return pathname.replace(/\/+$/, "") || "/";
}

function absoluteUrl(path) {
  return new URL(path, self.location.origin).href;
}

function pageRequest(path) {
  return new Request(absoluteUrl(normalizePath(path)));
}

function isCacheableAssetPath(pathname) {
  return pathname.startsWith("/_next/static/")
    || pathname.startsWith("/stockfish/")
    || pathname.startsWith("/chess-pieces/merida/")
    || pathname.startsWith("/chess-logo-")
    || pathname === "/offline.html"
    || pathname === "/manifest.webmanifest"
    || pathname === "/favicon.ico"
    || pathname === "/logo.png";
}

function isSuccessfulPublicResponse(response) {
  return response.ok && !response.redirected && response.type !== "opaque";
}

function extractLinkedAssets(html) {
  const urls = new Set();
  const attributePattern = /(?:src|href)=["']([^"']+)["']/g;

  for (const match of html.matchAll(attributePattern)) {
    try {
      const url = new URL(match[1], self.location.origin);
      if (url.origin === self.location.origin && isCacheableAssetPath(url.pathname)) {
        urls.add(url.href);
      }
    } catch {
      // Ignore malformed or non-URL attributes in rendered HTML.
    }
  }

  return [...urls];
}

function extractCssAssets(css, baseUrl) {
  const urls = new Set();
  const urlPattern = /url\((?:"|')?([^)"']+)(?:"|')?\)/g;

  for (const match of css.matchAll(urlPattern)) {
    try {
      const url = new URL(match[1], baseUrl);
      if (url.origin === self.location.origin && isCacheableAssetPath(url.pathname)) {
        urls.add(url.href);
      }
    } catch {
      // Ignore data URLs and malformed CSS URLs.
    }
  }

  return [...urls];
}

async function cacheAsset(assetUrl) {
  const url = new URL(assetUrl, self.location.origin);
  if (url.origin !== self.location.origin || !isCacheableAssetPath(url.pathname)) return;

  const cache = await caches.open(ASSET_CACHE);
  const request = new Request(url.href);
  if (await cache.match(request)) return;

  const key = url.href;
  if (pendingAssetRequests.has(key)) return pendingAssetRequests.get(key);

  const pendingRequest = (async () => {
    const response = await fetch(request);
    if (!isSuccessfulPublicResponse(response)) {
      throw new Error(`Asset-Cache für ${url.pathname} erhielt HTTP ${response.status}.`);
    }

    await cache.put(request, response.clone());
    if ((response.headers.get("content-type") || "").includes("text/css")) {
      const css = await response.clone().text();
      await Promise.all(extractCssAssets(css, url.href).map(cacheAsset));
    }
  })();
  pendingAssetRequests.set(key, pendingRequest);

  try {
    await pendingRequest;
  } finally {
    pendingAssetRequests.delete(key);
  }
}

async function cacheLinkedAssets(response) {
  const html = await response.text();
  const assets = extractLinkedAssets(html);
  const results = await Promise.allSettled(assets.map(cacheAsset));
  results.forEach((result, index) => {
    if (result.status === "rejected") {
      console.warn(`Öffentliche App-Datei konnte nicht offline gespeichert werden (${assets[index]}):`, result.reason);
    }
  });
}

async function cachePublicPage(path, preloadAssets = false) {
  const request = pageRequest(path);
  const response = await fetch(request, { cache: "no-store" });
  const contentType = response.headers.get("content-type") || "";
  if (!isSuccessfulPublicResponse(response) || !contentType.includes("text/html")) {
    throw new Error(`Offline-Seite ${path} konnte nicht vorgeladen werden (HTTP ${response.status}).`);
  }

  const cache = await caches.open(PAGE_CACHE);
  await cache.put(request, response.clone());
  if (preloadAssets) await cacheLinkedAssets(response.clone());
}

async function cacheAssetOnDemand(request) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (isSuccessfulPublicResponse(response)) {
    await cache.put(request, response.clone());
  }
  return response;
}

async function loadNavigation(request, path, cacheable) {
  const cache = await caches.open(PAGE_CACHE);
  const cachedRequest = cacheable ? pageRequest(path) : null;

  try {
    const response = await fetch(request);
    if (!cacheable) return response;

    const contentType = response.headers.get("content-type") || "";
    if (isSuccessfulPublicResponse(response) && contentType.includes("text/html")) {
      await cache.put(cachedRequest, response.clone());
      return response;
    }
    return (await cache.match(cachedRequest)) || response;
  } catch (error) {
    const cachedPage = cachedRequest ? await cache.match(cachedRequest) : null;
    if (cachedPage) return cachedPage;
    const offlinePage = await cache.match(pageRequest(OFFLINE_PAGE));
    if (offlinePage) return offlinePage;
    throw error;
  }
}

async function loadPublicRouteData(request) {
  const cache = await caches.open(PAGE_CACHE);
  try {
    const response = await fetch(request);
    const contentType = response.headers.get("content-type") || "";
    if (isSuccessfulPublicResponse(response) && contentType.includes("text/x-component")) {
      await cache.put(request, response.clone());
      return response;
    }
    return (await cache.match(request)) || response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw error;
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const pageCache = await caches.open(PAGE_CACHE);
    const fallbackRequest = pageRequest(OFFLINE_PAGE);
    const fallbackResponse = await fetch(fallbackRequest, { cache: "no-store" });
    if (!isSuccessfulPublicResponse(fallbackResponse)) {
      throw new Error(`Offline-Seite konnte nicht vorgeladen werden (HTTP ${fallbackResponse.status}).`);
    }
    await pageCache.put(fallbackRequest, fallbackResponse.clone());
    const assetCache = await caches.open(ASSET_CACHE);
    await assetCache.put(fallbackRequest, fallbackResponse.clone());

    const assetResults = await Promise.allSettled(CORE_ASSETS.map(cacheAsset));
    assetResults.forEach((result, index) => {
      if (result.status === "rejected") {
        console.warn(`Offline-Ressource konnte beim Installieren nicht vorgeladen werden (${CORE_ASSETS[index]}):`, result.reason);
      }
    });

    const pageResults = await Promise.allSettled(OFFLINE_ROUTES.map((route) => cachePublicPage(route, true)));
    pageResults.forEach((result, index) => {
      if (result.status === "rejected") {
        console.warn(`Öffentliche Seite konnte beim Installieren nicht offline gespeichert werden (${OFFLINE_ROUTES[index]}):`, result.reason);
      }
    });

    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const currentCaches = new Set([PAGE_CACHE, ASSET_CACHE]);
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith(CACHE_PREFIX) && !currentCaches.has(key))
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (isCacheableAssetPath(url.pathname)) {
    event.respondWith(cacheAssetOnDemand(request));
    return;
  }

  const path = normalizePath(url.pathname);
  const isPublicRoute = OFFLINE_ROUTE_SET.has(path);
  if (isPublicRoute && (url.searchParams.has("_rsc") || request.headers.get("RSC") === "1")) {
    event.respondWith(loadPublicRouteData(request));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(loadNavigation(request, path, isPublicRoute));
  }
});
