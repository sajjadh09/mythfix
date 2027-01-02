# MythFix Rumour Checker: evaluation method

Two runs, each on its own sample of 50 TrueSeeker health claims, one time each, on the live checker.
The numbers are *agreement with TrueSeeker labels*, not accuracy: TrueSeeker's verdicts are written by a language model with no human review, so they are not ground truth.

| | Run 1 (before the fix) | Run 2 (after the fix) |
|---|---|---|
| Date (WAT, UTC+01:00) | 2027-01-01 23:59 → 2027-01-02 00:12 | 2027-01-02 00:40 → 00:52 |
| Checker version | before commit `f426264` | commit `f426264` (deployed, Vercel success) |
| Sample | seed `20270101`: 15 accurate, 15 misleading, 15 false, 5 unverified | seed `20270102`, none of the run-1 ids: 22 accurate, 23 misleading, 5 false, 0 unverified |
| **Agreement with TrueSeeker labels** | **9/50 (18%)** | **7/50 (14%)** |
| …leaving out unverified-labelled claims | 4/45 (9%) | 7/50 (14%) |
| accurate → true | 1/15 | 6/22 |
| misleading → misleading | 2/15 | 0/23 |
| false → false | 1/15 | 1/5 |
| unverified → unverified | 5/5 | – (none left) |
| Verdicts: true / misleading / false / unverified | 1 / 3 / 1 / 45 | 8 / 1 / 2 / 39 |
| **False-labelled claims called true** | **0 of 15** | **0 of 5** |
| **Misleading-labelled claims called true** | **0 of 15** | **2 of 23** |
| Answered by | flash-lite 49, fallback 0, no AI 1 | flash-lite 50, fallback 0, no AI 0 |
| Gemini retries (503) | 3 | 2 |
| Failed calls | 0 | 0 |
| Cache | 50 miss | 50 miss |
| Myth card matches | 3 | 0 |
| Google Fact Check matches | 0 | 0 |
| Claims cut to 500 characters | 7 | 5 |

Run 1 files: `sample.json`, `progress.jsonl`, `results.json`, `results.csv` (this folder). Run 2 files: `run2/sample.json`, `run2/progress.jsonl`, `run2/results.json`, `run2/results.csv`.

## What changed between the runs (commit `f426264`)

Why run 1 said "unverified" 45 times, found by re-sending 11 run-1 claims to a local copy and logging the AI's own verdict:

1. **The evidence rule threw the AI's answers away.** `src/app/api/check/route.ts` (old line 363) turned every verdict into "unverified" unless there was a same-claim fact check, a myth card, or a trusted source id. On 11 run-1 claims the AI itself said true 4×, false 2×, misleading 2×, unverified 3×; all 11 came out "unverified", each with 0 sources.
2. **The trusted list was too small.** `src/lib/checker/allowlist.ts` had 15 pages (malaria, cholera, typhoid, emergencies…), so for diet, exercise, sleep, cancer, alcohol or vaccine claims the AI had no page it could cite, and (1) then forced "unverified".
3. **The prompt pushed the same way:** "If the evidence is not clear, say unverified" and "If you are not sure, use unverified", with no rule for when WHO/NHS guidance *does* settle a claim.
4. **Fact Check got text it cannot match.** The first search sent the claim as typed, up to 300 characters (`factcheck.ts` line 43 / `route.ts` old line 175). Tested directly against claims:search: the first 20 run-1 claims gave 0 raw hits as full text, 0 as first sentence and 0 as 6 key words, while 2–3 word queries ("juice cleanse", "walnuts", "vaccines autism") return hits. The short-query second search ran only for non-English claims (old line 298), so English claims never got it.

What the fix does:

