"""Fixed, seeded sample of 50 TrueSeeker health claims for the MythFix checker evaluation."""
import json, random
SEED = 20270101
QUOTA = {"accurate": 15, "misleading": 15, "myth": 15, "unverified": 5}
rows = json.load(open("data/trueseeker_health_test_set.json"))
rng = random.Random(SEED)
sample = []
for label, n in QUOTA.items():
    pool = sorted((r for r in rows if r["mythfix_label"] == label), key=lambda r: r["id"])
    if len(pool) < n:
        raise SystemExit(f"too few {label}: {len(pool)} < {n}")
    sample += [{"id": r["id"], "label": label, "trueseeker_verdict": r["verdict"], "claim": r["claim"]} for r in rng.sample(pool, n)]
rng.shuffle(sample)  # interleave labels so run order does not follow the label
json.dump({"seed": SEED, "quota": QUOTA, "source": "data/trueseeker_health_test_set.json",
           "ids": [s["id"] for s in sample], "items": sample}, open("data/eval_results/sample.json", "w"), indent=1, ensure_ascii=False)
print(SEED, len(sample))
