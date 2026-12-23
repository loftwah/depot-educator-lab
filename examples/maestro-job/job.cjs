// Local, single-user trusted check. Never send user code, environment or mounts.
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID, createHash } = require('node:crypto');
const { execFileSync, spawn } = require('node:child_process');
const image = 'node@sha256:0e1754758c2df4cfa3e68d59e2e1b7374bb7fd9ea6328eaaacf15cc934af8202';
const label = 'com.loftwah.maestro.job';
const files = ['examples/maestro-job/task.cjs', 'examples/linkarooie-academy/controls.cjs',
  'academy/linkarooie/checks.js'];
const root = path.resolve(__dirname, '../..');
const hash = text => createHash('sha256').update(text).digest('hex');
const docker = (...args) => execFileSync('docker', args, {encoding: 'utf8', timeout: 8000,
  maxBuffer: 128 * 1024, stdio: ['ignore', 'pipe', 'pipe']}).trim();

function write(file, value) {
  const scratch = file + '.' + randomUUID();
  fs.writeFileSync(scratch, JSON.stringify(value, null, 2) + '\n', {flag: 'wx', mode: 0o600});
  fs.renameSync(scratch, file);
}

function find(job) {
  const id = docker('ps', '-aq', '--no-trunc', '--filter', 'label=' + label + '=' + job.uuid);
  if (!id) return null;
  if (!/^[a-f0-9]{64}$/.test(id) || (job.container && job.container !== id))
    throw Error('Ambiguous job ownership. Leave the resource alone.');
  const [info] = JSON.parse(docker('inspect', '--type=container', id));
  if (info.Name !== '/maestro-' + job.uuid || info.Config.Image !== image ||
      info.Config.Labels[label] !== job.uuid) throw Error('Unexpected resource. No action.');
  return {id, state: info.State.Status, code: info.State.ExitCode,
    started: info.State.StartedAt, finished: info.State.FinishedAt};
}

function create(folder, fixture) {
  const inputs = {};
  const mounts = [];
  for (const file of files) {
    const source = path.join(root, file);
    if (fs.realpathSync(source) !== source || source.includes(',') || !fs.statSync(source).isFile())
      throw Error('Use a regular checkout.');
    inputs[file] = hash(fs.readFileSync(source));
    mounts.push('--mount', 'type=bind,src=' + source + ',dst=/job/' + file + ',readonly');
  }
  const source = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();
  const job = {uuid: randomUUID(), source, inputs, controller: hash(fs.readFileSync(__filename)),
    fixture, image, runtime: process.version, engine: docker('version', '-f', '{{.Server.Version}}'),
    created: Date.now(), state: 'requested', hostedUSD: 0, localCost: 'unmeasured'};
  fs.mkdirSync(folder, {mode: 0o700});
  const file = path.join(folder, 'job.json');
  write(file, job);
  const id = docker('create', '--pull=never', '--name', 'maestro-' + job.uuid, '--label',
    label + '=' + job.uuid, '--init', '--network=none', '--read-only', '--cap-drop=ALL',
    '--security-opt=no-new-privileges', '--user=1000:1000', '--pids-limit=24', '--memory=128m',
    '--memory-swap=128m', '--cpus=0.5', '--log-driver=json-file', '--log-opt=max-size=64k',
    '--log-opt=max-file=1', ...mounts, image, 'timeout', '-s', 'KILL', '5',
    'node', '/job/' + files[0], fixture);
  job.container = id;
  write(file, job);
  docker('start', id);
  job.state = 'started';
  write(file, job);
  return job;
}

async function collect(resource) {
  const stream = spawn('docker', ['logs', '--follow', resource.id],
    {stdio: ['ignore', 'pipe', 'pipe'], timeout: 10000});
  const logs = {stdout: '', stderr: '', truncated: false};
  for (const key of ['stdout', 'stderr']) {
    stream[key].on('data', bytes => {
      const keep = bytes.subarray(0, 2048 - Buffer.byteLength(logs[key]));
      if (bytes.length > keep.length) logs.truncated = true;
      logs[key] += keep.toString();
      if (keep.length) process.stderr.write(keep);
    });
  }
  await new Promise((resolve, reject) => {
    stream.once('error', reject);
    stream.once('close', code => code === 0 ? resolve() : reject(Error('Log stream lost. Inspect this run.')));
  });
  return logs;
}

