import { createHash } from "node:crypto";

/**
 * Small in-memory LRU cache for finished Rumour Checker answers.
 *
 * - Key: a SHA-256 hash of the normalised claim plus the page language, so the
 *   typed text itself is never kept.
 * - Only complete, successful answers are stored (the route decides). Errors,
 *   "AI not available" answers and anything with the clinic or self-harm box
 *   are never cached.
 * - Limits: 24 hours per entry, at most 300 entries (oldest used dropped first).
 * - On Vercel (serverless) each server instance has its own memory, and
 *   instances start and stop on their own, so this is best-effort: a repeated
 *   claim is fast only when it reaches the same warm instance.
 */
const TTL_MS = 24 * 60 * 60 * 1000;
const MAX_ENTRIES = 300;

interface Entry {
  value: unknown;
  expires: number;
}
const store = new Map<string, Entry>();

/** Lower case, NFC, no punctuation, single spaces: "Neem leaves cure malaria!" = "neem leaves cure malaria". */
export function normaliseClaim(claim: string): string {
  return claim
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

export function cacheKey(claim: string, locale: string): string {
  return createHash("sha256").update(`${locale}\u0000${normaliseClaim(claim)}`).digest("hex");
}

export function cacheGet<T>(key: string): T | null {
  const hit = store.get(key);
  if (!hit) return null;
  if (hit.expires <= Date.now()) {
    store.delete(key);
    return null;
  }
  // Move to the newest end (LRU).
  store.delete(key);
  store.set(key, hit);
  return hit.value as T;
}

export function cacheSet(key: string, value: unknown): void {
  store.delete(key);
  store.set(key, { value, expires: Date.now() + TTL_MS });
  while (store.size > MAX_ENTRIES) {
    const oldest = store.keys().next().value;
    if (oldest === undefined) break;
    store.delete(oldest);
  }
}
