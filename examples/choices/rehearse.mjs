// Local integration exercise. Only generated records go into the temporary database.
import { revise, reviewCopy, verifyRevision, withFirstReceipt } from './revision.mjs';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { hash, randomUUID } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { createRequire, registerHooks } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { backup, DatabaseSync } from 'node:sqlite';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const here = fileURLToPath(import.meta.url);
if (!process.argv[2] || (!process.argv[3] && process.argv[2] === '--check')) {
  console.error('Use rehearse.mjs COMPOSER [NEW_RECEIPT] or rehearse.mjs --check RECEIPT');
  process.exit(2);
}
const composer = resolve(process.argv[2]);
const requireComposer = createRequire(join(composer, 'package.json'));
const url = (file) => pathToFileURL(join(composer, file)).href;
const read = (file) => readFileSync(join(root, file), 'utf8');
const digest = (bytes) => hash('sha256', bytes);
const origin = 'https://exercise.test';
const idFor = (brief) => 'brief-' + brief.requestId;

function lesson(transfer = process.argv[5] === '--transfer') {
  const current = JSON.parse(
    execFileSync(process.env.PYTHON || 'python3.11', ['-B', join(root, 'examples/choices/briefs.py')], {
      encoding: 'utf8',
    }),
  );
  const choice = current.find((x) => x.tags[0] === 'DL-16');
  const files = [
    'academy/linkarooie/release.json',
    'academy/linkarooie/checks.js',
    'academy/linkarooie/units.js',
    'examples/linkarooie-academy/replay.cjs',
  ].map((path) => ({ path, sha256: digest(read(path)) }));
  function check(args) {
    const run = spawnSync(process.execPath, ['examples/linkarooie-academy/replay.cjs', 'ci', ...args], {
      cwd: root,
      encoding: 'utf8',
    });
    assert.equal(run.status, args[0] === 'global' ? 1 : 0);
    return run.stdout.trim();
  }
  const evidence = [['global'], ['logical'], ['logical', 'transfer']].map(check);
  const revision = digest(JSON.stringify({ files, choice, evidence }));
  // A new lesson or brief gets a new question. A retry keeps the same identity.
  const uuid =
    revision.slice(0, 8) +
    '-' +
    revision.slice(8, 12) +
    '-8' +
    revision.slice(13, 16) +
    '-a' +
    revision.slice(17, 20) +
    '-' +
    revision.slice(20, 32);
  const brief = {
    ...choice,
    requestId: uuid,
    context: [choice.context, ...evidence, 'Lesson revision ' + revision + '.'].join('\n'),
  };
  // A follow-up is evidence on the existing question, never a new brief.
  if (transfer) evidence.push(check(['global', 'transfer']));
  return { revision, files, brief, evidence };
}

async function decisions(file, readOnly) {
  const db = new DatabaseSync(file, { readOnly });
  if (!readOnly)
    for (const name of [
      '0040_share_feedback',
      '0047_portfolio_decisions',
      '0048_decision_feedback_media',
      '0051_share_quick_like',
      '0056_discovery_signals',
      '0057_share_quality',
    ])
      db.exec(readFileSync(join(composer, 'migrations', name + '.sql'), 'utf8'));
  const fixture = 'data:text/javascript,export const env={}';
  const hooks = registerHooks({
    resolve(name, context, next) {
      if (name === 'cloudflare:workers') return { url: fixture, shortCircuit: true };
      if (name === '../lib/build.json' && context.parentURL?.endsWith('/plugins/decisions.ts'))
        return { url: 'data:text/javascript,export default {}', shortCircuit: true };
      return next(name === './event-tray-diagrams' ? name + '.ts' : name, context);
    },
    load(path, context, next) {
      return next(
        path,
        path.endsWith('.json') ? { ...context, importAttributes: { type: 'json' } } : context,
      );
    },
  });
  const [{ createPlugin }, { env }] = await Promise.all([
    import(url('src/plugins/decisions.ts')),
    import(fixture),
  ]).finally(() => hooks.deregister());
  env.DB = {
    batch: (statements) => Promise.all(statements.map((statement) => statement.all())),
    prepare(sql) {
      const stmt = db.prepare(sql);
      return {
        bind(...values) {
          return {
            first: async (column) => {
              const row = stmt.get(...values);
              return (column ? row?.[column] : row) ?? null;
            },
            all: async () => ({ results: stmt.all(...values) }),
          };
        },
      };
    },
  };
  return { db, plugin: createPlugin({ adminEntry: 'local' }) };
}

