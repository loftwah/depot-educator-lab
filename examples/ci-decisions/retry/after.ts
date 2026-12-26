import type { Observation } from "./before.ts";

type Decision = "wait" | "release" | "investigate" | "retry";

export function decide(current: string, observation: Observation): Decision {
  if (observation.phase === "pending") return "wait";
  if (observation.revision !== current) return "retry";
  switch (observation.phase) {
    case "passed": return "release";
    case "failed": return "investigate";
  }
  return observation satisfies never;
}
