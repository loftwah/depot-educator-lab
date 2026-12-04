import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build, preview } from 'vite';

const lab = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(process.argv[2] ?? join(lab, 'browser-proof'));
const missingHeading = '      <h1>Profile not found</h1>';
const missingWithRecovery = missingHeading + '\n      <Link to="/">Back to the lab</Link>';
const missingProfile = '/profiles/missing-handle';
const recoverableProfile = '/profiles/release-demo';
const profiles = [
  { name: 'desktop-keyboard', viewport: { width: 1050, height: 650 }, hasTouch: false },
  { name: 'mobile-touch', viewport: { width: 390, height: 844 }, hasTouch: true },
];

class MissingRecoveryLink extends Error {}

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

async function capture(page, file) {
  const path = join(output, file);
  const image = await page.screenshot({ path, animations: 'disabled', scale: 'css' });
  return { file, sha256: sha256(image) };
}

async function acceptJourney(page, profile, origin, stage, result) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/*', (route) =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort()
  );
  const response = await page.goto(origin + missingProfile);
  assert.equal(response.status(), 200, 'Vite SPA shell responds');
  await page.getByRole('heading', { name: 'Profile not found', exact: true }).waitFor();
  result.events.push('missing_profile_rendered');

  const recovery = page.getByRole('link', { name: 'Back to the lab', exact: true });
  if (!(await recovery.isVisible())) {
    result.captures.push(await capture(page, `${stage}-${profile.name}-dead-end.png`));
    assert.deepEqual(errors, [], 'no uncaught page errors before the dead end');
    throw new MissingRecoveryLink('missing_profile_recovery_link');
  }

  if (profile.hasTouch) {
    result.captures.push(await capture(page, `${stage}-${profile.name}-recovery.png`));
    await recovery.tap();
  } else {
    await page.keyboard.press('Tab');
    assert.equal(await recovery.evaluate((link) => link === document.activeElement), true);
    result.captures.push(await capture(page, `${stage}-${profile.name}-recovery.png`));
    await page.keyboard.press('Enter');
  }

  await page.getByRole('heading', { name: 'Linkarooie routing lab', exact: true }).waitFor();
  assert.equal(new URL(page.url()).pathname, '/');
  result.events.push('missing_profile_recovered');

  const demo = page.getByRole('link', { name: 'Open the release demo', exact: true });
  if (profile.hasTouch) {
    await demo.tap();
  } else {
    await page.keyboard.press('Tab');
    assert.equal(await demo.evaluate((link) => link === document.activeElement), true);
    await page.keyboard.press('Enter');
  }
  await page.getByRole('heading', { name: 'Release demo', exact: true }).waitFor();
  assert.equal(new URL(page.url()).pathname, recoverableProfile);
  assert.equal(
    await page.getByRole('link', { name: 'Build and rollback lab' }).getAttribute('href'),
    'https://github.com/loftwah/depot-educator-lab'
  );
  assert.deepEqual(errors, [], 'no uncaught page errors during recovery');
  result.events.push('release_demo_reached');
  result.captures.push(await capture(page, `${stage}-${profile.name}-profile.png`));
}

async function runBuild(browser, source, stage) {
  const root = await mkdtemp(join(tmpdir(), 'linkarooie-browser-'));
  try {
    await cp(join(lab, 'src'), join(root, 'src'), { recursive: true });
    await cp(join(lab, 'index.html'), join(root, 'index.html'));
    await cp(join(lab, 'package.json'), join(root, 'package.json'));
    await symlink(join(lab, 'node_modules'), join(root, 'node_modules'), 'junction');
    await writeFile(join(root, 'src/main.tsx'), source);
    const started = performance.now();
    const bundle = await build({ root, configFile: false, logLevel: 'warn' });
    const buildMs = Math.round(performance.now() - started);
    const assets = await Promise.all(bundle.output.map(async ({ fileName }) => ({
      name: fileName,
      sha256: sha256(await readFile(join(root, 'dist', fileName))),
    })));
    const service = await preview({
      root,
      configFile: false,
      logLevel: 'silent',
      preview: { host: '127.0.0.1', port: 0, strictPort: true },
    });
    try {
      const origin = `http://127.0.0.1:${service.httpServer.address().port}`;
      const screens = [];
      for (const profile of profiles) {
        const { name, viewport, hasTouch } = profile;
        const context = await browser.newContext({
          viewport, hasTouch, isMobile: hasTouch, colorScheme: 'light',
        });
        try {
          const page = await context.newPage();
          page.setDefaultTimeout(5000);
          const result = { name, viewport, events: [], captures: [] };
          try {
            await acceptJourney(page, profile, origin, stage, result);
            result.outcome = 'passed';
          } catch (error) {
            if (!(error instanceof MissingRecoveryLink)) throw error;
            result.outcome = 'failed';
            result.assertion = error.message;
          }
          screens.push(result);
        } finally {
          await context.close();
        }
      }
      return { stage, sourceSha256: sha256(source), buildMs, assets, screens };
    } finally {
      await service.close();
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

const source = await readFile(join(lab, 'src/main.tsx'), 'utf8');
assert.equal(source.split(missingWithRecovery).length, 2, 'fixture removes exactly one fallback link');
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: lab, encoding: 'utf8' }).trim();
const sourceStatus = execFileSync('git', ['status', '--porcelain', '--', '.'], {
  cwd: lab, encoding: 'utf8',
}).trim();
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  const broken = await runBuild(browser, source.replace(missingWithRecovery, missingHeading), 'regression');
  const healthy = await runBuild(browser, source, 'recovery');
  for (const { outcome, assertion } of broken.screens) {
    assert.equal(outcome, 'failed', 'mutation must break the actual browser acceptance');
    assert.equal(assertion, 'missing_profile_recovery_link');
  }
  for (const { outcome } of healthy.screens) {
    assert.equal(outcome, 'passed', 'checked-in source must recover');
  }
  const receipt = {
    schemaVersion: 1,
    observedAt: new Date().toISOString(),
    revision,
    fixtureClean: sourceStatus === '',
    lane: process.env.PROOF_LANE ?? 'local',
    node: process.version,
    platform: process.platform,
    architecture: process.arch,
    chromium: browser.version(),
    lockSha256: sha256(await readFile(join(lab, 'package-lock.json'))),
    missingProfile,
    recoverableProfile,
    builds: [broken, healthy],
  };
  await writeFile(join(output, 'receipt.json'), JSON.stringify(receipt, null, 2) + '\n');
  console.log(JSON.stringify(receipt));
} finally {
  await browser.close();
}
