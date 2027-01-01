import fs from "node:fs";
import path from "node:path";
import { LOCALES, type Locale } from "@/lib/types";
import { normaliseClaim } from "@/lib/checker/cache";

/**
 * Saved answers for the 3 example claims on the checker page, one file per
 * language: content/<locale>/checker/examples.json. Each result is the real
 * JSON the live checker returned on `savedAt` (see README). They are shown
 * straight away when someone taps an example, labelled "Saved example".
 */
export interface SavedExample {
  claim: string;
  result: Record<string, unknown>;
}
export interface SavedExamples {
  savedAt: string;
  examples: SavedExample[];
}

const cache = new Map<string, SavedExamples | null>();

export function getSavedExamples(locale: string): SavedExamples | null {
  if (!(LOCALES as readonly string[]).includes(locale)) return null;
  if (cache.has(locale)) return cache.get(locale) ?? null;
  let data: SavedExamples | null = null;
  try {
    const file = path.join(process.cwd(), "content", locale, "checker", "examples.json");
    data = JSON.parse(fs.readFileSync(file, "utf-8")) as SavedExamples;
  } catch {
    data = null;
  }
  cache.set(locale, data);
  return data;
}

/** The saved answer for this exact example claim (same words, any case or punctuation). */
export function findSavedExample(
  claim: string,
  pageLocale: Locale
): { savedAt: string; result: Record<string, unknown> } | null {
  const want = normaliseClaim(claim);
  const order = [pageLocale, ...LOCALES.filter((l) => l !== pageLocale)];
  for (const locale of order) {
    const set = getSavedExamples(locale);
    const hit = set?.examples.find((e) => normaliseClaim(e.claim) === want);
    if (set && hit) return { savedAt: set.savedAt, result: hit.result };
  }
  return null;
}
