# MythFix Rumour Checker: evaluation method

**Result: the checker agreed with the TrueSeeker label on 9 of 50 claims (18%).**
This is *agreement with TrueSeeker labels*, not accuracy: TrueSeeker's verdicts are written by a language model with no human review, so they are not ground truth.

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

## Limits

- **AI-written labels.** TrueSeeker's verdicts come from a language model, not a human fact-checker. Disagreement does not mean MythFix was wrong, and agreement does not mean it was right.
- **Small sample.** 50 claims, with quotas that do not match the real mix (the full set has only 20 "false" cases). One claim moves the score by 2 points.
- **One run.** Gemini answers vary between runs; the same sample could score differently tomorrow.
- **Model availability.** Google returned 503/429 during the run; one answer came without AI.
- **Fact Check coverage.** Google Fact Check Tools found nothing for any of these claims, so most answers depended on the AI alone. The claims are long Instagram captions, often truncated to 500 characters, not short rumours like the ones MythFix is built for.
- **The checker is cautious by design:** if it is unsure, it says "unverified". That choice drives most of the disagreement.
- **Worker crash.** The worker that ran the checks crashed after all 50 were written to `progress.jsonl`. Scoring was finished afterwards from that file; **no checks were redone** and no results were dropped. Note: the `checked_at_wat` values in `progress.jsonl` are in a human format ("Sat 2027-01-02 12:03 AM WAT") while `scripts/eval_run.py` on disk writes ISO format, so the script may have been edited after the run.
- The checker was not tuned for this test.
