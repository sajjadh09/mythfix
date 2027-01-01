/**
 * Normalises text for the topic search so words match in every language:
 * - lower case (works for Latin and Cyrillic)
 * - removes accents and tone marks (NFD + strip combining marks), so
 *   "iba efon" matches "ibà ẹ̀fọn" and "ё" matches "е"
 * - maps Hausa hooked letters (ɓ ɗ ƙ ƴ) to b d k y
 * - drops apostrophe-like marks, so Uzbek "qo'l", "qoʻl" and "qol" all match
 */
const HOOKED: Record<string, string> = { "ɓ": "b", "ɗ": "d", "ƙ": "k", "ƴ": "y" };

export function normalizeSearch(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[ɓɗƙƴ]/g, (c) => HOOKED[c] ?? c)
    .replace(/[ʻʼ'’‘`´]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
