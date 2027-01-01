/**
 * Simple keyword checks (several languages) for danger signs and self-harm.
 * These run before and independently of the AI, so the clinic box still shows
 * if the AI is down.
 *
 * Emergency words are SYMPTOMS or SITUATIONS (chest pain, fainting, not
 * breathing, fits, heavy bleeding, swallowed poison), never disease names.
 * A claim that only names a disease ("lemon water cures cholera") must not
 * raise the clinic box. Symptom words stay broad on purpose: a false alarm
 * only adds a "go to a clinic" box, a miss could cost a life.
 */

const EMERGENCY_KEYWORDS = [
  // English
  "chest pain", "pain in my chest", "pain in his chest", "pain in her chest", "fainted", "fainting",
  "passed out", "collapsed", "unconscious", "won't wake up", "can't breathe", "cannot breathe",
  "can't breath", "difficulty breathing", "trouble breathing", "struggling to breathe", "not breathing",
  "seizure", "convulsion", "convulsing", "fits", "having a stroke", "face drooping", "heavy bleeding",
  "bleeding a lot", "won't stop bleeding", "coughing blood", "coughing up blood", "vomiting blood",
  "blood in vomit", "poisoned", "swallowed poison", "drank poison", "ate poison", "overdose", "overdosed",
  "snake bite", "snakebite", "bitten by a snake", "stiff neck", "very high fever",
  // Hausa
  "ciwon kirji", "ciwon ƙirji", "ya suma", "ta suma", "na suma", "sun suma", "farfadiya",
  "zubar jini", "jini yana zuba", "ya sha guba", "ta sha guba", "na sha guba", "ba ya numfashi",
  "ba ta numfashi", "wahalar numfashi", "sari ya ciji", "maciji ya sare",
  // Yoruba
  "irora àyà", "irora aya", "àyà ń dùn", "aya n dun", "dákú", "daku", "gìrì", "giri", "jẹ májèlé",
  "je majele", "mu májèlé", "mu majele", "kò lè mí", "ko le mi", "ẹ̀jẹ̀ ń dà", "eje n da",
  "ejò bù", "ejo bu",
  // Russian
  "боль в груди", "болит грудь", "обморок", "потерял сознание", "потеряла сознание", "не могу дышать",
  "не может дышать", "задыха", "судорог", "сильное кровотечение", "кровотечение", "отравился",
  "отравилась", "отравлен", "передозиров", "укусила змея",
  // Uzbek
  "ko'krak og'rig", "koʻkrak ogʻrig", "ko‘krak og‘rig", "hushdan ketdi", "hushidan ketdi", "nafas ololmay",
  "tutqanoq", "qon ketish", "qon ketyapti", "zaharlan", "ilon chaqdi",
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
