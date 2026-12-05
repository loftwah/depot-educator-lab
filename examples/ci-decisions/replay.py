"""Local exercises for Depot case studies. All scenario inputs are synthetic."""

import argparse
from datetime import datetime, timedelta, timezone
from itertools import product


def package_policy():
    # These timestamps describe imaginary versions. No registry or user config.
    now = datetime(2026, 12, 5, 0, 0, tzinfo=timezone.utc)
    versions = {
        "private 1.0.0": ("private", now - timedelta(hours=1)),
        "upstream 2.0.0": ("upstream", now - timedelta(days=4)),
        "upstream 2.1.0": ("upstream", now - timedelta(hours=2)),
    }
    for hours in (24, 0):
        visible = [
            name for name, (source, published) in versions.items()
            if source == "private" or now - published >= timedelta(hours=hours)
        ]
        print(f"{hours:>2}h gate: {', '.join(visible)}")


def test_shards():
    # Compare by file count and measured seconds. Depot's implementation can differ.
    weights = {"auth": 50, "billing": 38, "cache": 12, "health": 10, "queue": 8, "users": 6}
    names = list(weights)
    by_count = [names[:3], names[3:]]
    by_time = [[], []]
    for name in sorted(names, key=weights.__getitem__, reverse=True):
        lightest = min(by_time, key=lambda files: sum(weights[file] for file in files))
        lightest.append(name)

    for name, shards in (("by count", by_count), ("by time", by_time)):
        assert sorted(sum(shards, [])) == sorted(weights)
        totals = [sum(weights[file] for file in shard) for shard in shards]
        assignment = " | ".join(", ".join(shard) for shard in shards)
        print(f"{name:8} [{assignment}] -> {totals}s; last shard at {max(totals)}s")


def runner_size():
    # Illustrative US dollars per minute and a 75-second verification target.
    shapes = [(2, 150, 0.01), (4, 72, 0.02), (8, 61, 0.04), (16, 59, 0.08)]
    for cpus, seconds, price in shapes:
        cost = seconds / 60 * price
        print(f"{cpus:2} CPUs: {seconds:3}s, US${cost:.3f}; meets target: {seconds <= 75}")
    cheapest = min(
        (shape for shape in shapes if shape[1] <= 75),
        key=lambda shape: shape[1] * shape[2],
    )
    print(f"Cheapest shape under 75s: {cheapest[0]} CPUs")


def host_drain():
    hosts = {"A": [30], "B": [4, 7], "C": [3, 12]}
    for host, remaining in hosts.items():
        print(f"{host}: {len(remaining)} jobs; last estimated finish in {max(remaining)}m")
    fewest_jobs = min(hosts, key=lambda host: len(hosts[host]))
    earliest_drain = min(hosts, key=lambda host: max(hosts[host]))
    print(f"Fewest jobs: {fewest_jobs}; earliest estimated drain: {earliest_drain}")


def queue_burst():
    arrivals = 300
    duration = 90
    for slots in (15, 30, 60):
        last_start = (arrivals - 1) // slots * duration
        print(f"{slots:2} slots: last of {arrivals} jobs starts at {last_start // 60}m {last_start % 60:02}s")


def compiler_cache():
    # Keys are schematic. Real Xcode and its toolchain construct cache keys.
    cache = set()
    for mode, source in (("cold", "v1"), ("warm", "v1"), ("edited", "v2"), ("opt-out", "v2")):
        key = ("Xcode 26", "arm64", "Debug", source)
        if mode == "opt-out":
            result = "compile; bypass cache"
        elif key in cache:
            result = "reuse"
        else:
            cache.add(key)
            result = "compile; store"
        print(f"{mode:7} {source}: {result}")


def mcp_scope():
    # A paper access matrix. No credentials, network, agent calls or server.
    attached = {"connection-a", "connection-b"}
    allowed = {("connection-a", "read"), ("connection-b", "read")}
    for connection, action in product(sorted(attached | {"other"}), ("read", "write")):
        decision = "allow" if (connection, action) in allowed else "deny"
        print(f"{connection:12} {action:5} {decision}")


CASES = {
    "packages": package_policy,
    "shards": test_shards,
    "size": runner_size,
    "drain": host_drain,
    "burst": queue_burst,
    "xcode": compiler_cache,
    "mcp": mcp_scope,
}

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("case", choices=[*CASES, "all"])
    case = parser.parse_args().case
    print("Synthetic exercise. Local output.")
    for name in CASES if case == "all" else [case]:
        print(f"\n{name}")
        CASES[name]()
