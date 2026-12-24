// Offline exercise. No provider, state backend or Terraform call.
import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const read = file => JSON.parse(readFileSync(file));
const routes = {
  aws: ['ECR', 'ECS', 'task-execution-role', 'task-role'],
  gcp: ['Artifact Registry', 'Cloud Run', 'run-service-agent', 'service-account'],
  azure: ['ACR', 'Container Apps', 'pull-identity', 'app-identity'],
};

function preview(expected, served) {
  if (served.sourceSha256 !== expected.sourceSha256) return 'revision';
  if (JSON.stringify(served.assets) !== JSON.stringify(expected.assets)) return 'assets';
  for (const name of ['desktop-keyboard', 'mobile-touch']) {
    const view = served.screens.find(s => s.name === name);
    if (view?.destinations?.destination !== 'https://github.com/loftwah/depot-educator-lab' ||
        view.destinations.otherLink !== 'https://github.com/loftwah/devops-roundrobin') return 'destination';
    if (view.outcome !== 'passed') return 'journey';
  }
  return 'ready';
}

function proposal(cloud) {
  const [registry, runtime, pull, app] = routes[cloud];
  return {
    cloud, registry, runtime, pull, app, platform: 'linux/amd64',
    revision: 'service-42', ready: true, ingress: 200, environment: 'preview',
    backend: cloud + '/preview', serial: 8, locked: false,
    apply: cloud + '-preview-release', owners: ['platform'],
    diff: { from: 'service-41', to: 'service-42' },
  };
}

function review(cloud, plan) {
  if (!plan || typeof plan !== 'object' || Array.isArray(plan)) return 'expected a JSON object';
  const target = proposal(cloud);
  for (const key of Object.keys(target)) {
    if (!isDeepStrictEqual(plan[key], target[key])) return key;
  }
  if (Object.keys(plan).some(key => !Object.hasOwn(target, key))) return 'unexpected change';
  return 'eligible for review only';
}

function rehearsal(vite, worker) {
  assert.equal(vite.revision, worker.revision, 'Use the same checkout for both captures');
  assert.equal(vite.lockSha256, worker.lockSha256);
  assert.equal(worker.lane, 'wrangler-local');
  assert.equal(vite.lane, 'local');
  assert.ok(vite.fixtureClean && worker.fixtureClean, 'Capture from a clean fixture');
  const source = createHash('sha256').update(readFileSync(new URL('src/main.tsx', import.meta.url))).digest('hex');
  const expected = vite.builds.find(b => b.stage === 'recovery');
  assert.equal(expected.sourceSha256, source);
  assert.equal(preview(expected, expected), 'ready');
  for (const stage of ['regression', 'recovery', 'transfer']) {
    const target = vite.builds.find(b => b.stage === stage);
    const served = worker.builds.find(b => b.stage === stage);
    assert.equal(target.typecheck, 'passed');
    assert.equal(target.sourceSha256, served.sourceSha256);
    assert.deepEqual(target.assets, served.assets);
    const result = preview(target, served);
    assert.equal(result, stage === 'recovery' ? 'ready' : 'destination');
    console.log(stage, served.sourceSha256.slice(0, 12), 'matched build bytes, preview result:', result);
  }
  const stale = worker.builds.find(b => b.stage === 'regression');
  assert.equal(preview(expected, stale), 'revision');
  console.log('green source + previous preview: HOLD revision');
  const restored = worker.builds.find(b => b.stage === 'restore');
  assert.equal(preview(expected, restored), 'ready');
  console.log('fresh rebuild after transfer: same reviewed assets and destinations');
  for (const cloud of Object.keys(routes)) {
    const plan = proposal(cloud);
    const faults = {
      platform: 'linux/arm64', owners: ['platform', 'builder'], revision: 'service-41',
      environment: 'prod', backend: cloud + '/prod', serial: 7, locked: true,
      apply: 'plan-reader', pull: plan.app, ready: false, ingress: 503,
      diff: { from: 'service-40', to: 'service-42' },
    };
    for (const [key, value] of Object.entries(faults)) {
      assert.equal(review(cloud, { ...plan, [key]: value }), key);
    }
    console.log(cloud, 'model only. Held:', Object.keys(faults).join(', '));
    assert.equal(review(cloud, plan), 'eligible for review only');
    console.log('Fresh preview plan:', review(cloud, plan), 'No apply or provider calls.');
  }
}

const [action, a, b] = process.argv.slice(2);
if (action === 'replay' && a && b) {
  rehearsal(read(a), read(b));
} else if (action === 'case' && Object.hasOwn(routes, a)) {
  const plan = proposal(a);
  if (a === 'aws') plan.environment = 'prod';
  if (a === 'gcp') plan.owners.push('builder');
  if (a === 'azure') plan.platform = 'linux/arm64';
  console.log(JSON.stringify(plan, null, 2));
} else if (action === 'check' && Object.hasOwn(routes, a) && b) {
  try {
    const result = review(a, read(b));
    console.log(result);
    if (result !== 'eligible for review only') process.exitCode = 1;
  } catch (error) {
    console.error(error instanceof SyntaxError ? 'Invalid JSON. Start from a fresh case.' : 'Cannot read the plan file.');
    process.exitCode = 2;
  }
} else {
  console.error('Use replay VITE_RECEIPT WORKER_RECEIPT, case aws|gcp|azure, or check CLOUD FILE.');
  process.exitCode = 2;
}
