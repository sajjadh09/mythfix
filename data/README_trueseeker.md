# TrueSeeker health claims — MythFix test set

**Pulled:** 2026-12-30 (America/Chicago) · **Rows:** 397 of 397 health cases listed at https://www.trueseeker.com/type/health (0 failed)
**Case dates covered:** 2026-06-29 to 2026-12-29 (UTC date the case was added)

## Licence and attribution
TrueSeeker's case records are openly licensed **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/).
Exact wording found:
- Data & API page, https://www.trueseeker.com/data — "Bulk dataset … Licensed CC BY 4.0: use it anywhere, credit TrueSeeker." and "Terms, briefly: Free to use, including commercially, with attribution to TrueSeeker."
- Site footer (every page) — "The record is open data, licensed CC BY 4.0."
- Each case page, "Case details" — "Licence: CC BY 4.0", and citation line e.g. "TrueSeeker case TS-00A61CAE, version 1. https://www.trueseeker.com/case/00a61caeaeab. Licensed CC BY 4.0."
- Terms of service (https://www.trueseeker.com/terms) cover use of the Instagram fact-check bot; they don't restrict reuse of the data and say verdicts are automated (language-model output, no human review) and not medical advice.

**Attribution line to use:** "Health claim verdicts from TrueSeeker (https://www.trueseeker.com), licensed CC BY 4.0. Labels remapped for MythFix."
(CC BY 4.0 also asks you to say what you changed: here, the `mythfix_label` column and the 1–2 sentence summaries are derived.)

## Counts by verdict
| verdict | n | mythfix_label |
|---|---|---|
| Partially accurate but misleading | 152 | misleading |
| Mostly accurate | 146 | accurate |
| Source exists but framing is misleading | 39 | misleading (mapping not in brief; my call) |
| Accurate | 35 | accurate |
| False | 20 | myth |
| Unverified | 4 | unverified |
| Inconclusive | 1 | unverified (mapping not in brief; my call) |

mythfix_label totals: misleading 191 · accurate 181 · myth 20 · unverified 5.
Confidence: High 231 · Medium 160 · Low 1 · blank 5 (TrueSeeker gives no confidence for 72c3d8e30a60, 1df68d867e34, 72ea51d337c1, 3c3a80a6a025, 3c403ec36f39).

**Class balance warning:** only 20 "myth" rows (5%). Fine for testing, too few to train a myth detector on.

## Fields
id, case_number, url, claim (original quoted claim), neutral_claim (TrueSeeker's plain restatement), verdict, mythfix_label, confidence, date (UTC, YYYY-MM-DD), summary (first 2 sentences of the verdict text), sources (list of cited URLs; in CSV joined with " | "), claim_origin_url (the social post that was checked; not a citation), version, is_compound, distortions (JSON also has source_titles).
Two cases cite no sources: 7100d4f4b325, 803e96bac758. 2,647 source URLs total.

## Method
Case IDs taken from https://www.trueseeker.com/type/health (397 links). Each case read from the site's own per-case JSON, https://www.trueseeker.com/api/cases/<id> (the same data as the case page, linked from it as "Data (JSON)"); 4 at a time with retries; all current versions (none superseded). Raw files are in raw/cases/. Scripts: fetch.py, build.py.
