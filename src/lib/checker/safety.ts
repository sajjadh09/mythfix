/**
 * Simple keyword checks (several languages) for danger signs and self-harm.
 * These run before and independently of the AI, so the clinic box still shows
 * if the AI is down. They are deliberately broad: a false alarm only adds a
 * "go to a clinic" box.
 */

const EMERGENCY_KEYWORDS = [
  // English
  "chest pain", "fainted", "fainting", "passed out", "unconscious", "can't breathe", "cannot breathe",
  "difficulty breathing", "not breathing", "seizure", "convulsion", "fits", "stroke", "heavy bleeding",
  "bleeding a lot", "coughing blood", "vomiting blood", "blood in vomit", "poison", "poisoned", "overdose",
  "snake bite", "snakebite", "stiff neck", "very high fever",
  // Hausa
  "ciwon kirji", "ciwon ƙirji", "suma", "ya suma", "ta suma", "farfadiya", "zubar jini", "guba",
  // Yoruba
  "irora àyà", "irora aya", "dákú", "daku", "gìrì", "giri", "majele", "májèlé",
  // Russian
  "боль в груди", "обморок", "потерял сознание", "потеряла сознание", "не могу дышать", "судорог",
  "кровотечение", "отравлен", "передозиров",
  // Uzbek
  "ko'krak og'rig", "koʻkrak ogʻrig", "ko‘krak og‘rig", "hushdan ketdi", "hushidan ketdi", "nafas ololmay",
  "tutqanoq", "qon ketish", "zaharlan",
];

const SELF_HARM_KEYWORDS = [
  // English
  "suicide", "suicidal", "kill myself", "end my life", "self-harm", "self harm", "hurt myself",
  "want to die", "don't want to live", "cut myself",
  // Hausa
  "kashe kaina", "kashe kai", "cutar da kaina",
  // Yoruba
  "pa ara mi", "ṣe ara mi léṣe", "se ara mi lese",
  // Russian
  "суицид", "самоубий", "покончить с собой", "убить себя", "не хочу жить", "навредить себе",
  // Uzbek
  "o'zimni o'ldir", "oʻzimni oʻldir", "o‘zimni o‘ldir", "o'z joniga qasd", "yashashni xohlamayman",
];

function includesAny(text: string, words: string[]): boolean {
  const lower = text.toLowerCase();
  return words.some((w) => {
    const word = w.toLowerCase();
    // Short words must match as whole words to avoid false hits.
    if (word.length <= 5) {
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`(^|[^\\p{L}])${escaped}($|[^\\p{L}])`, "u").test(lower);
    }
    return lower.includes(word);
  });
}

export function detectEmergency(text: string): boolean {
  return includesAny(text, EMERGENCY_KEYWORDS);
}

export function detectSelfHarm(text: string): boolean {
  return includesAny(text, SELF_HARM_KEYWORDS);
}

/**
 * Removes any sentence from AI text that looks like a dose or amount
 * (e.g. "500 mg", "2 tablets", "3 times a day", "a cup of"). We never show doses.
 */
const DOSE_PATTERN =
  /(\d+([.,]\d+)?\s*(mg|mcg|µg|g|kg|ml|l|iu|milligrams?|grams?|litres?|liters?|tablets?|capsules?|pills?|drops?|teaspoons?|tablespoons?|spoons?|cups?|glass(es)?|sachets?|times)\b)|(\b(once|twice|three times)\s+(a|per)\s+(day|week)\b)|\bdos(e|es|age|ing)\b|доз[аиуы]|\bdoza\b/i;

/** Sentences that look like diet or weight-loss advice. We never show diet tips. */
const DIET_PATTERN =
  /\b(diets?|dieting|balanced diet|eat(ing)? (more|less|healthy|a balanced|plenty)|less (salt|sugar|fat)|low[- ](salt|sugar|fat|carb)|(reduce|cut|limit)( down on)? (salt|sugar|fat)|lose weight|weight[- ]loss|calories?|fasting|skip(ping)? meals?)\b/i;

export function stripDoseSentences(text: string): string {
  if (!text) return "";
  const parts = text.split(/(?<=[.!?።])\s+/u);
  return parts
    .filter((p) => !DOSE_PATTERN.test(p) && !DIET_PATTERN.test(p))
    .join(" ")
    .trim();
}
