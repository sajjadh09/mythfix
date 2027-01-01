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
  - Uzbek (`uz`) — English fallback marked `TODO`
  - Russian (`ru`) — English fallback marked `TODO`
  - Hausa (`ha`) — English fallback marked `TODO`
  - Yoruba (`yo`) — English fallback marked `TODO`
- **File-based JSON content** in `/content/<language>/<category>.json` — no database required, so new topics can be added without changing application code.

- **Rumour Checker** (`/<language>/check`, big button on the home page): paste a health claim and press Check. See [Rumour Checker](#rumour-checker) below.

> **Scope note:** Offline mode is not included yet and will be added in a future milestone.

---

## Rumour Checker

Page: `/<language>/check` (all 5 languages). API: `POST /api/check` with `{ "claim": "...", "locale": "en" }`.

What the server route does, in order:

1. **Limits:** claims over 500 characters are refused, and there is a simple per-IP rate limit (8 checks a minute). The rate limit is kept in memory, so on Vercel (serverless) it is **best-effort only**: each server instance counts on its own. The claim is always treated as data: it is placed between clear markers in the prompt and the AI is told to ignore any instructions inside it.
2. **Our myth cards first:** the claim is compared with every MythFix myth card in all languages.
3. **Language and translation:** Google Gemini (`gemini-3.8-flash`, a stable Flash model with a free tier, see https://ai.google.dev/gemini-api/docs/models and https://ai.google.dev/gemini-api/docs/pricing) detects the language, translates the claim to English and picks matching cards.
4. **Fact checks:** Google Fact Check Tools `claims:search` (English, up to 5 results). Only results about the same claim are kept (Gemini judges each by number; it cannot add any).
5. **Verdict:** Gemini gives a verdict (true / false / misleading / unverified) and risk (Safe / Careful / Dangerous), written in the user's language, using only those matches and trusted health guidance. If it is unsure, or nothing backs the answer, the verdict is "unverified".

Safety rules:

- **Links:** the AI never writes links. Sources shown are only: Fact Check result links, our myth card sources, or a fixed list of WHO and NHS pages checked by hand (`src/lib/checker/allowlist.ts`). The AI can only pick ids from that list.
- **Danger signs and self-harm:** a multi-language keyword check plus an AI flag. If either fires, a "go to a clinic now" box is shown first, with NHS emergency links.
- **No doses or diet tips:** the AI is told never to give them, and any sentence that looks like a dose or amount is removed before it is shown.
- **Failures:** if Fact Check fails, the answer uses Gemini with trusted sources. If Gemini fails or a key is missing, the page shows a friendly message (and any card or safety links it can still find) instead of crashing.
- **Privacy:** nothing the user types is saved or logged.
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
  uz/   (TODO translations)
  ru/   (TODO translations)
  ha/   (TODO translations)
  yo/   (TODO translations)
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

---

## Medical Disclaimer

MythFix provides educational health information only. It does not replace advice, diagnosis, or treatment from a qualified doctor, nurse, or health worker.
