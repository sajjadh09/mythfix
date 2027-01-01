import { getMythCardSet } from "@/lib/content";
import { LOCALES, type MythCard } from "@/lib/types";

/** Card sets and the page each one is shown on. */
const CARD_SETS: { id: string; path: string }[] = [
  { id: "prevention", path: "" },
  { id: "nutrition", path: "/category/nutrition" },
];

export interface CardRef {
  setId: string;
  card: MythCard;
  /** Link to the card on our site, e.g. /ha#card-malaria-fever */
  href: string;
}

const STOP = new Set(
  "the a an and or of to in on for is are be it its that this with by as at from can cure cures will does do not no yes you your my i we they he she all any more many very ya da a ta na ne ce ba wa ni ti si fun o".split(
    " "
  )
);

export function tokens(text: string): string[] {
  return (text.toLowerCase().normalize("NFC").match(/[\p{L}\p{N}]+/gu) ?? []).filter(
    (t) => t.length > 2 && !STOP.has(t)
  );
}

/** Word overlap between claim and card text (0..1). Needs at least 2 shared words. */
function overlap(claimTokens: Set<string>, cardText: string): number {
  const ct = [...new Set(tokens(cardText))];
  if (ct.length === 0) return 0;
  const hit = ct.filter((t) => claimTokens.has(t)).length;
  if (hit < 2) return 0;
  return hit / Math.min(ct.length, claimTokens.size);
}

/** All cards in the given locale (falls back to English), keyed by card id. */
export function getAllCards(locale: string): CardRef[] {
  const out: CardRef[] = [];
  for (const set of CARD_SETS) {
    const data = getMythCardSet(locale, set.id);
    if (!data) continue;
    for (const card of data.cards) {
      out.push({ setId: set.id, card, href: `/${locale}${set.path}#card-${card.id}` });
    }
  }
  return out;
}

/**
 * Step b: check our own myth cards first. Compares the claim with each card's
 * myth and topic in every language we have, and returns card ids that match well.
 */
export function matchCardsLocally(claim: string): string[] {
  const claimTokens = new Set(tokens(claim));
  if (claimTokens.size === 0) return [];
  const scores = new Map<string, number>();
  for (const locale of LOCALES) {
    for (const ref of getAllCards(locale)) {
      const localNames = (ref.card.localNames ?? []).map((n) => n.name).join(" ");
      const s = Math.max(
        overlap(claimTokens, ref.card.myth),
        overlap(claimTokens, `${ref.card.topic} ${localNames}`) * 0.8
      );
      scores.set(ref.card.id, Math.max(scores.get(ref.card.id) ?? 0, s));
    }
  }
  const ranked = [...scores.entries()]
    .filter(([, s]) => s >= 0.6)
    .sort((a, b) => b[1] - a[1]);
  // Keep the best match, and a second one only if it is also a strong match.
  return ranked
    .filter(([, s], i) => i === 0 || s >= 0.8)
    .slice(0, 2)
    .map(([id]) => id);
}
