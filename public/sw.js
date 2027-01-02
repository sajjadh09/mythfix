/*
 * MythFix service worker. Kept simple on purpose.
 *
 * - Pages and files: network first, so updates always show when online.
 *   A good copy is kept in the "runtime" cache as a fallback for offline.
 * - "Save for offline" (topic pages) puts the page and its files in the
 *   "saved" cache, which is never trimmed. See src/lib/offline.ts.
 * - Offline and not cached: /offline.html (5 languages).
 * - Never cached: /api/* (the checker needs the internet), Next.js RSC data
 *   requests, and anything not from this site.
 */
// Bump on every design change so installed apps drop old caches.
const VERSION = "v2-2027-01-design";
const RUNTIME = "mythfix-runtime-" + VERSION;
const SAVED = "mythfix-saved"; // same name as src/lib/offline.ts
const SHELL = "mythfix-shell-" + VERSION;
const OFFLINE_URL = "/offline.html";
const SHELL_FILES = [OFFLINE_URL, "/icons/icon-192.png", "/manifest.webmanifest"];
const LOCALES = ["en", "uz", "ru", "ha", "yo"];
const MAX_RUNTIME = 80;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("mythfix-") && k !== RUNTIME && k !== SAVED && k !== SHELL)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isRsc(request, url) {
  return request.headers.get("RSC") === "1" || url.searchParams.has("_rsc");
}

async function trim(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - MAX_RUNTIME; i++) await cache.delete(keys[i]);
}

async function fromCaches(request) {
  const saved = await caches.open(SAVED);
  const hit = (await saved.match(request, { ignoreSearch: true })) || (await caches.match(request, { ignoreSearch: true }));
  if (hit) return hit;
  // "/" redirects to a language: offline, use any cached home page.
  const url = new URL(request.url);
  if (request.mode === "navigate" && url.pathname === "/") {
    for (const l of LOCALES) {
      const home = await caches.match("/" + l, { ignoreSearch: true });
      if (home) return home;
    }
  }
  return undefined;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return; // network only
  if (url.pathname === "/sw.js") return;

  // Next.js page data: network only. If it fails, Next.js loads the full
  // page instead, which this worker can answer from the cache.
  if (isRsc(request, url)) return;

  event.respondWith(
    (async () => {
      try {
        // Pages skip the browser's HTTP cache, so online always means fresh.
        // (A navigate request cannot be copied with options, so build a new one;
        // redirect "manual" hands redirects like "/" -> "/en" back to the browser.)
        const response =
          request.mode === "navigate"
            ? await fetch(request.url, { cache: "no-store", redirect: "manual", credentials: "same-origin", headers: request.headers })
            : await fetch(request);
        if (response.ok && response.type === "basic" && !response.redirected) {
          const copy = response.clone();
          event.waitUntil(
            caches.open(RUNTIME).then(async (c) => {
              await c.put(request, copy);
              await trim(c);
            })
          );
        }
        return response;
      } catch (err) {
        const cached = await fromCaches(request);
        if (cached) return cached;
        if (request.mode === "navigate") {
          const offline = await caches.match(OFFLINE_URL);
          if (offline) return offline;
        }
        throw err;
      }
    })()
  );
});
