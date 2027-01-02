"use client";

/**
 * "Save for offline": keeps a topic page and the files it needs in the
 * browser cache "mythfix-saved" (read by public/sw.js when offline), and a
 * small list of saved pages in localStorage for the Saved pages screen.
 * Nothing is sent anywhere; it all stays on this device.
 */
export const SAVED_CACHE = "mythfix-saved"; // same name as public/sw.js
const LIST_KEY = "mythfix-saved-pages";

export interface SavedPage {
  url: string; // path, e.g. /en/category/hygiene/handwashing-and-clean-water
  title: string;
  locale: string;
  savedAt: string; // ISO date
}

export function offlineSupported(): boolean {
  return typeof window !== "undefined" && "caches" in window && "serviceWorker" in navigator;
}

export function listSaved(): SavedPage[] {
  try {
    const list = JSON.parse(localStorage.getItem(LIST_KEY) || "[]");
    return Array.isArray(list) ? list.filter((p) => p && typeof p.url === "string") : [];
  } catch {
    return [];
  }
}

function writeList(list: SavedPage[]) {
  localStorage.setItem(LIST_KEY, JSON.stringify(list));
  window.dispatchEvent(new Event("mythfix-saved-change"));
}

export function isSaved(url: string): boolean {
  return listSaved().some((p) => p.url === url);
}

/** Same-site files this page uses: scripts, styles, fonts and images. */
function pageAssets(): string[] {
  const urls = new Set<string>();
  const add = (u: string | null | undefined) => {
    if (!u) return;
    try {
      const abs = new URL(u, location.href);
      if (abs.origin === location.origin && !abs.pathname.startsWith("/api/")) urls.add(abs.pathname + abs.search);
    } catch {
      /* ignore */
    }
  };
  document.querySelectorAll<HTMLScriptElement>("script[src]").forEach((s) => add(s.getAttribute("src")));
  document
    .querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"], link[rel="preload"], link[rel="icon"], link[rel="manifest"]')
    .forEach((l) => add(l.getAttribute("href")));
  document.querySelectorAll<HTMLImageElement>("img[src]").forEach((i) => add(i.getAttribute("src")));
  // Files the browser already loaded (fonts, chunks loaded later).
  performance.getEntriesByType("resource").forEach((e) => {
    const u = new URL(e.name, location.href);
    if (u.pathname.startsWith("/_next/static/")) add(e.name);
  });
  return [...urls];
}

/** Saves this page (and the Saved pages screen) for offline use. */
export async function savePage(page: Omit<SavedPage, "savedAt">): Promise<void> {
  const cache = await caches.open(SAVED_CACHE);
  const res = await fetch(page.url, { cache: "reload" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  await cache.put(page.url, res);
  const extra = [...pageAssets(), `/${page.locale}/saved`, "/offline.html"];
  await Promise.all(
    extra.map(async (u) => {
      try {
        const r = await fetch(u);
        if (r.ok && !r.redirected) await cache.put(u, r);
      } catch {
        /* one missing file should not stop the save */
      }
    })
  );
  const list = listSaved().filter((p) => p.url !== page.url);
  list.unshift({ ...page, savedAt: new Date().toISOString() });
  writeList(list);
}

/** Removes a saved page (shared files stay, they are small and reused). */
export async function removePage(url: string): Promise<void> {
  try {
    const cache = await caches.open(SAVED_CACHE);
    await cache.delete(url);
  } catch {
    /* ignore */
  }
  writeList(listSaved().filter((p) => p.url !== url));
}