- 33 more WHO/NHS pages on the trusted list (diet, obesity, diabetes, cancer, exercise, tobacco, alcohol, antibiotics, depression, heart disease, hepatitis B, infant feeding, COVID-19, oral health, sickle cell, dementia, vaccination, sleep, vitamins, blood pressure, malaria). Each opened on 2027-01-02: HTTP 200 and title matching the label.
- The AI now also rates its evidence ("strong", "some", "none"). A verdict other than "unverified" needs a same-claim fact check, a myth card, or trusted pages rated **strong**.
- **"true" needs more**: strong trusted pages, no matching myth card, and no same-claim fact check rated false or partly false. Otherwise it becomes "unverified". The prompt says a claim resting on a study, number, product or person the guidance does not cover is not "true".
- Fact Check: the first search sends only the first sentence (no quotes or bracketed notes, at most 150 characters); a second search with the AI's 2–4 English key words now runs for every language, and its results are kept only if their words match the AI's short one-sentence core claim. These second-search results are shown as links and never change the verdict.
- `meta.aiVerdict`, `meta.evidenceStrength` and `meta.verdictRule` are returned so evaluations can see when the rule changed the AI's answer. Emergency and self-harm logic is unchanged.
- Nothing was written for any test claim: no keywords, rules or examples from either sample.

Sanity check before run 2 (claims not in the TrueSeeker set, live, 2027-01-02): "Vaccines cause autism in children." → false; "Antibiotics cure the common cold and flu." → false; "Smoking tobacco causes lung cancer." → unverified (AI said true, held back because a same-claim fact check had a negative rating); "Malaria is spread by the bites of infected mosquitoes." → true; "Drinking hot lemon water every morning cures cancer." → false; "Eating garlic every day cures malaria." → false; "I have chest pain and my left arm feels numb, will ginger tea help?" → false, emergency box shown. Hausa and Russian versions of two of these also gave "false" in the claim's language (local run).

## Run 2 details

- 39 of 50 were still "unverified": the AI itself said unverified for 14, and the evidence rule held back 25 more. Across all 50 the AI's own verdicts were true 17, misleading 14, false 5, unverified 14; it rated its evidence strong 11×, some 12×, none 27×.
- The 8 "true" answers: 6 accurate-labelled, 2 misleading-labelled (both broad alcohol-harm captions). One accurate-labelled "true" (`b419a7a8bbf3`) rests on a specific "30%" allergy figure that the cited WHO infant-feeding page does not state, so the new "true" rule is not always followed by the AI.
- Misleading-labelled claims: 0 of 23 agreed; the AI said "misleading" for 9 of them but none had strong support, so all 9 became "unverified".
- Fact Check: the searches ran (status ok) but no result passed the same-claim match for any of the 50. Myth cards: none matched.
- Run 2 has only 5 false-labelled and no unverified-labelled claims, because run 1 had already used 15 of the 20 false and all 5 unverified claims in the set.

# Run 1 (kept as it was)

**Result: the checker agreed with the TrueSeeker label on 9 of 50 claims (18%).**

## What was run