// The example narrows the administrator’s local queue to a single job per principal.
// No roles, workspace IDs or permission changes are accepted over the wire.
const rights = { reader: ['read'], proposer: ['add'], reviewer: ['read', 'record'], publisher: [] };
function invoke(plugin, principal, route, input) {
  assert.ok(rights[principal.role].includes(route), 'Operation outside the exercise grant');
  const ref = plugin.routes[route];
  const request = new Request(origin + '/_emdash/api/plugins/composer-decisions/' + route, {
    method: 'POST',
  });
  return ref.handler({
    user: { id: principal.workspace, role: 50 },
    request,
    input: ref.input.parse(input),
  });
}

async function serve(file, grant) {
  const { plugin } = await decisions(file, true);
  const { McpServer } = requireComposer('@modelcontextprotocol/server');
  const { StdioServerTransport } = requireComposer('@modelcontextprotocol/server/stdio');
  const server = new McpServer({ name: 'lesson-review', version: '1.0.0' });
  const tool = plugin.mcp.tools.read;
  server.registerTool(
    'decisions_read',
    { description: tool.description, inputSchema: tool.input },
    async (input) => {
      const permit = JSON.parse(readFileSync(grant, 'utf8'));
      assert.ok(
        process.env.LESSON_SESSION && process.env.LESSON_SESSION === permit.session,
        'Invalid session',
      );
      assert.equal(input.id, permit.id);
      const detail = await invoke(plugin, { workspace: permit.workspace, role: 'reader' }, tool.route, input);
      return { content: [{ type: 'text', text: JSON.stringify(detail) }] };
    },
  );
  await server.connect(new StdioServerTransport());
}

async function respond(dir, as, id, note) {
  const { chromium } = await import(pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE)).href);
  const pnpm = join(composer, 'node_modules/.pnpm');
  const esbuild = readdirSync(pnpm).find((name) => name.startsWith('esbuild@'));
  requireComposer(join(pnpm, esbuild, 'node_modules/esbuild')).buildSync({
    absWorkingDir: composer,
    bundle: true,
    jsx: 'automatic',
    minify: true,
    outfile: join(dir, 'ui.js'),
    stdin: {
      resolveDir: composer,
      loader: 'tsx',
      contents: `
      import {createRoot} from 'react-dom/client';
      import {createRootRoute,createRouter,RouterProvider} from '@tanstack/react-router';
      import {pages} from './src/plugins/decisions-admin.tsx';
      const router=createRouter({routeTree:createRootRoute({component:pages['/review']})});
      createRoot(document.getElementById('root')).render(<RouterProvider router={router}/>);`,
    },
  });
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    page.setDefaultTimeout(5000);
    page.on('pageerror', (error) => console.error(error.message));
    let saved;
    await page.route('**/*', async (route) => {
      const request = route.request(),
        url = new URL(request.url());
      if (url.origin !== origin) return route.abort();
      if (url.pathname === '/')
        return route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><html><link rel="stylesheet" href="/ui.css"><main id="root"></main><script src="/ui.js"></script></html>',
        });
      if (['/ui.js', '/ui.css'].includes(url.pathname))
        return route.fulfill({ path: join(dir, url.pathname) });
      const method = url.pathname.match(/^\/_emdash\/api\/plugins\/composer-decisions\/(record|read)$/)?.[1];
      if (!method || request.method() !== 'POST' || request.headers()['x-emdash-request'] !== '1')
        return route.fulfill({ status: 403, json: { success: false } });
      const input = request.postDataJSON();
      if (input.id && input.id !== id) return route.fulfill({ status: 404, json: { success: false } });
      const data = await as('reviewer', method, input);
      if (method === 'record') saved = data.response;
      return route.fulfill({ json: { success: true, data } });
    });
    await page.goto(origin + '/?id=' + id);
    const field = page.locator('#decision-note');
    await field.waitFor({ state: 'attached' });
    if (!(await field.isVisible())) await page.locator('.decision-note summary').click();
    await field.fill(note);
    const ack = page.waitForResponse((r) => r.url().endsWith('/record'));
    await page.locator('button.decision-primary').press('Enter');
    assert.equal((await ack).status(), 200);
    assert.equal(saved.note, note);
    return saved;
  } finally {
    await browser.close();
  }
}

