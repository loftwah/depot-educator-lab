// A successful job can be stale. Decide whether to wait, investigate or release.
export type Observation =
  | { phase: "pending" }
  | { phase: "passed"; revision: string }
  | { phase: "failed"; revision: string };

export function decide(current: string, observation: Observation): string {
  let canRelease = false;
  let mustInvestigate = false;
  let needsRetry = false;
  if (observation.phase === "passed") {
    if (observation.revision === current) {
      canRelease = true;
    } else {
      needsRetry = true;
    }
  } else if (observation.phase === "failed") {
    if (observation.revision === current) {
      mustInvestigate = true;
    } else {
      needsRetry = true;
    }
  }
  if (needsRetry) {
    return "retry";
  }
  if (mustInvestigate) {
    return "investigate";
  }
  if (canRelease) {
    return "release";
  }
  return "wait";
}
