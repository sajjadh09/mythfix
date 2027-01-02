/**
 * Statistics rule for AI-written text (no imports, so scripts can use it too).
 *
 * The AI must not show percentages or statistics: it cannot cite where a
 * number came from. Numbers from a Fact Check result or from our myth cards
 * are shown in their own fields and never pass through this filter.
 *
 * A sentence is REMOVED when it contains any of:
 *  1. A percentage: "%", "٪", "‰", "percent", "per cent", "percentage",
 *     "процент", "foiz", Hausa "kashi <number>", Yoruba "ìdá <number>" or
 *     "nínú ọgọ́rùn-ún" (out of a hundred).
 *  2. A ratio "X in Y" / "X out of Y" where both X and Y are numbers (digits
 *     or number words): "1 in 3", "one in five", "2 out of every 10",
 *     "1 из 5", "5 tadan 1", "daya cikin uku", "ọ̀kan nínú mẹ́ta".
 *  3. A large count: a number with thousands separators ("1,000",
 *     "10 000"), any number of 5+ digits, or million/billion in any of our
 *     languages ("2 million", "millions of", "миллион", "miliyan"), or
 *     thousand/"тысяч"/"ming"/"dubu"/"ẹgbẹ̀rún" after a digit.
 *  4. A multiplier: "3 times more/less/higher/as likely", "twice as likely",
 *     "half as", "-fold", Russian "в 3 раза", Uzbek "3 barobar".
 *  5. A count of people or cases with 2+ digits: "50 people", "12 deaths",
 *     "300 000 человек", "20 mutane".
 *
 * KEPT: small numbers that are not statistics, such as "3 months",
 * "2 to 4 weeks", "age 5", "after 24 hours", years like "2019".
 * Digits in any script count (\p{Nd}), and accents are ignored when matching
 * (so Yoruba with or without tone marks matches the same).
 */

const N = "\\p{Nd}+(?:[.,]\\p{Nd}+)?";
const NUM_WORDS = [
  // English
  "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "hundred", "thousand",
  // Russian (common forms)
  "один", "одна", "одного", "одной", "два", "две", "двух", "три", "трёх", "трех", "четыре", "четырёх", "четырех",
  "пять", "пяти", "шесть", "шести", "десять", "десяти", "сто", "ста", "тысячи",
  // Uzbek
  "bir", "ikki", "uch", "to'rt", "toʻrt", "besh", "olti", "yetti", "sakkiz", "to'qqiz", "toʻqqiz", "o'n", "oʻn", "yuz", "ming",
  // Hausa
  "daya", "ɗaya", "biyu", "uku", "hudu", "huɗu", "biyar", "shida", "bakwai", "takwas", "tara", "goma", "dari", "ɗari", "dubu",
  // Yoruba (accents removed before matching)
  "okan", "eni", "meji", "meta", "merin", "marun", "marun-un", "mefa", "meje", "mejo", "mesan", "mesan-an", "mewa", "ogorun", "ogorun-un", "egberun",
].join("|");
const NUM = `(?:${N}|${NUM_WORDS})`;
const B = "(?<![\\p{L}\\p{N}])"; // word start
const E = "(?![\\p{L}\\p{N}])"; // word end

const STAT_PATTERNS: RegExp[] = [
  // 1. Percentages
  /[%٪‰]/u,
  new RegExp(`${B}(per ?cent|percentage|процент\\p{L}*|foiz\\p{L}*)${E}`, "iu"),
  new RegExp(`${B}kashi\\s+${NUM}${E}`, "iu"),
  new RegExp(`${B}ida\\s+${NUM}${E}`, "iu"),
  new RegExp(`${B}ninu\\s+ogorun`, "iu"),
  // 2. Ratios "X in Y"
  new RegExp(`${B}${NUM}\\s+(in|out of|из|cikin|a cikin|ninu)\\s+(every\\s+|каждых\\s+)?${NUM}${E}`, "iu"),
  new RegExp(`${B}${NUM}\\s+(tadan|kishidan|odamdan)\\s+${NUM}${E}`, "iu"),
  new RegExp(`${B}har\\s+${NUM}\\s+\\p{L}*dan\\s+(biri|${NUM})${E}`, "iu"),
  // 3. Large counts
  /(?<![\p{Nd}.,])\p{Nd}{1,3}(?:[,. \u00A0\u202F']\p{Nd}{3})+(?![\p{Nd}])/u,
  /\p{Nd}{5,}/u,
  new RegExp(`${B}(millions?|billions?|миллион\\p{L}*|миллиард\\p{L}*|million\\p{L}*|milliard\\p{L}*|mln|mlrd|miliyan|biliyan|milionu|bilionu|milio\\p{L}*)${E}`, "iu"),
  new RegExp(`\\p{Nd}\\s*(thousands?|тысяч\\p{L}*|тыс\\.?|ming|dubu|egberun)${E}`, "iu"),
  // 4. Multipliers
  new RegExp(`${B}${NUM}\\s*(times|x)\\s+(more|less|fewer|higher|lower|greater|as)${E}`, "iu"),
  /\b(twice|half) as (likely|many|much|common)\b/i,
  new RegExp(`${B}(two|three|four|five|ten|\\p{Nd}+)-?fold${E}`, "iu"),
  new RegExp(`${B}в\\s+${NUM}\\s+раз`, "iu"),
  new RegExp(`\\p{Nd}+\\s+barobar`, "iu"),
  // 5. Counts of people or cases (2+ digits), or "thousands of people"
  /\b(hundreds|thousands|millions|billions) of (people|children|women|men|babies|deaths|cases|lives)\b/i,
  new RegExp(
    `\\p{Nd}{2,}\\s+(people|persons|deaths|cases|children|women|men|babies|adults|patients|infections|человек\\p{L}*|смерт\\p{L}*|случа\\p{L}*|детей|kishi\\p{L}*|odam\\p{L}*|bola\\p{L}*|mutane|yara|mutuwa|eniyan|omo)${E}`,
    "iu"
  ),
];

/** Lowercase, accents removed (Yoruba tone marks, ё→е etc.) for matching only. */
function fold(s: string): string {
  return s.normalize("NFD").replace(/\p{M}/gu, "").normalize("NFC").toLowerCase();
}

/** True when the sentence contains a percentage or a statistic (see rule above). */
export function hasStatistic(sentence: string): boolean {
  const f = fold(sentence);
  return STAT_PATTERNS.some((re) => re.test(f) || re.test(sentence.toLowerCase()));
}

/** Removes every sentence that contains a statistic. */
export function stripStatSentences(text: string): string {
  if (!text) return "";
  return text
    .split(/(?<=[.!?።])\s+/u)
    .filter((p) => !hasStatistic(p))
    .join(" ")
    .trim();
}