async function inspect(file, dir, id, workspace, work) {
  const { Client } = requireComposer('@modelcontextprotocol/client');
  const { StdioClientTransport } = requireComposer('@modelcontextprotocol/client/stdio');
  const client = new Client({ name: 'lesson-editor', version: '1.0.0' });
  const grant = join(dir, randomUUID());
  const session = randomUUID();
  writeFileSync(grant, JSON.stringify({ id, workspace, session }), { mode: 0o600 });
  try {
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: [here, composer, '--reader', file, grant],
        env: { LESSON_SESSION: session },
      }),
    );
    assert.deepEqual(
      (await client.listTools()).tools.map((tool) => tool.name),
      ['decisions_read'],
    );
    const fetch = (input) => client.callTool({ name: 'decisions_read', arguments: input });
    await work(fetch);
    unlinkSync(grant);
    assert.equal((await fetch({ id })).isError, true);
  } finally {
    await client.close();
  }
}

async function exercise(file, dir, id, as, first, form) {
  const note = 'Keep the failed count for Moss visible before showing the repair.';
  const saved = await respond(dir, form, id, note);
  assert.equal(saved.revision, 1);
  assert.deepEqual(saved.selected, []);
  const request = { id, briefRevision: first.briefRevision, revision: 0, note, selected: saved.selected };
  // A lost reply is reconciled by reading the exact saved revision.
  for (const body of [request, { ...request, note: 'A different answer' }]) {
    await assert.rejects(as('reviewer', 'record', body), { code: 'STALE_RESPONSE' });
    const current = (await as('reader', 'read', { id })).response;
    assert.equal(current.revision, 1);
    assert.deepEqual(current, saved);
    assert.equal(current.note === body.note, body === request);
  }
  await assert.rejects(as('reviewer', 'record', { ...request, revision: 1, briefRevision: '0'.repeat(64) }), {
    code: 'STALE_BRIEF',
  });
  await assert.rejects(as('reader', 'read', { id }, 'second'), { code: 'NOT_FOUND' });
  await assert.rejects(as('reviewer', 'record', request, 'second'), { code: 'NOT_FOUND' });
  for (const role of ['reader', 'proposer', 'publisher'])
    assert.throws(() => as(role, 'record', request), /outside the exercise grant/);
  assert.throws(() => as('reviewer', 'publish', request), /outside the exercise grant/);
  await inspect(file, dir, id, 'second', async (fetch) => assert.equal((await fetch({ id })).isError, true));
  const start = performance.now();
  await inspect(file, dir, id, 'first', async (fetch) => {
    assert.equal((await fetch({ id, workspace: 'second' })).isError, true);
    const reply = await fetch({ id });
    assert.ok(!reply.isError, 'External read failed');
    const remote = JSON.parse(reply.content[0].text);
    assert.equal(remote.briefRevision, first.briefRevision);
    assert.equal(remote.decision.id, id);
    assert.deepEqual(remote.response, saved);
  });
  return { saved, remoteMs: Math.round(performance.now() - start) };
}

// The preview is always fetched from the current projection. No private receipt
// or answer enters the page. Reopen after withdrawal to check the same route.
async function preview(readProjection) {
  const { chromium } = await import(pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE)).href);
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.route('**/*', async (route) => {
      if (route.request().url() !== origin + '/class-a') return route.abort();
      const view = readProjection();
      const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
      const body = view
        ? '<h1>' +
          escape(view.task) +
          '</h1><p>' +
          escape(view.counts[0]) +
          '</p><details><summary>Show the repair</summary><p>' +
          escape(view.counts[1]) +
          '</p></details>'
        : '<p>Exercise withdrawn</p>';
      return route.fulfill({
        status: view ? 200 : 410,
        headers: { 'cache-control': 'no-store' },
        contentType: 'text/html; charset=utf-8',
        body:
          '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Fern and Moss</title><style>body{font:18px/1.55 system-ui;margin:2rem auto;padding:0 1rem;max-width:36rem}h1{font-size:1.6rem;line-height:1.15}summary{cursor:pointer;color:#1749a9}p{padding:1rem;background:#edf3ff}</style><main>' +
          body +
          '</main></html>',
      });
    });
    const res = await page.goto(origin + '/class-a');
    assert.equal(res.status(), readProjection() ? 200 : 410);
    const main = page.locator('main');
    if (!readProjection()) return assert.equal(await main.innerText(), 'Exercise withdrawn');
    assert.match(await main.innerText(), /Moss: 0/);
    assert.doesNotMatch(await main.innerText(), /PASS/);
    await page.locator('summary').press('Enter');
    const text = await main.innerText();
    assert.match(text, /Moss: 0[^]*Moss: 1/);
    assert.doesNotMatch(text, /Fern: 3|Keep the failed|transfer answer/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  } finally {
    await browser.close();
  }
}

