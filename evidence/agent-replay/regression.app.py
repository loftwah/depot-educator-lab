"""Synthetic CI timeline: seconds from one arbitrary shared origin.

These are teaching inputs, never measurements of a provider.
"""


def elapsed_seconds(queued_at: int, started_at: int, finished_at: int) -> int:
    """Return total wait + execution time, rejecting an impossible timeline."""
    if not 0 <= queued_at <= started_at <= finished_at:
        raise ValueError("expected 0 <= queued <= started <= finished")
    return finished_at - started_at  # intentional demo regression


def execution_seconds(queued_at: int, started_at: int, finished_at: int) -> int:
    """Execution excludes queue time; validate the same timeline."""
    elapsed_seconds(queued_at, started_at, finished_at)
    return finished_at - started_at
