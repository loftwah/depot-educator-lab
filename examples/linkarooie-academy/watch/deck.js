// Facts from the two pinned synthetic packets. No credentials or service calls.
const pins = {
  refresher: "b8a0732d65cd5c2265b7a1b20a879d06bf2f6683",
  node: "e74a0aa3c34ed386dc92c2ae9801bb081f05983e",
  java: "588dbbc90bc35c14c3ae33282ecadb385c6875d9",
  javaSource: "b2d72ff92b1f3591734441bfc98e83085890bd98",
};
const hash = symbol => "sha256:" + symbol.repeat(64);
const java = {
  app: "aws-java", source: pins.javaSource, repository: "registry.example.invalid/aws-java",
  build: "Java CodeBuild", digest: hash("a"), job: "Build and Test (Gradle)"
};
const node = {
  app: "demo-node-app", source: pins.node, repository: "registry.example.invalid/demo-node-app",
  build: "ECS pipeline", digest: hash("a"), revision: "demo-v42"
};
const previous = {...node, digest: hash("b"), revision: "demo-v41"};
const failure = 20;
const probe = (workload, observedAt, via = "service", ready = true) =>
  ({...workload, status: 200, via, ready, observedAt});
const plan = {
  backend: "us-east-1", region: "ap-southeast-2", owner: "platform",
  reviewer: "PR reader", apply: "release role", serial: 8, current: 8,
  locked: false, change: "demo-v41 → demo-v42"
};
function inspect(expected, actual) {
  for (const key of ["app", "source", "repository", "build", "revision", "digest"]) {
    if (actual[key] !== expected[key]) return "hold " + key;
  }
  if (actual.status !== 200 || actual.via !== "service" || actual.ready !== true) return "hold route";
  if (!Number.isSafeInteger(actual.observedAt) || actual.observedAt <= failure)
    return "hold time";
  return expected.revision === previous.revision ? "recovered" : "ready";
}
function review(input) {
  if (input.locked !== false) return "state owner";
  if (input.serial !== input.current || input.current !== plan.current) return "new plan";
  const keys = Object.keys(plan);
  return Object.keys(input).length === keys.length && keys.every(k => plan[k] === input[k])
    ? "review only" : "hold";
}
const incidents = {
  direct: probe(node, 20, "workload", false),
  stale: probe(previous, 10),
  wrong: probe({...node, digest: previous.digest}, 30),
  rollback: probe(previous, 30),
  ready: probe(node, 30)
};
const decisions = [
  {
    label:"The green build", question:"Whose check can you use?",
    rows:[["Required job",java.job],["Java · CodeBuild","aws-java · aaaaaaaa…"],["Node · ECS pipeline","demo-node-app · aaaaaaaa…"]],
    choices:["Attach Java’s pass to Node", "Keep the releases separate"], correct:1,
    why:"The two labs reused a sample hash. The Java job checked a different revision and repository. Attaching it would clear the wrong application.",
    hints:["Read the final segment of each image path.","Match application, source, registry and build before looking at the digest."],
    owner:"Release engineer",next:"Trace demo-node-app through its ECS pipeline."
  },
  {
    label:"ECS · the incident",question:"Can customers reach the candidate?",
    incident:"direct",choices:["Hold traffic", "Accept the 200", "Change the builder"],correct:0,
    why:"The task answers on port 3000. Its service has no ready endpoint. A faster build leaves customers waiting.",
    hints:["Check where the probe landed.","A task can answer /healthz while the service has no route."],
    owner:"ECS operator",next:"Check the target group, then recover through the service."
  },
  {
    label:"ECS · recovery",question:"Which observation proves recovery?",
    rows:[["Fault","20 s"],["Service · v41 · bbbbbbbb…","10 s · ready · 200"],["Service · v41 · bbbbbbbb…","30 s · ready · 200"]],
    choices:["Use the first response","Use the later response"],correct:1,
    why:"The first probe predates the failure. The later service probe matches the last accepted revision and image after the incident.",
    hints:["Locate the fault on the timeline.","Find the observation made after 20 seconds."],
    owner:"On call",next:"Keep the last good task serving until the candidate has ready targets."
  },
  {
    label:"Terraform · two regions",question:"Who gets the locked plan?",
    state:{...plan,locked:true},choices:["Force unlock from the PR", "Apply in the backend region", "Hand it to the platform owner"],correct:2,
    why:"The state owner checks the active writer in us-east-1. The workload lives in ap-southeast-2. A reviewer has no apply grant.",
    hints:["Which team owns serial 8?","Let that team check the lock before retrying."],
    owner:"Platform",next:"Confirm the writer finished. Never force an unlock here."
  },
  {
    label:"Terraform · after unlock",question:"Which change can the reviewer hand over?",
    state:{...plan,serial:7},choices:["Request a new plan at 8", "Apply the reviewed 7"],correct:0,
    why:"The state changed since review. Re-plan against serial 8, review the new diff and leave apply with the release role.",
    hints:["Compare both serials.","An unlocked backend can still have a stale plan."],
    owner:"PR reader",next:"Send the fresh reviewed plan to the release role."
  },
  {
    label:"EKS · packet A",question:"Did Helm roll out the intended image?",
    incident:"wrong",choices:["Accept the version label", "Hold on image identity"],correct:1,
    why:"The label says demo-v42. The service exposes the previous image. Check the tag resolution and the digest pinned by Helm.",
    hints:["A healthy probe can serve the wrong image.","Compare the initial eight digest characters with the candidate."],
    owner:"EKS operator",next:"Inspect the deployment, endpoints and image ID before changing traffic."
  },
  {
    label:"EKS · packet B, same time",question:"What would you tell the next shift?",
    incident:"ready",choices:["Accept this candidate", "Wait for another build"],correct:0,
    why:"This alternate probe shows a ready endpoint. The revision and digest match the candidate. The existing build is sufficient.",
    hints:["Look for a difference from the last probe.","Compare route, readiness and digest together."],
    owner:"On call",next:"Monitor the service path and record the accepted revision."
  }
];
function receipt(history) {
  let index = 0;
  for (const [step, choice] of history) {
    const row = decisions[index];
    if (!row || step !== index || !Number.isInteger(choice) || !row.choices[choice])
      throw Error("Invalid attempt order");
    if (row.correct === choice) index++;
  }
  if (index !== decisions.length) throw Error("Complete every call before exporting");
  const results = {
    direct:inspect(node, incidents.direct),
    stale:inspect(node, incidents.stale),
    rollback:inspect(previous, incidents.rollback),
    locked:review(decisions[3].state), stalePlan:review(decisions[4].state),
    fresh:review(plan), wrong:inspect(node, incidents.wrong), ready:inspect(node, incidents.ready)
  };
  if (Object.values(results).join(",") !== "hold route,hold revision,recovered,state owner,new plan,review only,hold digest,ready")
    throw Error("Packet failed verification");
  return {format:"two-greens/1", scope:"synthetic offline exercise",pins,java,node,previous,
    incidents,plan,results,history,decisions:decisions.map(d =>
      ({case:d.label,decision:d.choices[d.correct],owner:d.owner,next:d.next}))};
}
if (typeof module !== "undefined")
  module.exports = {pins,node,previous,java,incidents,decisions,plan,inspect,review,receipt};
