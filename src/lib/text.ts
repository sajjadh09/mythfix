/**
 * Splits text into its first sentence and the rest. Sentence ends are . ! ?
 * (and the Uzbek/Russian/Hausa/Yoruba texts use the same marks) followed by a
 * space. Very short "sentences" (like "e.g.") are joined to the next one.
 */
export function splitFirstSentence(text: string): { first: string; rest: string } {
  const clean = (text || "").trim();
  const re = /[.!?…]["»”’)]?\s+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(clean))) {
    const end = m.index + m[0].length;
    const first = clean.slice(0, end).trim();
    if (first.length >= 25) return { first, rest: clean.slice(end).trim() };
  }
  return { first: clean, rest: "" };
}
