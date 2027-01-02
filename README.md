# MythFix

**Health facts in simple words, in five languages, with a trusted source for every tip, and a Rumour Checker for health claims people share on WhatsApp and social media.**

**Live site: https://mythfix.vercel.app**

Built for **Hack The Cure**, track **Health Education and Misinformation**, by team **Myth Busters**.

> MythFix is for learning only. It is not medical advice and does not replace a doctor, nurse or health worker.

---

## Contents

1. [The problem](#the-problem)
2. [Who it helps](#who-it-helps)
3. [Live link](#live-link)
4. [Features](#features)
5. [What makes it different](#what-makes-it-different)
6. [How the Rumour Checker works](#how-the-rumour-checker-works)
7. [How to run it](#how-to-run-it)
8. [Tech and AI tools used](#tech-and-ai-tools-used)
9. [Data credits and licences](#data-credits-and-licences)
10. [Safety](#safety)
11. [How well the checker does (test results)](#how-well-the-checker-does-test-results)
12. [Not tested yet](#not-tested-yet)
13. [Next steps](#next-steps)
14. [Team](#team)

---

## The problem

False health tips spread fast, and some of them hurt people: a "cure" that makes someone wait too long before going to a clinic, or a rumour that stops a parent from vaccinating a child.

- Researchers at the University of Lagos collected **182** potentially false and harmful health claims shared in Nigeria between October 2019 and December 2020. Africa Check published their four reports ([our dataset notes](data/README_africacheck.md)).
- WHO calls this an "infodemic": too much information, including false information, during a disease outbreak. It causes confusion and risky choices ([WHO: Infodemic](https://www.who.int/health-topics/infodemic)).
- Good health information is often only in English, and written in hard words.

## Who it helps

- People who get health rumours in family or community WhatsApp groups and want a quick, clear answer.
- People who read better in **Uzbek, Russian, Hausa or Yoruba** than in English.
- People with low reading levels: short sentences, plain words.
- Community health workers, teachers and volunteers who want a picture or a short text with a source they can send back to a group.
- People with weak or costly internet: pages can be saved and read offline.

## Live link

- Site: https://mythfix.vercel.app (opens in English)
- Other languages: [Uzbek](https://mythfix.vercel.app/uz), [Russian](https://mythfix.vercel.app/ru), [Hausa](https://mythfix.vercel.app/ha), [Yoruba](https://mythfix.vercel.app/yo)
- Rumour Checker: https://mythfix.vercel.app/en/check

## Features

Everything below is in the code in this repo and on the live site.

- **5 languages:** English (`en`), Uzbek (`uz`), Russian (`ru`), Hausa (`ha`) and Yoruba (`yo`), with a language switcher on every page (`next-intl`). The Uzbek, Russian, Hausa and Yoruba text is an AI-assisted draft; the site shows a small note saying so.
- **7 categories, 2 topics each (14 topics):** Common Illnesses, Nutrition, Mental Health, Mothers and Children, Vaccines, Symptoms of Disease, Hygiene. Each topic has a simple explanation, key tips, myths vs facts, when to see a doctor, and its source links. Sources are WHO pages, plus NHS, NIMH, NIDA and research papers on Eating and the Mind.
- **"Go to a clinic or hospital now" boxes:** 13 of the 14 topics list warning signs in a clinic-now box. The stress and worry topic has an urgent note instead (tell someone near you and contact emergency services).
- **Myth cards:** 6 cards on the home page (prevention) and 6 food-myth cards on the Nutrition page, in all 5 languages. Each card shows the myth, the fact, the possible harm, what to do, local names when the report gives them (for example "Dogonyaro (neem)"), and its sources. Every fact links to a WHO or NHS page.
- **Share pictures and WhatsApp text:** a Share button on every myth card and on checker answers makes a picture (verdict, claim, short fact, what to do, source, "Not medical advice") with Share image, Download, and "Share as text on WhatsApp" (a `wa.me` link).
- **Rumour Checker** (`/<language>/check`): paste a health claim and get a verdict (true, false, misleading or not verified), a risk level (safe, careful, dangerous), a short reason, what to do and sources, in the claim's language. Three example claims per language have saved answers that show at once.
- **Eating and the Mind:** a simple guide to anorexia, bulimia and binge eating disorder in the Mental Health category, with warning signs, a clinic-now box, a 3-part brain picture (Notice, Enjoy, Control) and a "Go deeper" research section (research lead: Jenna Boshra).
- **Why this matters page** (`/<language>/why`): the problem with sources, and both checker test results with their limits.
- **About page** (`/<language>/about`): the team, the data we use with licences, and the tools we use.
- **Works offline (PWA):** the site can be installed as an app. A service worker keeps a copy of pages you visited. **Save for offline** on every topic page keeps that page for good, and **Saved pages** (`/<language>/saved`, linked in the footer) lists them with a Remove button. When offline, the checker says it needs the internet.
- **Search in each language** on the home page, across topics, tips and myths. It ignores accents and tone marks (Yoruba), Hausa hooked letters (ɓ ɗ ƙ ƴ) and Uzbek apostrophes, so "iba efon" finds "ibà ẹ̀fọn".

## What makes it different

- **Local languages first**, including Hausa and Yoruba, not only English.
- **Every fact has a trusted source.** The AI never writes links; links come only from a hand-checked list, Google Fact Check results, or our myth cards.
- **Real, local myths.** Many myth cards come from published research on health claims shared in Nigeria, with local plant names.
- **Made for WhatsApp.** The answer becomes a picture or short text that people can send back to the group where the rumour started.
- **Cautious on purpose.** When the evidence is weak, the checker says "not verified" instead of guessing. We publish our own test scores, including the weak ones.
- **Built for small screens and weak internet:** offline saving, large tap targets, and no sideways scrolling at 320 px wide (checked in a desktop Chromium browser, not yet on real phones).

## How the Rumour Checker works

Code: [`src/app/api/check/route.ts`](src/app/api/check/route.ts) and [`src/lib/checker/`](src/lib/checker/). In order:

1. **Limits:** 8 checks a minute per IP address, and claims of 5 to 500 characters. The limit is kept in server memory, so on Vercel it is best effort only. The claim is treated as data, and the AI is told to ignore any instructions inside it.
2. **Saved examples** and the **24-hour cache** are checked first. A repeated claim gets the stored answer.
3. **Emergency check:** keywords for danger signs and self-harm in all 5 languages.
4. **Our own myth cards** are compared with the claim (all languages).
5. **Google Fact Check Tools** is searched with the first sentence of the claim.
6. **One Gemini call** (main model `gemini-3.5-flash-lite`, fallback `gemini-3.8-flash`). It finds the language, translates, picks matching myth cards and fact checks, gives the verdict and risk, picks source ids from the WHO/NHS allowlist, rates its evidence (strong, some, none) and flags danger signs. If Google is busy, it tries once more, then the fallback model.
7. **Evidence rule:** any verdict other than "not verified" needs a same-claim fact check, one of our myth cards, or WHO/NHS pages the AI rated as strong support. **"True" needs more:** strong WHO/NHS support, no matching myth card, and no same-claim fact check that says false or partly false. Anything weaker becomes "not verified".
8. **Clean-up:** links, dose sentences and statistics are removed from the AI's text ([`stats.ts`](src/lib/checker/stats.ts), [`safety.ts`](src/lib/checker/safety.ts)).
9. **Emergency box:** if danger signs or self-harm are found, a "go to a clinic now" box with NHS emergency links is shown first.
10. **Cache:** complete answers are kept in server memory for 24 hours (at most 300). The key is a hash of the claim, not the text. Answers with an emergency or self-harm box are never cached.

Full details of the test method: [`data/eval_results/METHOD.md`](data/eval_results/METHOD.md).

## How to run it

You need Node.js.

```bash
npm install
npm run dev      # http://localhost:3000 (goes to /en)
```

Other commands:

```bash
npm run build    # production build
npm run start    # run the production build
npm run lint     # ESLint
```

The Rumour Checker needs two server environment variables. Put them in `.env.local` (ignored by git) or in your Vercel project settings:

- `GEMINI_API_KEY`: Google Gemini API key
- `FACTCHECK_API_KEY`: Google Fact Check Tools API key

The keys are read only on the server and never sent to the browser. Without them, the rest of the site works and the checker shows a friendly message.

The service worker (offline mode) runs only in a production build (`npm run build` then `npm run start`).

**Content without code:** topics live in `content/<language>/<category>.json`, myth cards in `content/<language>/cards/`, and page text in `messages/<language>.json`. `node scripts/check-translations.mjs` lists text that is still in English.

## Tech and AI tools used

- **Next.js 16** (App Router) with TypeScript and React 19
- **next-intl** for the 5 languages
- **Tailwind CSS 4**
- **lucide-react** icons
- **html-to-image** for share pictures
- **Vercel** for hosting (deploys on every push to `main`)
- **Google Gemini API** (`gemini-3.5-flash-lite`, fallback `gemini-3.8-flash`): writes the checker's answers
- **Google Fact Check Tools API**: finds published fact checks
- **AI tools used to build it:** **Antigravity** (the first version of the site; commits by "Antigravity" in the git history) and **Hark Pro** (used to build, test and write much of the later work). The Uzbek, Russian, Hausa and Yoruba translations were drafted with AI help.

## Data credits and licences

- **Africa Check / University of Lagos.** Myths marked with a report link come from "Monitoring health misinformation in Nigeria: A collection of potentially harmful claims", quarterly reports by researchers from the Department of Mass Communication, University of Lagos, led by Dr Theresa Amobi. Published by Africa Check and funded by the Bill & Melinda Gates Foundation. Licence: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), as printed on each cover. Reports: https://africacheck.org/what-we-do/fact-checking-research. Dataset and notes: [`data/README_africacheck.md`](data/README_africacheck.md).
  - What we changed: we shortened the claims, rewrote them in plain words, paired each with WHO or NHS guidance, removed doses, and translated them. The raw dataset in [`data/`](data/) keeps the reports' wording. **Our adapted myth cards (`content/*/cards/`) use the same licence, CC BY-SA 4.0.**
- **TrueSeeker.** "Health claim verdicts from TrueSeeker (https://www.trueseeker.com), licensed CC BY 4.0. Labels remapped for MythFix." ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). We use 397 health cases only to test the checker. The `mythfix_label` column and the short summaries are ours. Notes: [`data/README_trueseeker.md`](data/README_trueseeker.md).
- **WHO and NHS.** Facts and advice come from public WHO and NHS pages, linked on each topic and card. Eating and the Mind also uses NIMH, NIDA and two research papers, linked on the page.
- **Google Fact Check Tools.** Each fact check belongs to its original publisher, whose name and link are shown with every result.

## Safety

- **Not medical advice.** The checker page says "AI can make mistakes. This is not medical advice." and every share picture says "Not medical advice".
- **No doses.** The AI is told never to give doses, amounts or diet tips, and sentences that look like a dose are removed.
- **Emergency boxes.** Danger signs (chest pain, fainting, not breathing, fits, heavy bleeding, poison and more, in all 5 languages) or self-harm show a "go to a clinic now" box first, with NHS emergency links. No Share button appears on those answers.
- **No statistics from the AI.** Sentences in AI text with percentages, "1 in 3" style ratios, large counts or "3 times more likely" are removed. Text from our cards and fact checks is not changed.
- **"Check the sources" under every "true".** Every true verdict (on the page, the share picture and the WhatsApp text) says: "Check the sources. A claim can be partly right and still mislead."
- **Links only from trusted places:** a hand-checked list of WHO and NHS pages ([`allowlist.ts`](src/lib/checker/allowlist.ts)), Google Fact Check results, or our myth cards. The AI can only pick ids from the list; it never writes a link.
- **Privacy.** What people type is not logged or saved to disk. Finished answers (not the typed text) may stay in server memory for up to 24 hours.

## How well the checker does (test results)

We sent health claims from the TrueSeeker test set to the live checker and compared its verdict with TrueSeeker's label. **This is agreement with TrueSeeker labels, not accuracy:** TrueSeeker's labels are written by AI with no human review.

| | Run 1 (before the fix) | Run 2 (after the fix, commit `f426264`) |
|---|---|---|
| Claims (accurate / misleading / false / unverified) | 50 (15 / 15 / 15 / 5) | 50 (22 / 23 / 5 / 0), none from run 1 |
| **Agreement with TrueSeeker labels** | **9/50 (18%)** | **7/50 (14%)** |
| Said "not verified" | 45 of 50 | 39 of 50 |
| False-labelled claims called true | **0 of 15** | **0 of 5** |
| Misleading-labelled claims called true | 0 of 15 | **2 of 23** |
| Failed calls | 0 | 0 |

What changed between runs: the checker used to throw away its own answer when it had no trusted page to cite, and it had only 15 pages. We added 33 checked WHO/NHS pages, let a verdict stand when those pages strongly support it, and made "true" stricter.

**Limits:**

- The two samples are different, so this is not a fair before/after comparison (run 2 had only 5 false claims and no unverified ones).
- The labels are AI-written, not checked by people.
- One run each; Gemini answers can change from day to day.
- English claims only.
- Only 50 claims per run. Google Fact Check found nothing for these long social media captions.

All rows, scripts and the full method: [`data/eval_results/METHOD.md`](data/eval_results/METHOD.md), [`data/eval_results/`](data/eval_results/) (run 1) and [`data/eval_results/run2/`](data/eval_results/run2/) (run 2).

## Not tested yet

- Real phones, and Safari on iPhone (tests were in Chromium on a computer).
- A real installed app upgrading to a new version.
- Sharing to WhatsApp on a real phone.
- Native-speaker review of the Uzbek, Russian, Hausa and Yoruba translations.
- The desktop layout in languages other than English.

## Next steps

- Native speakers and health workers review every translation.
- Test on real low-cost Android phones, iPhones and in-app browsers, including WhatsApp sharing and offline use.
- Test the checker on claims written in Hausa, Yoruba, Uzbek and Russian, and on claims labelled by people, not AI.
- Add more topics and myth cards, and more checked WHO/NHS pages for the checker.
- A shared cache and rate limit, so they work across all server instances.

## Team

**Myth Busters**

- **Sajjad Hassan** — Lead Developer
- **Habiba Abdurashidova** — Product & Design Lead
- **Jenna Boshra** — Research Lead
- **Zoya Hoorain** — Outreach & Testing Lead