async function main() {
  const [op, key, fixture, ...extra] = process.argv.slice(2);
  const submit = ['run', 'start'].includes(op);
  if (!['run', 'start', 'inspect', 'finish', 'cancel'].includes(op) ||
      !/^[1-9][0-9]?$/.test(key || '') || extra.length ||
      (submit ? !['incident', 'rechecked', 'slow', 'noisy'].includes(fixture) : fixture !== undefined))
    throw Error('Use run|start 1..99 incident|rechecked|slow|noisy, or inspect|finish|cancel 1..99.');
  if (process.env.DOCKER_HOST || !docker('context', 'inspect', '-f', '{{.Endpoints.docker.Host}}').startsWith('unix://'))
    throw Error('Select a local Docker socket with DOCKER_HOST unset.');
  const store = path.resolve('.lab-runs');
  fs.mkdirSync(store, {recursive: true, mode: 0o700});
  const folder = path.join(store, 'job-' + key);
  const file = path.join(folder, 'job.json');
  for (const dir of [store, folder, file])
    if (fs.existsSync(dir) && fs.realpathSync(dir) !== dir) throw Error('Refusing linked run paths.');
  let job;
  if (fs.existsSync(file)) {
    job = JSON.parse(fs.readFileSync(file));
    if (submit && fixture !== job.fixture) throw Error('Key conflict. Inspect before another request.');
  } else if (submit) job = create(folder, fixture);
  else throw Error('Unknown run.');
  const current = find(job);
  if (op === 'inspect' || op === 'start') {
    console.log(JSON.stringify({job, current}, null, 2));
    return;
  }
  if (!current && !job.outcome) throw Error('No resource observed. Keep the receipt. No automatic retry.');
  if (current && !job.outcome) {
    job.container = current.id;
    const cancelled = (op === 'cancel' && current.state === 'running') || current.state === 'created';
    if (cancelled && current.state === 'running') docker('kill', current.id);
    const logs = current.state === 'created' ? null : await collect(current);
    const result = find(job);
    if (!result || !['created', 'exited'].includes(result.state)) throw Error('Inspect the job before retrying.');
    const outcome = cancelled ? 'cancelled' : result.code === 137 && job.fixture === 'slow' ? 'timeout'
      : result.code === 0 ? 'pass' : 'failed';
    Object.assign(job, {logs, result, outcome, state: 'captured'});
    write(file, job);
  }
  if (current) {
    docker('rm', current.id);
    if (find(job)) throw Error('Resource still present.');
  }
  if (job.state !== 'removed') {
    Object.assign(job, {state: 'removed', elapsedMs: Date.now() - job.created});
    write(file, job);
  }
  if (job.outcome === 'pass' && !job.logs?.stdout) throw Error('Missing decision evidence.');
  if (['pass', 'failed'].includes(job.outcome) && job.logs?.stdout) {
    const report = JSON.parse(job.logs.stdout);
    const artifact = path.join(folder, 'decision.json');
    if (!fs.existsSync(artifact)) fs.writeFileSync(artifact, job.logs.stdout, {flag: 'wx', mode: 0o600});
    if (fs.lstatSync(artifact).isSymbolicLink() || hash(fs.readFileSync(artifact)) !== hash(job.logs.stdout))
      throw Error('Export conflict. Preserve existing files, then finish again.');
    if (job.outcome === 'pass' && report.decision !== 'release') throw Error('Invalid success evidence.');
    job.artifactSHA256 = hash(job.logs.stdout);
    job.suitePassed = report.suitePassed;
    job.decision = report.decision;
    console.error('Tests ' + (job.suitePassed ? 'passed' : 'failed') + ' · staging ' + job.decision);
    write(file, job);
  }
  console.log(JSON.stringify(job, null, 2));
  if (job.outcome !== 'pass') process.exitCode = 1;
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 2;
});
