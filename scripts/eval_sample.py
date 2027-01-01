"""Fixed, seeded samples of TrueSeeker health claims for the MythFix checker evaluation.

  python3 scripts/eval_sample.py         -> run 1: data/eval_results/sample.json (seed 20270101, 15/15/15/5)
  python3 scripts/eval_sample.py run2    -> run 2: data/eval_results/run2/sample.json (seed 20270102),
                                            never reusing a run-1 id.

Run 2 wanted the same 15/15/15/5 mix, but after removing the 50 run-1 ids the set has only
5 false ("myth") and 0 unverified claims left (20 and 5 in total). So run 2 takes all 5
remaining false claims and fills the other 45 with 22 accurate and 23 misleading.
"""
import json, os, random, sys
RUN = sys.argv[1] if len(sys.argv) > 1 else "run1"
rows = json.load(open("data/trueseeker_health_test_set.json"))
if RUN == "run1":
    SEED, QUOTA, OUT, EXCLUDE = 20270101, {"accurate": 15, "misleading": 15, "myth": 15, "unverified": 5}, "data/eval_results/sample.json", set()
elif RUN == "run2":
    SEED, QUOTA, OUT = 20270102, {"accurate": 22, "misleading": 23, "myth": 5, "unverified": 0}, "data/eval_results/run2/sample.json"
    EXCLUDE = set(json.load(open("data/eval_results/sample.json"))["ids"])
else:
    raise SystemExit("usage: eval_sample.py [run1|run2]")
rng = random.Random(SEED)
sample = []
for label, n in QUOTA.items():
    pool = sorted((r for r in rows if r["mythfix_label"] == label and r["id"] not in EXCLUDE), key=lambda r: r["id"])
    if len(pool) < n:
        raise SystemExit(f"too few {label}: {len(pool)} < {n}")
    sample += [{"id": r["id"], "label": label, "trueseeker_verdict": r["verdict"], "claim": r["claim"]} for r in rng.sample(pool, n)]
rng.shuffle(sample)  # interleave labels so run order does not follow the label
assert not EXCLUDE & {s["id"] for s in sample}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump({"seed": SEED, "quota": QUOTA, "source": "data/trueseeker_health_test_set.json",
           "excluded_ids": sorted(EXCLUDE), "ids": [s["id"] for s in sample], "items": sample},
          open(OUT, "w"), indent=1, ensure_ascii=False)
print(RUN, SEED, len(sample), OUT)