async function run(dir) {
  const start = performance.now();
  const { revision, files, brief, evidence } = lesson();
  const baselineMs = Math.round(performance.now() - start);
  const integrated = performance.now();
  const file = join(dir, 'lesson.sqlite');
  const { plugin, db } = await decisions(file, false);

  const id = idFor(brief);
  const as = (role, route, input, workspace = 'first') => invoke(plugin, { role, workspace }, route, input);
  const add = () => as('proposer', 'add', brief);
  assert.equal((await add()).decision.id, id);
  assert.equal((await add()).decision.id, id);
  await assert.rejects(as('proposer', 'add', { ...brief, question: 'Another question?' }), {
    code: 'DUPLICATE_BRIEF',
  });
  const first = await as('reader', 'read', { id });
  assert.equal(first.decision.id, id);
  assert.equal(first.decision.context, brief.context);
  assert.equal(first.response, null);
  console.log('Loaded lesson', revision, 'as', id);
  const { saved, remoteMs } = await exercise(
    file,
    dir,
    id,
    as,
    first,
    process.argv[4] === '--revise' ? withFirstReceipt(db, id, as) : as,
  );
  const history =
    process.argv[4] === '--revise'
      ? await revise({
          db,
          as,
          id,
          first,
          saved,
          revision,
          evidence,
          replay: () => lesson().evidence,
          observe: preview,
        })
      : null;
  const latest = history ? history[2].response : saved;
  if (history)
    await inspect(file, dir, id, 'first', async (fetch) => {
      const remote = JSON.parse((await fetch({ id })).content[0].text);
      assert.deepEqual(remote.response, latest);
    });
  const begin = performance.now();
  const restored = join(dir, 'restored.sqlite');
  await backup(db, restored);
  db.close();
  const recovery = await decisions(restored, true);
  const snapshot = await invoke(recovery.plugin, { role: 'reader', workspace: 'first' }, 'read', { id });
  assert.deepEqual(snapshot.response, latest);
  if (history) assert.deepEqual(reviewCopy(recovery.db, id), history);
  assert.equal(snapshot.briefRevision, first.briefRevision);
  recovery.db.close();
  const recoveryMs = Math.round(performance.now() - begin);
  const integrationMs = Math.round(performance.now() - integrated);
  const receipt = {
    exercise: 'DL-16',
    fictional: true,
    revision,
    files,
    evidence,
    id,
    decision: first.decision,
    briefRevision: first.briefRevision,
    response: saved,
    ...(history ? { history } : {}),
  };
  receipt.checksum = digest(JSON.stringify(receipt));
  if (process.argv[3])
    writeFileSync(process.argv[3], JSON.stringify(receipt, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  console.log(
    JSON.stringify({
      revision,
      decision: id,
      response: latest.revision,
      baselineMs,
      integrationMs,
      remoteMs,
      recoveryMs,
    }),
  );
}

if (process.argv[2] === '--check') {
  // Only replay trusted files from this checkout. Never execute the supplied receipt.
  const { checksum, ...snapshot } = JSON.parse(readFileSync(process.argv[3], 'utf8'));
  if (checksum !== digest(JSON.stringify(snapshot)))
    throw new Error('The exported record changed. Recover the original receipt.');
  const { revision, files, evidence, brief } = lesson(snapshot.history?.length === 6);
  if (
    snapshot.fictional !== true ||
    snapshot.exercise !== 'DL-16' ||
    snapshot.id !== idFor(brief) ||
    snapshot.revision !== revision ||
    snapshot.decision?.id !== snapshot.id ||
    snapshot.decision?.context !== brief.context ||
    snapshot.response?.revision !== 1 ||
    JSON.stringify(snapshot.files) !== JSON.stringify(files) ||
    JSON.stringify(snapshot.evidence) !== JSON.stringify(evidence)
  )
    throw new Error('The receipt does not match this exercise. Check the Lab revision.');
  if (snapshot.history) verifyRevision(snapshot.history, snapshot.response, evidence, snapshot.id, revision);
  console.log('Matched exercise and replay. This check cannot authenticate a reviewer or approve a release.');
} else if (process.argv[3] === '--reader') await serve(process.argv[4], process.argv[5]);
else {
  if (process.argv[5] === '--transfer' && process.argv[4] !== '--revise')
    throw Error('The second exercise needs the revised review.');
  const work = mkdtempSync(join(tmpdir(), 'lesson-review-'));
  try {
    await run(work);
  } finally {
    rmSync(work, { force: true, recursive: true });
  }
}