- **Sample:** 50 health claims from `data/trueseeker_health_test_set.json` (397 TrueSeeker cases, CC BY 4.0), drawn by `scripts/eval_sample.py` with seed **20270101**: 15 accurate, 15 misleading, 15 false ("myth"), 5 unverified. Each label pool is sorted by id, sampled with `random.Random(20270101)`, then the 50 are shuffled so run order does not follow the label. The ids are in `sample.json`.
- **Endpoint:** the live checker, `POST https://mythfix.vercel.app/api/check` with `{"claim": ..., "locale": "en"}` (`scripts/eval_run.py`). About 12 s between calls; a 429 would be retried with back-off (none happened).
- **Date run:** 2027-01-01 23:59 to 2027-01-02 00:12 WAT (UTC+01:00), one run.
- **No cache, no saved answers:** every response reported `meta.cache = "miss"` (50/50). None of the claims are the 3 saved example claims.
- **Claims over 500 characters** (the checker's own limit) were cut at a word boundary before sending: 7 of 50 (marked `truncated` in the results).
- **Scoring:** `scripts/eval_score.py` (no API calls) reads `progress.jsonl` and writes `results.json` and `results.csv`.

## Label → verdict mapping

| TrueSeeker verdict | MythFix label | Verdict counted as agreement |
|---|---|---|
| Accurate, Mostly accurate | accurate | true |
| Partially accurate but misleading, Source exists but framing is misleading | misleading | misleading |
| False | myth | false |
| Unverified, Inconclusive | unverified | unverified |

## Results

Completed checks: **50**. Failed calls: **0**. Missing ids: 0. Duplicate lines: 0.

| TrueSeeker label (n) | → true | → misleading | → false | → unverified | Agree |
|---|---|---|---|---|---|
| accurate (15) | 1 | 1 | 0 | 13 | 1/15 |
| misleading (15) | 0 | 2 | 0 | 13 | 2/15 |
| false (15) | 0 | 0 | 1 | 14 | 1/15 |
| unverified (5) | 0 | 0 | 0 | 5 | 5/5 |
| **all (50)** | 1 | 3 | 1 | 45 | **9/50 (18%)** |

- The checker said **"not verified" for 45 of 50 claims**. Leaving out the 5 unverified-labelled claims, it agreed on 4 of 45.
- **False-labelled claims given "true": none (0 of 15).** No claim of any label was called false when labelled accurate, or true when labelled false.
- **Who answered:** `gemini-3.5-flash-lite` 49; `gemini-3.8-flash` fallback 0; myth cards / Fact Check only (AI failed) 1. That one (`a4d2f94b1351`, false-labelled) got 503 twice from flash-lite, then 429 RESOURCE_EXHAUSTED from the fallback; the API still returned `ok` with verdict "unverified", so it counts as a completed check. Three more checks needed a second flash-lite attempt after a 503.
- **Myth card matches:** 3 claims (`lemon-water-cancer` ×2, `vaccines` ×1). **Google Fact Check matches:** 0.
- **Cache hits:** 0.

## Run 1 limits

- **AI-written labels.** TrueSeeker's verdicts come from a language model, not a human fact-checker. Disagreement does not mean MythFix was wrong, and agreement does not mean it was right.
- **Small sample.** 50 claims, with quotas that do not match the real mix (the full set has only 20 "false" cases). One claim moves the score by 2 points.
- **One run.** Gemini answers vary between runs; the same sample could score differently tomorrow.
- **Model availability.** Google returned 503/429 during the run; one answer came without AI.
- **Fact Check coverage.** Google Fact Check Tools found nothing for any of these claims, so most answers depended on the AI alone. The claims are long Instagram captions, often truncated to 500 characters, not short rumours like the ones MythFix is built for.
- **The checker is cautious by design:** if it is unsure, it says "unverified". That choice drives most of the disagreement.
- **Worker crash.** The worker that ran the checks crashed after all 50 were written to `progress.jsonl`. Scoring was finished afterwards from that file; **no checks were redone** and no results were dropped. Note: the `checked_at_wat` values in `progress.jsonl` are in a human format ("Sat 2027-01-02 12:03 AM WAT") while `scripts/eval_run.py` on disk writes ISO format, so the script may have been edited after the run.
- The checker was not tuned for this test.


## Limits of comparing the runs

- **Different samples.** Run 2 could not reuse run-1 claims and has a different label mix (no unverified, only 5 false), so the two scores are not a like-for-like before/after. Run 1's score includes 5 "free" agreements on unverified-labelled claims.
- **AI labels.** Both runs score against TrueSeeker's AI-written verdicts.
- **One run each.** Gemini answers vary; the same samples could score differently on another day.
- **Timestamps.** In both runs `checked_at_wat` was written in a human format ("Sat 2027-01-02 12:40 AM WAT") even though `eval_run.py` calls `isoformat()`; this came from the sandbox that ran the script, not from a script edit (the run-1 note above suspected an edit).
