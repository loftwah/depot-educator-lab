"""Calculate a decision from the synthetic Linkarooie attempt logs."""
import argparse
import csv
import hashlib
import json
from pathlib import Path
from statistics import median

COSTS = "compute_cents transfer_cents storage_cents".split()
STAGES = "queue setup checkout restore execute upload verify idle".split()
RULE = "Require ≥20% lower median feedback and ≤10% higher USD cost per verified change with unchanged checks and outputs."
CASES = ("fern", "moss", "reed", "lark", "palm")


def require(expr, reason):
    if not expr:
        raise ValueError(reason)


def lane_totals(rows):
    elapsed, seconds, cents, accepted, seen = {}, 0, 0, {}, {}
    for row in rows:
        key = row["change"]
        require(key and key not in accepted, "duplicate or post-acceptance attempt")
        identity = (row["source"], row["lock"], row["cache"])
        require(all(identity), "missing input")
        seen.setdefault(key, [])
        require(int(row["attempt"]) == len(seen[key])+1, "missing or repeated attempt")
        require(not seen[key] or seen[key][-1] == identity, "input drift on retry")
        seen[key].append(identity)
        require(row["result"] in ("pass", "failed", "cancelled"), "unknown status")
        require(row["checks"] == "count+retry", "REJECT weakened checks")
        if any(not row[col] for col in COSTS):
            raise ValueError("missing billing")
        for col in STAGES + COSTS + ["billed_seconds"]:
            require(row[col].isascii() and row[col].isdecimal(), "invalid meter data")
        seconds += int(row["billed_seconds"])
        cents += sum(int(row[c]) for c in COSTS)
        elapsed[key] = elapsed.get(key, 0) + sum(int(row[c]) for c in STAGES)
        if row["result"] == "pass":
            require(row["artifact"] == key+"-bundle", "REJECT unexpected output")
            accepted[key] = identity
    require(accepted and len(accepted) == len(elapsed), "unverified change")
    return accepted, elapsed, seconds, cents


def weigh(rows):
    require(all(row["lane"] in ("incumbent", "candidate") for row in rows), "unexpected lane")
    summaries, controls = {}, None
    for lane in ("incumbent", "candidate"):
        group = [row for row in rows if row["lane"] == lane]
        accepted, elapsed, seconds, cents = lane_totals(group)
        require(controls is None or controls == accepted, "unmatched inputs")
        controls = accepted
        require({i[2] for i in accepted.values()} == {"cold","warm","changed"}, "missing stratum")
        summaries[lane] = dict(attempts=len(group), verified=len(accepted),
                               feedback_s=elapsed, median_s=median(elapsed.values()),
                               billed_s=seconds, cents=cents, cents_each=cents/len(accepted))
    a,b = summaries.values()
    require(a["median_s"] and a["cents"], "missing baseline")
    # Equal paired denominators. Compare integer cents before display rounding.
    pilot = b["median_s"]*5 <= a["median_s"]*4 and b["cents"]*10 <= a["cents"]*11
    return dict(lanes=summaries, decision="pilot" if pilot else "keep",
                faster_pct=round((1-b["median_s"]/a["median_s"])*100,2),
                dearer_pct=round((b["cents"]/a["cents"]-1)*100,2))


def assess(case):
    path = Path(__file__).with_name(case+".csv")
    try:
        report = weigh(list(csv.DictReader(path.read_text().splitlines())))
    except (ValueError, TypeError, KeyError) as exc:
        decision = "reject" if str(exc).startswith("REJECT") else "collect"
        report = dict(decision=decision, reason=str(exc))
    return dict(synthetic=True, sha256=hashlib.sha256(path.read_bytes()).hexdigest(),
                case=case, rule=RULE, **report)


def recommendation(r):
    decision = r["decision"]
    next_step = {
        "pilot": "Ask for a capped trial. Revert on a missed target or failed acceptance.",
        "keep": "Keep the tuned workflow. Revisit if both limits hold on matched traffic.",
        "reject": "Reject the lane. Restore the contract before timing another run.",
        "collect": "Keep the incumbent until finance and platform supply a matched complete ledger.",
    }[decision]
    if "lanes" in r:
        a,b = r["lanes"].values()
        result = (f'Feedback {a["median_s"]} → {b["median_s"]} s. '
                  f'USD {a["cents_each"]/100:.2f} → {b["cents_each"]/100:.2f} per verified change. '
                  f'At that mix the candidate would cost USD {4*b["cents_each"]:.2f} monthly.')
    else:
        result = r["reason"].capitalize()+"."
    return f"""# Linkarooie · {r["case"]} · synthetic USD worksheet

{RULE}

**Manager** — {result} {next_step}

**Engineer** — Run `python3 weigh.py {r["case"]}` in examples/trial-cost.
Pair the PR, source, lock and cache state. Include the queue in elapsed time.
Billed seconds exclude it. Count every attempt and check the
bundle before crediting a change.

**Finance** — The illustrative team has USD 900 for 400 changes each month.
Check compute, transfer and storage. Contract rates, migration,
maintenance and the value of waiting are outside this exercise. Inspect the
invoice before committing a real budget.

**Release owner** — Recheck the duplicate-delivery assertion and expected
bundle. Keep the incumbent ready. No purchase or deployment is approved.

Attempt log SHA-256 `{r["sha256"]}`
"""


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("case", choices=CASES)
    parser.add_argument("--export", type=Path)
    parser.add_argument("--answer", nargs=3, metavar=("DECISION","SECONDS","CENTS"))
    args = parser.parse_args()
    print(RULE)
    result = assess(args.case)
    if args.answer:
        require(args.case == "palm", "reserve your answer for palm")
        require("lanes" in result, "assessment needs intact inputs")
        b = result["lanes"]["candidate"]
        actual = [result["decision"], str(b["median_s"]), str(int(b["cents_each"]))]
        result["score"] = sum(x==y for x,y in zip(args.answer,actual))
        result["of"] = 3
        result["answer"] = args.answer
    print(json.dumps(result, indent=2))
    print(recommendation(result))
    if args.export:
        args.export.mkdir()
        (args.export/"decision.md").write_text(recommendation(result))
        (args.export/"receipt.json").write_text(json.dumps(result, indent=2)+"\n")
