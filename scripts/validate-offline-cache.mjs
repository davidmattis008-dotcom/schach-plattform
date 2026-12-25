import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const origin = "https://chesscage.test";
const workerSource = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
const listeners = new Map();
const cacheData = new Map();
const networkRequests = [];
let networkOffline = false;

function requestUrl(request) {
  return new URL(typeof request === "string" ? request : request.url, origin);
}

class MemoryCache {
  constructor() {
    this.entries = new Map();
  }

  async match(request) {
    const response = this.entries.get(requestUrl(request).href);
    return response?.clone();
  }

  async put(request, response) {
    this.entries.set(requestUrl(request).href, response.clone());
  }
}

const cachesMock = {
  async open(name) {
    if (!cacheData.has(name)) cacheData.set(name, new MemoryCache());
    return cacheData.get(name);
  },
  async keys() {
    return [...cacheData.keys()];
  },
  async delete(name) {
    return cacheData.delete(name);
  },
};

async function fetchMock(input) {
  const url = requestUrl(input);
  networkRequests.push(url.pathname + url.search);
  if (networkOffline) throw new TypeError("Network unavailable");

  if (url.pathname === "/offline.html") {
    return new Response("<!doctype html><h1>Du bist offline</h1>", {
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
  if (url.pathname.startsWith("/_next/static/css/")) {
    return new Response("@font-face { src: url('/_next/static/media/font.woff2'); }", {
      headers: { "content-type": "text/css" },
    });
  }
  if (url.pathname === "/_next/static/media/font.woff2") {
    return new Response("font", { headers: { "content-type": "font/woff2" } });
  }
  if (url.pathname.startsWith("/_next/static/")) {
    return new Response("app asset", { headers: { "content-type": "application/javascript" } });
  }
  if (url.pathname.startsWith("/stockfish/")) {
    return new Response("engine asset", { headers: { "content-type": "application/javascript" } });
  }
  if (url.pathname.startsWith("/chess-pieces/")) {
    return new Response("<svg></svg>", { headers: { "content-type": "image/svg+xml" } });
  }
  if (url.searchParams.has("_rsc")) {
    return new Response("cached RSC payload", { headers: { "content-type": "text/x-component" } });
  }
  if (url.pathname.startsWith("/api/")) {
    return new Response("{}", { headers: { "content-type": "application/json" } });
  }
  if (url.pathname.startsWith("/verein/") || url.pathname.startsWith("/profile/")) {
    return new Response("<html>private content</html>", { headers: { "content-type": "text/html" } });
  }

  return new Response(
    '<html><head><script src="/_next/static/chunks/app.js"></script><link rel="stylesheet" href="/_next/static/css/app.css"></head><body>cached public page</body></html>',
    { headers: { "content-type": "text/html; charset=utf-8" } },
  );
}

const selfMock = {
  location: { origin },
  clients: { claim: async () => {} },
  addEventListener(type, listener) {
    listeners.set(type, listener);
  },
  skipWaiting: async () => {},
};

vm.runInNewContext(workerSource, {
  self: selfMock,
  caches: cachesMock,
  fetch: fetchMock,
  Request,
  Response,
  URL,
  console: { warn() {} },
});

let installPromise;
listeners.get("install")({
  waitUntil(promise) {
    installPromise = promise;
  },
});
await installPromise;

const pages = await cachesMock.open("chesscage-offline-pages-v1");
const assets = await cachesMock.open("chesscage-offline-assets-v1");
assert.ok(await pages.match(new Request(`${origin}/lernen/regeln`)), "training pages are precached");
assert.ok(await assets.match(new Request(`${origin}/stockfish/stockfish-19-lite-single.wasm`)), "Stockfish is precached");
assert.ok(await assets.match(new Request(`${origin}/_next/static/media/font.woff2`)), "local fonts referenced by CSS are precached");
assert.ok(await assets.match(new Request(`${origin}/offline.html`)), "offline fallback is available as a direct page");
assert.ok(!await pages.match(new Request(`${origin}/verein/chat`)), "private pages are not precached");

const privateResponse = await requestThroughWorker("/verein/chat", "navigate");
assert.match(await privateResponse.text(), /private content/, "online private pages are still available");
assert.ok(!await pages.match(new Request(`${origin}/verein/chat`)), "online private pages are not cached");

networkOffline = true;
const cachedTrainingPage = await requestThroughWorker("/lernen/regeln", "navigate");
assert.match(await cachedTrainingPage.text(), /cached public page/, "cached training page works offline");

const offlineFallback = await requestThroughWorker("/verein/chat", "navigate");
assert.match(await offlineFallback.text(), /Du bist offline/, "private pages show the offline fallback");

const offlineHelpPage = await requestThroughWorker("/offline.html", "navigate");
assert.match(await offlineHelpPage.text(), /Du bist offline/, "offline help page itself works offline");

const cachedEngine = await requestThroughWorker("/stockfish/stockfish-19-lite-single.js", "same-origin");
assert.match(await cachedEngine.text(), /engine asset/, "cached chess engine works offline");

networkOffline = false;
const rscRequest = makeRequest("/taktik?_rsc=offline-test", "same-origin");
await requestThroughWorker(rscRequest);
networkOffline = true;
const cachedRsc = await requestThroughWorker(rscRequest);
assert.match(await cachedRsc.text(), /cached RSC payload/, "previously fetched public route data works offline");

let interceptedApiRequest = false;
listeners.get("fetch")({
  request: makeRequest("/api/profile", "same-origin"),
  respondWith() {
    interceptedApiRequest = true;
  },
});
assert.equal(interceptedApiRequest, false, "API requests are never cached by the service worker");

console.log("Offline cache validation passed.");

function makeRequest(path, mode) {
  return {
    url: new URL(path, origin).href,
    method: "GET",
    mode,
    headers: new Headers(),
  };
}

async function requestThroughWorker(pathOrRequest, mode = "navigate") {
  const request = typeof pathOrRequest === "string"
    ? makeRequest(pathOrRequest, mode)
    : pathOrRequest;
  let responsePromise;
  listeners.get("fetch")({
    request,
    respondWith(value) {
      responsePromise = Promise.resolve(value);
    },
  });
  assert.ok(responsePromise, `service worker handles ${request.url}`);
  return responsePromise;
}
