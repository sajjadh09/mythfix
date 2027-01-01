"""Run the fixed sample through the LIVE MythFix checker, slowly, resumable.
Appends one JSON line per claim to data/eval_results/progress.jsonl; skips ids already there."""
import json, os, sys, time, urllib.request, urllib.error
from datetime import datetime, timezone, timedelta
ENDPOINT = os.environ.get("MYTHFIX_ENDPOINT", "https://mythfix.vercel.app/api/check")
GAP_S = 12          # >= 10 s between calls
MAX_CLAIM = 500     # the checker's own cap; longer claims are cut at a word boundary (recorded)
EVAL_DIR = os.environ.get("EVAL_DIR", "data/eval_results/")  # run 2: data/eval_results/run2/
PROGRESS = EVAL_DIR + "progress.jsonl"
BUDGET_S = float(sys.argv[1]) if len(sys.argv) > 1 else 1e9
WAT = timezone(timedelta(hours=1))
sample = json.load(open(EVAL_DIR + "sample.json"))["items"]
done = set()
if os.path.exists(PROGRESS):
    for line in open(PROGRESS):
        if line.strip():
            done.add(json.loads(line)["id"])

def cut(text):
    t = text.strip()
    if len(t) <= MAX_CLAIM: return t, False
    t = t[:MAX_CLAIM]
    return t[: t.rfind(" ")].rstrip(), True

def post(claim):
    req = urllib.request.Request(ENDPOINT, data=json.dumps({"claim": claim, "locale": "en"}).encode(),
                                 headers={"content-type": "application/json", "user-agent": "mythfix-eval/1"})
    t0 = time.time()
    try:
        with urllib.request.urlopen(req, timeout=75) as r:
            return r.status, json.loads(r.read()), time.time() - t0
    except urllib.error.HTTPError as e:
        try: body = json.loads(e.read())
        except Exception: body = {}
        return e.code, body, time.time() - t0
    except Exception as e:
        return None, {"error": f"{type(e).__name__}: {e}"}, time.time() - t0

start = time.time()
for item in sample:
    if item["id"] in done: continue
    if time.time() - start > BUDGET_S: break
    claim, truncated = cut(item["claim"])
    backoff = 30
    for attempt in range(1, 5):
        status, body, secs = post(claim)
        if status == 429 and attempt < 4:
            print("429, backing off", backoff, flush=True); time.sleep(backoff); backoff *= 2; continue
        break
    meta = body.get("meta", {}) if isinstance(body, dict) else {}
    ok = status == 200 and body.get("ok") is True
    mode = body.get("mode")
    if not ok: answered_by = "failed"
    elif mode == "limited": answered_by = "no_ai (cards/factcheck only)"
    else: answered_by = meta.get("model", "unknown")
    rec = {"id": item["id"], "label": item["label"], "trueseeker_verdict": item["trueseeker_verdict"],
           "claim_sent": claim, "truncated": truncated,
           "http_status": status, "ok": ok, "verdict": body.get("verdict") if ok else None,
           "mode": mode, "ai_status": body.get("aiStatus"), "ai_detail": body.get("aiDetail"),
           "answered_by": answered_by, "gemini_attempts": meta.get("geminiCalls"),
           "retry_reasons": meta.get("retryReasons"), "cache": meta.get("cache"),
           "card_ids": [c.get("id") for c in body.get("cards", [])] if ok else [],
           "fact_checks": len(body.get("factChecks", [])) if ok else 0,
           "fact_check_status": body.get("factCheckStatus"),
           "ai_verdict": meta.get("aiVerdict"), "evidence_strength": meta.get("evidenceStrength"),
           "verdict_rule": meta.get("verdictRule"), "source_urls": [x.get("url") for x in body.get("sources", [])] if ok else [], "risk": body.get("risk"),
           "emergency": body.get("emergency"), "error": None if ok else (body.get("error") or f"http {status}"),
           "call_attempts": attempt, "seconds": round(secs, 1),
           "checked_at_wat": datetime.now(WAT).isoformat(timespec="seconds")}
    with open(PROGRESS, "a") as f: f.write(json.dumps(rec, ensure_ascii=False) + "\n")
    print(item["id"], item["label"], "->", rec["verdict"], answered_by, rec["cache"], rec["seconds"], flush=True)
    if rec["error"] == "rate_limited" or (isinstance(rec["ai_detail"], str) and "RESOURCE_EXHAUSTED" in rec["ai_detail"]):
        print("quota/rate issue noted", flush=True)
    time.sleep(GAP_S)
print("done", len(done), "before this run", flush=True)
