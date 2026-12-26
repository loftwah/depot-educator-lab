const units = [
  {
    id: 'ci', title: 'Catch the duplicate', role: 'PR author',
    trigger: 'Fern’s profile report jumps by one after a retry. The merge check passes.',
    stakes: 'The analyst needs two distinct visits in the daily report.',
    task: 'Choose the condition that should increment the daily count.',
    input: 'Kafka → Linkarooie worker → Postgres\nfern / links     A · A · B\nmoss / links     A',
    transferStakes: 'Count the new visit for Fern and keep Moss’s visit in the report.',
    transferInput: 'Kafka → Linkarooie worker → Postgres\nfern / links     A · A · B · C\nmoss / links     A\nC is a new visit of the same type on the same profile.',
    options: [['all', 'Count every delivery'], ['type', 'Count one per tenant and event type'],
      ['global', 'Count one per event ID across all tenants'], ['logical', 'Count when a tenant/event ID first inserts']],
    hint: 'Compare the stored IDs with the daily aggregate. What value does the INSERT return when the key already exists?',
    expect: 'Fern has A and B, total 2. Moss has A, total 1. After C, Fern has 3.',
    wrong: 'Counting deliveries gives Fern 3. Deduplicating by type drops B.',
    recover: 'Put the aggregate update behind the successful insert and rerun the same assertion.',
    next: 'Send the browser receipt to your reviewer. Keep the worker transcript and source revision separate.',
    practitioner: 'Run the worker integration test and compare the stored event IDs with the daily total.',
    reviewer: 'Hold this PR until the daily count, distinct-event check and tenant boundary pass on this exact patch.',
    prompt: 'Ask me to predict the two daily counts. Give one hint about the insert result, then wait. I will compare the stored IDs and counts with the same check before and after my edit.',
  },
  {
    id: 'provider', title: 'Keep or trial the runner', role: 'Engineering manager and CI owner',
    trigger: 'The team wants faster checks on the same release. The required check and artefact must stay equivalent.',
    stakes: 'A faster job can cost more per verified change or leave the queue untouched.',
    task: 'Choose a decision. The exercise needs ≥20% lower median feedback time and ≤10% higher cost per verified change.',
    input: 'Synthetic USD ledger · cold, warm and dependency-change pairs\nTime includes failed and cancelled attempts. One successful change is counted once.',
    transferInput: 'Use paired changes 4–6. The same acceptance rules hold for this second batch.',
    options: [['keep', 'Keep the incumbent'], ['pilot', 'Propose a bounded pilot'], ['replace', 'Replace the pipeline now']],
    hint: 'Sum all spend, including retries. Divide by verified changes. Separately compare median time to feedback.',
    expect: 'First batch supports a bounded pilot. The second batch supports keeping the incumbent.',
    wrong: 'Use the fastest successful attempt and ignore the earlier bill.',
    recover: 'Reconcile the paired receipt and keep missing billing as unknown.',
    next: 'Hand FinOps the matched inputs, acceptance scope, timing and cost decision.',
    practitioner: 'Use the same revision, check, architecture, cache strata and output when comparing lanes.',
    reviewer: 'Keep GitHub Actions or a local check unless a matched trial justifies changing a named execution layer.',
    prompt: 'Ask for my prediction first. Compare median time to feedback and USD per verified change for each lane. Add queue and run times across retries. Include every bill, even a cancellation. Ask what would reverse my decision.',
  },
  {
    id: 'dispatch', title: 'Find the failed boundary', role: 'Release on-call',
    trigger: 'The build is green. The deployment never started. The runner pool says it is healthy.',
    stakes: 'Changing capacity cannot repair an event that never became a job.',
    task: 'Read the recorded evidence and choose the first failed boundary.',
    input: 'GitHub event: accepted\nWorkflow run #8842: created\nJobs for #8842: none\nRunner group: online · 2 idle\nDeployment: never requested',
    transferInput: 'Workflow run #8843 has job #2210. It has waited 18 minutes because the group has 0 available runners. Deployment: queued.',
    options: [['dispatch', 'Job was not dispatched to a runner'], ['capacity', 'Runner capacity was exhausted'], ['event', 'The event was not accepted by GitHub'], ['deploy', 'The deployment failed after the job']],
    hint: 'Name the last positive record. Then name the first record that should exist and does not. A missing runner log alone is not evidence.',
    expect: '#8842 stops before dispatch: the event and workflow run exist, but no job was created. #8843 waits for capacity.',
    wrong: 'Replacing the runner cannot fix #8842. An absent runner log alone cannot distinguish dispatch from capacity.',
    recover: 'Write the boundary chain: event accepted → workflow run created → job dispatched → runner available → deployment requested. Mark the first missing record.',
    next: 'Hand over the last positive record, the first missing record, the exact case ID and the action that would be safe.',
    practitioner: 'Inspect the workflow-run and job records together. A runner group’s healthy status is not evidence that a specific job reached it.',
    reviewer: 'Reject a runner swap until the failed boundary is named. Use a second fixture where dispatch succeeds and capacity fails.',
    prompt: 'Ask which record proves how far this run got. Wait for my answer, then show the first missing step and ask whether a different runner would help.',
  },
  {
    id: 'controls', title: 'Read the change approval', role: 'Release reviewer',
    trigger: 'The build passes. The change ticket says approved. Promotion is waiting on your call.',
    stakes: 'Approving the wrong image bypasses the release authority for this candidate.',
    task: 'Choose whether to promote or hold the candidate.',
    input: 'Candidate: release-42 / sha256:aaaa…\nRequired build and quality: pass\nDependency exception: current, scoped to aaaa…\nCloud exposure: advisory\nApproval: staging / sha256:bbbb…',
    transferInput: 'The reviewer now approves the staging change for aaaa…. The build, scoped exception and workload identity are current.',
    options: [['release', 'Promote the candidate'], ['hold', 'Hold for matching authorisation']],
    hint: 'Find the digest on the candidate and the digest on the change record.',
    expect: 'Hold the mismatched packet. Accept a correctly scoped and independently approved packet.',
    wrong: 'Promote because the tests and ticket are green.',
    recover: 'Ask the change owner for an active record bound to the candidate digest and staging.',
    next: 'Hand operations the decision, changed evidence and last accepted digest.',
    practitioner: 'Check revision, digest, scan scope, Vault workload identity expiry and the approval window.',
    reviewer: 'A quality or scan result stays a fact. The release decision also requires independent approval for this digest.',
    prompt: 'Ask me whether the approval covers this candidate. Wait for my decision, then compare the identities, digests, environment and review window. Name the evidence that would change the decision.',
  },
  {
    id: 'bi', title: 'Reconcile the report', role: 'BI analyst',
    trigger: 'The published report says three visits. A visitor retried one event.',
    stakes: 'Fern uses the daily number to plan campaigns. Tenant rows also have a visibility boundary.',
    task: 'Decide which layer to correct first.',
    input: 'Worker rows for Fern: A, B\nWorker rows for Moss: A\nFern report, release-42: 3',
    transferInput: 'C is now in Fern’s report and total 3 is correct. A Fern viewer can also see the Moss row.',
    options: [['grain', 'Reconcile the metric grain'], ['access', 'Hold for tenant visibility'], ['ship', 'Publish the report unchanged']],
    hint: 'Test totals and visible rows separately, as the actual viewer role.',
    expect: 'Reconcile to tenant and event ID. In the transfer, hold the cross-tenant report even with the right total.',
    wrong: 'Use delivery count or assume a correct total proves access isolation.',
    recover: 'Refresh the accepted model and confirm its visible rows under a Fern viewer and a Moss viewer.',
    next: 'Hand the report owner the counts, refresh revision and viewer-role decision.',
    practitioner: 'Compare SELECT COUNT(DISTINCT event_id) grouped by tenant with the report revision and viewer rows.',
    reviewer: 'Hold on a stale refresh or an unexpected tenant row. Ask the model owner to rerun the viewer check.',
    prompt: 'Using only the supplied event rows and report record, reconcile counts by tenant and event ID. Check refresh revision and viewer rows separately. Return the smallest evidence table. Give the report owner a two-sentence release/hold decision with the evidence needed to reverse it.',
  },
  {
    id: 'rollout', title: 'Find what is serving', role: 'On-call platform engineer',
    trigger: 'The intended candidate responds to a direct request. Readiness has not passed.',
    stakes: 'A direct health probe can give a false green while real traffic still hits the prior release.',
    task: 'Decide whether to accept the rollout.',
    input: 'Transfer workload from AWS source labs\nCandidate evidence: accepted revision and digest\nProbe: HTTP 200 directly to pod · ready=false',
    transferInput: 'The ready workload responds through the service and returns the accepted revision and digest.',
    options: [['promote', 'Accept the rollout'], ['hold', 'Hold and verify the last good release']],
    hint: 'Who answered the probe? Check the service endpoint and deployed image identity.',
    expect: 'Hold the unready candidate and prove the last-good service. Accept the matching ready service.',
    wrong: 'Promote from a direct 200 or a green record left by yesterday’s revision.',
    recover: 'Use the existing ECS or EKS owner to recover the last accepted revision and probe through the service.',
    next: 'Leave a shift handover with observed digest, service result, owner and next validation.',
    practitioner: 'Trace CodePipeline/ECS and CodeBuild/Helm separately. Check readiness at the service boundary.',
    reviewer: 'Hold until traffic is serving the right candidate or operations has proved the rollback target.',
    prompt: 'Ask which workload answered the probe. Wait for my reply, then compare its readiness, route and release with the candidate. Flag any missing evidence before suggesting the next check.',
  },
  {
    id: 'hosting', title: 'Check the preview handoff', role: 'Web release owner',
    trigger: 'A signed-out visitor reports a shared profile points to the wrong path.',
    stakes: 'A correct source check can coexist with an old preview, or an apply plan for the wrong environment.',
    task: 'Find what must be repaired before promotion.',
    input: 'Checked profile-42 link: /work\nSigned-out preview: /old\nArtefact contract: Cloudflare Worker bundle',
    transferInput: 'Preview now serves /work. The reviewed plan was built for production, while the exercise targets preview.',
    options: [['preview', 'Refresh the preview from the checked revision'], ['replan', 'Re-plan for the intended environment'], ['ship', 'Promote using the existing green check']],
    hint: 'Compare the href, source revision, artefact type and environment on both sides.',
    expect: 'Repair the preview handoff, then stop a plan aimed at the wrong environment.',
    wrong: 'Treat the source check as proof of what the visitor opened.',
    recover: 'Build the correct artefact for one runtime and use one promotion owner.',
    next: 'Hand over a signed-out link probe, revision, artefact type and recovery owner.',
    practitioner: 'Use a Worker bundle, Vercel Build Output or OCI image only with its intended runtime.',
    reviewer: 'Keep the current host unless a matched preview and recovery run support moving this workload.',
    prompt: 'Ask me to compare the visitor link, revision, runtime and plan with the target. Wait for my answer, then identify the first mismatch and one manual check.',
  },
];
if (typeof module !== 'undefined') {
  module.exports = units;
  module.exports.exerciseSheet = exerciseSheet;
}

