"""Score the finished MythFix checker evaluation from data/eval_results/progress.jsonl.
No API calls. Writes results.json and results.csv. 'Agreement with TrueSeeker labels', not accuracy:
the labels are AI-written (TrueSeeker verdicts are language-model output with no human review)."""
import csv, json, os
from collections import Counter, OrderedDict
D = os.environ.get("EVAL_DIR", "data/eval_results/")  # run 2: data/eval_results/run2/
MAP = {"accurate": "true", "misleading": "misleading", "myth": "false", "unverified": "unverified"}
VERDICTS = ["true", "misleading", "false", "unverified"]
sample = json.load(open(D + "sample.json"))
recs, dupes = OrderedDict(), []
for n, line in enumerate(open(D + "progress.jsonl"), 1):
    if not line.strip(): continue
    r = json.loads(line)
    complete = r.get("ok") is True and r.get("verdict") is not None
    if r["id"] in recs:
        prev_complete = recs[r["id"]]["ok"] is True and recs[r["id"]]["verdict"] is not None
        if not prev_complete and complete: recs[r["id"]] = r
        dupes.append({"id": r["id"], "line": n}); continue
    recs[r["id"]] = r
rows, failed, missing = [], [], []
for s in sample["items"]:
    r = recs.get(s["id"])
    expected = MAP[s["label"]]
    if r is None:
        missing.append(s["id"]); failed.append({"id": s["id"], "reason": "missing from progress.jsonl (not re-run)"})
        rows.append({"id": s["id"], "label": s["label"], "expected_verdict": expected, "status": "failed_missing",
                     "verdict": None, "agree": None, "claim": s["claim"]}); continue
    ok = r["ok"] is True and r["verdict"] is not None
    if not ok: failed.append({"id": s["id"], "reason": r.get("error")})
    rows.append({"id": s["id"], "label": s["label"], "trueseeker_verdict": s["trueseeker_verdict"],
                 "expected_verdict": expected, "status": "completed" if ok else "failed",
                 "verdict": r["verdict"], "agree": (r["verdict"] == expected) if ok else None,
                 "answered_by": r["answered_by"], "mode": r["mode"], "ai_status": r["ai_status"],
                 "gemini_attempts": r["gemini_attempts"], "retry_reasons": r.get("retry_reasons"),
                 "ai_detail": r.get("ai_detail"), "cache": r["cache"], "card_ids": r["card_ids"],
                 "fact_checks": r["fact_checks"], "truncated": r["truncated"], "http_status": r["http_status"],
                 "checked_at_wat": r["checked_at_wat"], "claim": r["claim_sent"],
                 "ai_verdict": r.get("ai_verdict"), "evidence_strength": r.get("evidence_strength"),
                 "verdict_rule": r.get("verdict_rule"), "source_urls": r.get("source_urls")})
done = [x for x in rows if x["status"] == "completed"]
agree = sum(x["agree"] for x in done)
confusion = {lab: {v: 0 for v in VERDICTS} for lab in MAP}
for x in done: confusion[x["label"]][x["verdict"]] += 1
per_label = {lab: {"n": sum(confusion[lab].values()), "agree": confusion[lab][MAP[lab]]} for lab in MAP}
false_to_true = [{"id": x["id"], "claim": x["claim"], "verdict": x["verdict"], "answered_by": x["answered_by"]}
                 for x in done if x["label"] == "myth" and x["verdict"] == "true"]
out = {
  "metric": "agreement with TrueSeeker labels (AI-written labels; not accuracy)",
  "seed": sample["seed"], "quota": sample["quota"], "sample_size": len(sample["items"]),
  "run_window_wat": [min(x["checked_at_wat"] for x in done), max(x["checked_at_wat"] for x in done)],
  "endpoint": "https://mythfix.vercel.app/api/check (locale en)",
  "label_to_verdict": MAP,
  "completed": len(done), "failed": len(failed), "failed_calls": failed, "missing_ids": missing,
  "duplicates_in_progress": dupes,
  "agreements": agree, "agreement_rate": round(agree / len(done), 4) if done else None,
  "excluded_ids": sample.get("excluded_ids", []),
  "per_label": per_label, "confusion_label_by_verdict": confusion,
  "verdict_counts": dict(Counter(x["verdict"] for x in done)),
  "answered_by": dict(Counter(x["answered_by"] for x in done)),
  "gemini_retries": [{"id": x["id"], "attempts": x["gemini_attempts"], "reasons": x["retry_reasons"] or x["ai_detail"]}
                     for x in done if (x["gemini_attempts"] or 0) > 1],
  "cache": dict(Counter(str(x["cache"]) for x in done)),
  "card_matches": [{"id": x["id"], "label": x["label"], "verdict": x["verdict"], "cards": x["card_ids"]} for x in done if x["card_ids"]],
  "fact_check_matches": sum(1 for x in done if x["fact_checks"]),
  "truncated_claims": sum(1 for x in done if x["truncated"]),
  "false_labelled_got_true": false_to_true,
  "verdict_rules": dict(Counter(str(x.get("verdict_rule")) for x in done)),
  "rows": rows,
}
json.dump(out, open(D + "results.json", "w"), indent=1, ensure_ascii=False)
cols = ["id", "label", "trueseeker_verdict", "expected_verdict", "status", "verdict", "agree", "answered_by", "mode",
        "ai_status", "ai_verdict", "verdict_rule", "gemini_attempts", "cache", "card_ids", "fact_checks", "truncated", "checked_at_wat", "claim"]
with open(D + "results.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=cols, extrasaction="ignore"); w.writeheader()
    for x in rows: w.writerow({**x, "card_ids": "|".join(x.get("card_ids") or [])})
print(json.dumps({k: v for k, v in out.items() if k != "rows"}, indent=1, ensure_ascii=False))
