# MythFix

**Reliable health information in simple words, organised in clear categories, with every tip linked to a trusted source like WHO, NHS, or NIMH.**

Built for **Hack The Cure** — Track: **Health Education and Misinformation**  
Team: **Myth Busters**

---

## What is included

- **Home page** with instant search across topics, tips, and myths/facts, plus 7 category cards:
  1. Common Illnesses
  2. Nutrition
  3. Mental Health *(featuring **Eating and the Mind**, a simple guide to anorexia, bulimia and binge eating disorder, with a "Go deeper" research section led by **Jenna Boshra**)*
  4. Mothers and Children
  5. Vaccines
  6. Symptoms of Disease
  7. Hygiene
- **Category pages** listing every topic in that category with reading time and source count.
- **Topic pages** displaying:
  - Simple explanation
  - Interactive 3-part brain visual (**Notice**, **Enjoy**, **Control**) on *Eating and the Mind*, inside a "Go deeper" section that is closed by default
  - Key tips, each linked directly to its trusted public health source
  - Myths vs Facts
  - When to see a doctor (on *Eating and the Mind*: "When to get help", with warning signs and a "go to a clinic now" box)
  - Full list of trusted source links
- **Myth cards** (reusable component): each card shows the myth, the fact, the possible harm, what to do, local names (when the source report gives them) and source links.
  - **Home page → "Prevention"**: 6 cards (malaria and fever, mosquito nets, handwashing, vaccines, when to see a health worker/stroke, diarrhoea and ORS).
  - **Nutrition page → "Food myths"**: 6 cards (safe drinking water, safe food, garlic and COVID-19, lemon water and cancer, bitter leaf and diabetes, coconut water and poisoning).
  - Every fact links to a WHO or NHS page that supports it. Myths taken from the Africa Check reports link to the report PDF where the claim was reported.
- **Multilingual support** via `next-intl` with a language switcher for:
  - English (`en`) — populated with 2 sample topics per category
  - Uzbek (`uz`) — fully translated (AI draft, being reviewed; the site shows a small note saying so)
  - Russian (`ru`) — fully translated (AI draft, being reviewed; the site shows a small note saying so)
  - Hausa (`ha`) — fully translated (AI draft, being reviewed; the site shows a small note saying so)
  - Yoruba (`yo`) — fully translated (AI draft, being reviewed; the site shows a small note saying so)
- **File-based JSON content** in `/content/<language>/<category>.json` — no database required, so new topics can be added without changing application code.