// The case sheet and the tutor use one snapshot. Only the selected ledger
// entries travel with it. BI supplies its own viewer-scoped report.
function exerciseSheet(unit, transfer, checks, report) {
  const rows = unit.id === 'provider' ? checks.providerRows
    .filter(([change]) => transfer ? +change > 3 : +change <= 3)
    .map(row => [...row.slice(0, 6), (row[6] / 100).toFixed(2)]) : [];
  let input = report || (transfer ? unit.transferInput : unit.input);
  const { candidate, build, sonar, snyk, wiz, identity, change, lastGood } = checks.packet;
  if (unit.id === 'controls') {
    input = [
      'Review date: 2026-12-06',
      `Candidate: ${candidate.revision} · ${candidate.environment} · ${candidate.platform} · requested by ${candidate.requester}`,
      candidate.digest,
      `Build: ${build.suite} · ${build.revision} · passed=${build.passed} · ${build.digest}`,
      `Quality: ${sonar.revision} · ${sonar.status}`,
      `Dependency: ${snyk.status} · ${snyk.owner} · expires ${snyk.expires} · ${snyk.digest}`,
      `Exposure: ${wiz.environment} · ${wiz.status}`,
      `Identity: ${identity.role} · ${identity.environment} · expires ${identity.expires}`,
      `Approval: ${change.environment} · ${change.approver} (${change.role}) · approved=${change.approved}`,
      `Starts ${change.starts} · expires ${change.expires}`,
      transfer ? change.digest : lastGood.digest,
      `Last good: ${lastGood.revision} · ${lastGood.digest}`,
    ].join('\n');
  } else if (unit.id === 'rollout') {
    input = [
      `Accepted: ${build.revision} · ${build.digest}`,
      `Probe: HTTP 200 via ${transfer ? 'service' : 'pod'} · ready=${transfer}`,
      `Served: ${build.revision} · ${build.digest}`,
    ].join('\n');
  } else if (unit.id === 'hosting') {
    input = [
      'Checked: profile-42 · /work · preview · Worker bundle (isolate)',
      `Signed-out preview: profile-42 · ${transfer ? '/work' : '/old'} · Worker bundle (isolate)`,
      `Plan: ${transfer ? 'production' : 'preview'} · promoter: current-host`,
    ].join('\n');
  }
  const prompt = [
    `Linkarooie practice · ${unit.role}`,
    'Tutor me using only these fictional records. Keep this read-only. Do not request credentials, run jobs, change files, provision resources, deploy or publish.',
    unit.task,
    unit.prompt,
    input,
  ];
  if (rows.length) prompt.push(['Change | Cache | Lane | Queue s | Run s | Outcome | USD',
    ...rows.map(row => row.join(' | '))].join('\n'));
  if (unit.id === 'ci') prompt.push('Worker source for my manual check: spring-boot-microservices-lab · 3689a22b7286aaf15da35b099df9bcd6f7088122 · services/linkarooie-analytics-worker\n./gradlew test --rerun-tasks --console=plain');
  prompt.push('I will choose an answer and run the check in the exercise.');
  return { input, rows, prompt: prompt.join('\n\n') };
}
