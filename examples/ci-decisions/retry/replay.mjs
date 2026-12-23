// node --experimental-strip-types examples/ci-decisions/retry/replay.mjs
// First predict the decision for a green check from the previous commit.
// Then add a cancelled phase with a revision in before.ts. Which implementation
// still typechecks, and which needs an explicit decision before it can run?
import assert from "node:assert/strict";
import { decide as before } from "./before.ts";
import { decide as after } from "./after.ts";

for (const [observation, expected] of [
  [{ phase: "pending" }, "wait"],
  [{ phase: "passed", revision: "old" }, "retry"],
  [{ phase: "failed", revision: "old" }, "retry"],
  [{ phase: "failed", revision: "new" }, "investigate"],
  [{ phase: "passed", revision: "new" }, "release"],
]) {
  assert.equal(before("new", observation), expected);
  assert.equal(after("new", observation), expected);
  console.log(observation, expected);
}
