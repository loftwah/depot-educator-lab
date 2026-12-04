#!/usr/bin/env python3
"""Compare matched CI attempts from a CSV without treating failures as free."""

import argparse
from collections import defaultdict
import csv
from decimal import Decimal, InvalidOperation
import json
import math
from pathlib import Path
import re

MATCHED = (
    "workload", "input_sha256", "command_sha256", "arch", "vcpu", "memory_mib",
    "region", "cache_state",
)
MEASURES = ("queue_seconds", "execution_seconds", "elapsed_seconds")


def number(value, label):
    parsed = Decimal(value)
    if not parsed.is_finite() or parsed < 0:
        raise ValueError(f"{label} must be finite and nonnegative")
    return parsed


def metrics(values):
    ordered = sorted(values)
    return {
        f"p{p}": float(ordered[math.ceil(p * len(ordered) / 100) - 1])
        for p in (50, 95)
    }


def describe(rows):
    successes = [row for row in rows if row["outcome"] == "passed"]
    complete_cost = all(row["cost_usd"] for row in rows)
    cost = None
    if successes and complete_cost:
        total = sum(number(row["cost_usd"], "cost_usd") for row in rows)
        cost = str(total / len(successes))
    return {
        "attempts": len(rows),
        "passed": len(successes),
        "failed": len(rows) - len(successes),
        "terminal_seconds": {
            key: metrics([number(row[key], key) for row in rows]) for key in MEASURES
        },
        "successful_elapsed_seconds": (
            metrics([number(row["elapsed_seconds"], "elapsed_seconds") for row in successes])
            if successes else None
        ),
        "cost_usd_per_passing_attempt": cost,
    }


def compare(rows):
    pairs = defaultdict(dict)
    ids = set()
    for row in rows:
        fields = (*MATCHED, *MEASURES, "pair", "lane", "run_id", "outcome", "evidence")
        if any(not row.get(field) for field in fields):
            raise ValueError("every row requires workload, input, timing, outcome and evidence fields")
        if row["run_id"] in ids or row["lane"] not in {"baseline", "candidate"}:
            raise ValueError("run IDs must be unique and lane must be baseline or candidate")
        ids.add(row["run_id"])
        if row["lane"] in pairs[row["pair"]]:
            raise ValueError(f"pair {row['pair']} already has a {row['lane']} attempt")
        for key in ("input_sha256", "command_sha256"):
            if not re.fullmatch(r"[a-f0-9]{64}", row[key]):
                raise ValueError(f"{key} must be a SHA-256 digest")
        if row["cache_state"] not in {"cold", "warm", "invalidated"}:
            raise ValueError("cache_state must be cold, warm or invalidated")
        if row["outcome"] not in {"passed", "failed"}:
            raise ValueError("outcome must be a terminal passed or failed attempt")
        if "cost_usd" not in row:
            raise ValueError("provide a cost_usd column; leave unknown costs blank")
        if row["cost_usd"]:
            number(row["cost_usd"], "cost_usd")
        if any(number(row[key], key) <= 0 for key in ("vcpu", "memory_mib")):
            raise ValueError("vcpu and memory_mib must be positive")
        queue, execution, elapsed = (number(row[key], key) for key in MEASURES)
        if abs(queue + execution - elapsed) > Decimal("0.01"):
            raise ValueError(f"timing boundaries disagree for {row['run_id']}")
        pairs[row["pair"]][row["lane"]] = row
    if not pairs:
        raise ValueError("provide at least one matched pair")

    groups = defaultdict(lambda: defaultdict(list))
    for pair, lanes in pairs.items():
        if len(lanes) != 2:
            raise ValueError(f"pair {pair} needs a baseline and a candidate")
        baseline, candidate = lanes["baseline"], lanes["candidate"]
        if any(baseline[key] != candidate[key] for key in MATCHED):
            raise ValueError(f"pair {pair} changes matched workload or environment fields")
        group = tuple(baseline[key] for key in MATCHED)
        for lane, row in lanes.items():
            groups[group][lane].append(row)

    return [
        {
            "conditions": dict(zip(MATCHED, key)),
            "pairs": len(lanes["baseline"]),
            "p95_low_sample": len(lanes["baseline"]) < 20,
            **{lane: describe(items) for lane, items in lanes.items()},
        }
        for key, lanes in groups.items()
    ]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv", type=Path)
    args = parser.parse_args()
    try:
        with args.csv.open(newline="", encoding="utf-8") as stream:
            result = compare(csv.DictReader(stream))
        print(json.dumps(result, indent=2))
    except (OSError, ValueError, InvalidOperation) as error:
        parser.exit(1, f"Benchmark: {error}\n")


if __name__ == "__main__":
    main()