- **Rumour Checker** (`/<language>/check`, big button on the home page): paste a health claim and press Check. See [Rumour Checker](#rumour-checker) below.

> **Scope note:** Offline mode is not included yet and will be added in a future milestone.

---

## Rumour Checker

Page: `/<language>/check` (all 5 languages). API: `POST /api/check` with `{ "claim": "...", "locale": "en" }`.

What the server route does, in order:

1. **Limits:** claims over 500 characters are refused, and there is a simple per-IP rate limit (8 checks a minute). The rate limit is kept in memory, so on Vercel (serverless) it is **best-effort only**: each server instance counts on its own. The claim is always treated as data: it is placed between clear markers in the prompt and the AI is told to ignore any instructions inside it.
2. **Saved examples:** the 3 example claims on the page have saved answers (see below), returned at once with no AI call.
3. **Cache:** a repeated claim gets the stored answer (see [Cache](#cache)).
4. **Our myth cards first:** the claim is compared with every MythFix myth card in all languages (used if the AI is down).
5. **Fact checks (not AI):** Google Fact Check Tools `claims:search` with the first sentence of the claim (quotes and bracketed notes removed, at most 150 characters), in any language (up to 5 results). Long text gets no hits from this API.
6. **One Gemini call** (main model `gemini-3.5-flash-lite`, fallback `gemini-3.8-flash`; we switched because `gemini-3.8-flash` kept returning HTTP 429; see https://ai.google.dev/gemini-api/docs/models and https://ai.google.dev/gemini-api/docs/pricing) does everything in one answer: detects the language, translates the claim to English, picks matching myth cards, says which fact-check results are about the same claim (by number; it cannot add any), gives the verdict (true / false / misleading / unverified) and risk (Safe / Careful / Dangerous) written in the claim's language, and flags danger signs or self-harm. It also rates its evidence (strong / some / none).
   - **Evidence rule:** a verdict other than "unverified" needs a same-claim fact check, one of our myth cards, or trusted WHO/NHS pages the AI rated as strong, direct support. **"true" needs more:** strong WHO/NHS pages, no matching myth card, and no same-claim fact check rated false or partly false. Anything weaker becomes "unverified". `meta.aiVerdict` and `meta.verdictRule` show when the rule changed the AI's answer.
7. **Second fact-check search (not AI), only if needed:** when step 5 found nothing about the claim (any language), Fact Check Tools is searched again with Gemini's 2–4 English key words. These results are shown only if their words closely match Gemini's one-sentence core claim, and they never change the verdict.

**Gemini calls per check:** before this change, 2 calls (language/translation, then verdict). Now 1 call. If Google says the model is busy (HTTP 429 or 503) or it times out, it is tried once more after a short wait (0.8 s), then the fallback model `gemini-3.8-flash` is tried once. So a check makes 1 call normally and at most 3 when Google is busy. Every check stays inside a time budget so it finishes before the 60 s limit. The response's `meta` field shows how many calls were made and, if any failed, a short safe reason (model, HTTP status, Google error code; never the key or the claim).

### Cache

- Finished answers are kept in server memory for **24 hours**, at most **300** answers (least recently used dropped first). `src/lib/checker/cache.ts`.
- The key is a SHA-256 hash of the claim (lower case, no punctuation, single spaces) plus the page language, so the typed text itself is not kept.
- Only complete answers are cached (AI verdict with an explanation and steps). Errors, "AI not available" answers, and any answer that shows the clinic-now or self-harm box are **never** cached.
- **Limit:** on Vercel each server instance has its own memory and instances start and stop on their own, so this is best-effort: a repeated claim is fast only when it reaches the same warm instance. No database or paid cache service is used. The response header `x-mythfix-cache` says `hit`, `miss` or `saved`.

### Saved examples

The 3 example claims in each language have real answers saved from the live checker on **2027-01-01** in `content/<language>/checker/examples.json`. Tapping an example shows the saved answer at once, labelled "Saved example · <date>". The AI text was not edited; only the response `meta` field was removed. To refresh them, run the examples on the live checker again and replace the files.

### How often it agrees with TrueSeeker (evaluation)

Two runs on the live checker, each on its own seeded sample of 50 TrueSeeker claims, one time each, no cache:

| | Run 1, 2027-01-02 00:00 WAT (before the fix) | Run 2, 2027-01-02 00:40 WAT (after commit `f426264`) |
|---|---|---|
| Sample (accurate / misleading / false / unverified) | 15 / 15 / 15 / 5, seed `20270101` | 22 / 23 / 5 / 0, seed `20270102`, no run-1 ids |
| **Agreement with TrueSeeker labels** | **9/50 (18%)** | **7/50 (14%)** |
| Leaving out unverified-labelled claims | 4/45 (9%) | 7/50 (14%) |
| Per label (accurate / misleading / false / unverified) | 1/15, 2/15, 1/15, 5/5 | 6/22, 0/23, 1/5, – |
| Verdicts true / misleading / false / unverified | 1 / 3 / 1 / 45 | 8 / 1 / 2 / 39 |
| False-labelled claims called true | 0 of 15 | 0 of 5 |
| Misleading-labelled claims called true | 0 of 15 | 2 of 23 |
| Failed calls / cache hits | 0 / 0 | 0 / 0 |
| Myth card / Fact Check matches | 3 / 0 | 0 / 0 |

What changed: the old rule turned every verdict into "unverified" unless a fact check, myth card or trusted page backed it, and the trusted list had only 15 pages, so the AI's own true/false/misleading answers were thrown away. The fix added 33 checked WHO/NHS pages, lets a verdict stand when those pages strongly support it, makes "true" stricter, and sends Fact Check short queries. Run 2 still said "unverified" for 39 of 50 (25 of them held back by the evidence rule). The samples differ (run 1 used 15 of the 20 false and all 5 unverified claims in the set), so this is not a like-for-like before/after. In short: no false claim was called true, the checker is cautious and often says "not verified", and in run 2 it called 2 misleading-labelled claims true. The Why page says this in all 5 languages, and every "true" answer now shows "Check the sources. A claim can be partly right and still mislead." (also on the share picture and WhatsApp text).

Run 1 detail: on 2027-01-01/02 (WAT) we sent a fixed sample of **50** health claims from the TrueSeeker test set (seed `20270101`: 15 accurate, 15 misleading, 15 false, 5 unverified) to the live checker, one run, no cache and no saved answers. The checker **agreed with the TrueSeeker label on 9 of 50 (18%)**. It said "not verified" for 45 of 50, and it never called a false-labelled claim true (0 of 15). 0 failed calls; 49 answers came from `gemini-3.5-flash-lite`, 0 from the `gemini-3.8-flash` fallback, 1 from myth cards/Fact Check only; 3 myth-card matches, 0 Fact Check matches, 0 cache hits.

This is **agreement, not accuracy**: TrueSeeker's labels are written by an AI with no human review. Limits: only 50 claims, one run, Gemini answers vary, Google Fact Check found nothing for these long Instagram captions, and the checker says "unverified" when unsure. The worker that ran the checks crashed after finishing; scores were computed from its saved log and no check was redone. Full method, causes, per-label tables and every row: [`data/eval_results/METHOD.md`](data/eval_results/METHOD.md), `results.json`, `results.csv` (run 1) and `run2/` (run 2). Scripts: `scripts/eval_sample.py`, `scripts/eval_run.py`, `scripts/eval_score.py` (scoring only, no API calls).

### Share cards

A **Share** button on every checker answer and every myth card makes a picture for WhatsApp with [html-to-image](https://github.com/bubkoo/html-to-image): a big verdict label (FALSE, MISLEADING, TRUE or NOT VERIFIED, in the page language, with an icon) right beside the claim, a short fact, what to do, the source name, mythfix.vercel.app and "Not medical advice". The picture is always shown in a popup as a real image, so people can press and hold it to save or share it (this also works in in-app browsers where downloads fail silently). The popup has **Share image** (only when the browser can share files, Web Share API), **Download**, and **Share as text on WhatsApp** (a `wa.me` link with the verdict, claim, a short fact, the source name and the page link). The site never says the image was saved, because a web page cannot know that; it says: "If it did not save, press and hold the image, or open this site in Chrome." Esc, the close button (48 px) or tapping outside closes the popup. Myth cards are FALSE unless a card sets `verdict`. There is no Share button on answers that show the clinic-now or self-harm box, or when the AI could not give a full answer. Fonts: Inter with the latin-ext (Hausa ɓ ɗ ƙ ƴ), cyrillic and vietnamese (Yoruba ẹ ọ and tone marks) subsets, embedded into the picture. The share-label translations (uz, ru, ha, yo) are AI drafts that need native-speaker review.

Safety rules:

- **Links:** the AI never writes links. Sources shown are only: Fact Check result links, our myth card sources, or a fixed list of WHO and NHS pages checked by hand (`src/lib/checker/allowlist.ts`). The AI can only pick ids from that list.
- **Danger signs and self-harm:** a multi-language keyword check for symptoms or situations (chest pain, fainting, not breathing, fits, heavy bleeding, swallowed poison and more, in all 5 languages), plus an AI flag. The AI flag counts only when the text says a dangerous symptom or situation is happening to a person, and it must quote those words from the claim. Naming a disease (for example "lemon water cures cholera") is not enough. Self-harm or suicide always shows the help box. If either fires, a "go to a clinic now" box is shown first, with NHS emergency links.
- **No doses or diet tips:** the AI is told never to give them, and any sentence that looks like a dose or amount is removed before it is shown.
- **No statistics from the AI:** any sentence in AI-written text (explanation, why people believe it, what to do, when to see a doctor) that has a percentage ("%", "per cent", "процент", "foiz", Hausa "kashi 80", Yoruba "ìdá"), an "X in Y" ratio with numbers on both sides ("1 in 3", "one in five", "1 из 5", "ɗaya cikin uku", "ọ̀kan nínú mẹ́ta"), a large count ("1,000", 5+ digits, million/billion in any of our languages), a multiplier ("3 times more likely", "twice as likely", "в 3 раза") or a count of people/cases with 2+ digits ("50 people") is removed. Small numbers such as "3 months", "age 5", "24 hours" or a year stay. Digits in any script count, and Yoruba tone marks are ignored when matching. Text from our myth cards and Google Fact Check results is never filtered. Rule and examples: `src/lib/checker/stats.ts`. The saved example answers were scanned with the same rule on 2027-01-02: nothing matched, so nothing was removed.
- **Failures:** if Fact Check fails, the answer uses Gemini with trusted sources. If Gemini fails or a key is missing, the page shows a friendly message (and any card or safety links it can still find) instead of crashing.
- **Privacy:** the checker page says: "We don't keep your text. Answers may be stored for 24 hours to make repeat checks faster." Nothing the user types is logged or saved to disk. Finished answers (not the typed text) may stay in server memory for up to 24 hours (see Cache); answers about someone's own symptoms or self-harm are never kept.
- The page shows: "AI can make mistakes. This is not medical advice."

Keys are set only as server environment variables on Vercel: `GEMINI_API_KEY` and `FACTCHECK_API_KEY`. They are read in the route handler only, never sent to the browser and never in the code. For local testing, put them in `.env.local` (ignored by git).

The checker UI text in uz, ru, ha and yo (the `checker` strings in `messages/`) is an AI-assisted draft that needs native-speaker review, like the other translations.

---

## Tech Stack

- **Next.js** (App Router) + **TypeScript**
- **Tailwind CSS**
- **next-intl** for multilingual routing and UI copy
- **Lucide React** for clean, accessible icons

---

## How to Run Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Open in your browser:**
   Visit [http://localhost:3000](http://localhost:3000) (redirects automatically to `/en`, or pick another language from the switcher).

### Other Scripts

- `npm run build` — build the production bundle
- `npm run start` — run the production server after building
- `npm run lint` — run ESLint checks

---

## Adding or Translating Content (No Code Changes)

**Check for untranslated text:** `node scripts/check-translations.mjs` lists, per language, every string in `messages/` and `content/` that is still the same as English (add `uz --list` to see them). URLs, ids, names like WHO, NHS, MythFix and Dogonyaro, local plant names and research citations are ignored. The saved Rumour Checker example answers (`content/*/checker/examples.json`) are kept exactly as the AI returned them and are not checked. Only turn on a language's AI-translation note (`translationNotice` in `messages/<locale>.json`) when this shows 0 for that language.

All health content lives in:

```
content/
  en/
    common-illnesses.json
    nutrition.json
    mental-health.json
    mothers-and-children.json
    vaccines.json
    symptoms-of-disease.json
    hygiene.json
  uz/   (translated, AI draft)
  ru/   (translated, AI draft)
  ha/   (translated, AI draft)
  yo/   (translated, AI draft)
```

Myth cards live in `content/<language>/cards/<set>.json`. `prevention.json` is shown on the home page; a set named after a category slug (for example `nutrition.json`) is shown on that category page. If a language has no cards file, the English one is shown. Card fields are defined in `src/lib/types.ts` (`MythCard`, `MythCardSet`).

To add a new topic, append an object to the `topics` array in the relevant category JSON file. It will automatically appear on the home page search, its category page, and at `/<locale>/category/<category>/<slug>`.

UI strings live in `messages/<locale>.json`.

> **Translations need human review.** The Uzbek, Russian, Hausa and Yoruba myth cards (`content/{uz,ru,ha,yo}/cards/`) and the `mythCards` UI strings were drafted with AI help and have **not** yet been checked by native speakers or health workers. Please have them reviewed before relying on them. All links, claim ids and local names are kept the same as in English.

---

## Credits and licence

- Myths marked with a report link come from **"Monitoring health misinformation in Nigeria: A collection of potentially harmful claims"**, quarterly reports by researchers from the **Department of Mass Communication, University of Lagos, led by Dr Theresa Amobi**, published by **Africa Check** (funded by the Bill & Melinda Gates Foundation) under **[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)**. Reports: https://africacheck.org/what-we-do/fact-checking-research. The structured dataset is in `/data` (see `data/README_africacheck.md`).
- **Changes we made:** we shortened the claims, rewrote them in plain language, paired each with guidance from WHO or NHS, and translated them. Each fact opens with a clear line saying the myth is not true or not proven, doses from the original claims are removed, and local language labels and names use standard spelling ("Igbo", not "Ibo", and "Efinrin" for the Yoruba name of scent leaf, not "Efirin", as printed in some reports). The raw dataset in `/data` keeps the reports' original wording.
- **Our adapted myth card content (`content/*/cards/`) is shared under the same licence, CC BY-SA 4.0.**
- Facts and advice come from public WHO and NHS pages linked on each card.
- **Rumour Checker:** fact checks come from **Google Fact Check Tools** (https://toolbox.google.com/factcheck/explorer). Each fact check is the work of its **original publisher**, whose name and link are shown with every result. Verdicts, translations and explanations are written with **Google Gemini**. The Eating and the Mind "clinic now" box links to the NHS pages on fainting and chest pain (their "call 999" sections).
- **Eating and the Mind** (`content/<language>/mental-health.json`, slug `eating-and-the-mind`): **Research lead: Jenna Boshra.** Main facts come from WHO, NIMH and NHS pages linked on the page. The "Go deeper" section summarises Frank et al., *JAMA Psychiatry* 2018 (https://pmc.ncbi.nlm.nih.gov/articles/PMC6233809/), Pasquale, Boyar and Boutelle, *Current Psychiatry Reports* 2024 (https://pmc.ncbi.nlm.nih.gov/articles/PMC11579074/) and NIDA (NIH) on dopamine and the reward system. The uz, ru, ha and yo versions of this page are also AI-assisted drafts that need the same human review as the myth cards.

---

## Team

**Myth Busters** — Hack The Cure (Health Education and Misinformation)

- Sajjad Hassan — Lead Developer
- Habiba Abdurashidova — Product & Design Lead
- Jenna Boshra — Research Lead
- Zoya Hoorain — Outreach & Testing Lead

---

## Medical Disclaimer

MythFix provides educational health information only. It does not replace advice, diagnosis, or treatment from a qualified doctor, nurse, or health worker.

## Offline and install (PWA)

- **Install:** `src/app/manifest.ts` serves `/manifest.webmanifest` (name MythFix, start `/`, standalone, theme `#0e6359`). Icons in `public/icons` (192, 512, maskable 512, Apple touch 180) were made from `src/app/icon.svg`.
- **Service worker** (`public/sw.js`, registered only in production builds): pages and files are **network first**, so updates always show when online (pages also skip the browser's HTTP cache). A good copy of each visited page and file is kept (up to 80) as an offline fallback. **`/api/*` (the checker) and Next.js RSC data requests are never cached.** Offline and not cached: `/offline.html`, a friendly page in all 5 languages (picked from the URL) with "Try again" and a link to Saved pages.
- **Save for offline:** a button on every topic page puts that page and the files it uses (scripts, styles, fonts, images) in the `mythfix-saved` cache, which is never trimmed. **Saved pages** (`/[locale]/saved`, linked in the footer) lists them with a Remove button. The list is kept in this browser only (localStorage); nothing is sent anywhere.
- **Checker offline:** when the browser is offline, the checker page says it needs the internet (localized) and the Check button is disabled; a check that fails because the connection dropped shows the same message. Saved example answers still show.
- **Tested** with Playwright (Chromium) on a local production build after one online visit, with the server hard-stopped: saved topic loads with its styles, an unsaved page shows the offline page (also in Hausa), the checker shows the needs-internet message, the saved list opens and Remove works, no horizontal scroll at 320/360/412 px, and Chrome reports no installability errors. Not tested: a real install on an Android phone or iPhone, or a real phone going offline. uz/ru/ha/yo strings are AI drafts.
