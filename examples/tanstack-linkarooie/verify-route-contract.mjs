import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const check = (cwd) => spawnSync(process.execPath, [resolve('node_modules/typescript/bin/tsc'), '--noEmit'], {
  cwd,
  encoding: 'utf8',
});

const clean = check(process.cwd());
if (clean.status !== 0) throw new Error(clean.error ?? clean.stdout + clean.stderr);

const scratch = mkdtempSync(join(tmpdir(), 'depot-route-contract-'));
try {
  cpSync('src', join(scratch, 'src'), { recursive: true });
  cpSync('tsconfig.json', join(scratch, 'tsconfig.json'));
  symlinkSync(resolve('node_modules'), join(scratch, 'node_modules'), 'dir');

  const entry = join(scratch, 'src/main.tsx');
  const healthy = readFileSync(entry, 'utf8');
  const routeLink = 'to="/profiles/$handle" params={{ handle: demoProfile.handle }}';
  if (!healthy.includes(routeLink)) throw new Error('Fixture link changed. Inspect the probe.');
  writeFileSync(entry, healthy.replace(routeLink, 'to="/unregistered-route"'));

  const broken = check(scratch);
  const output = broken.stdout + broken.stderr;
  if (broken.status !== 2 || !output.includes('TS2322') || !output.includes('/unregistered-route')) {
    throw new Error(broken.error ?? output);
  }
  process.stdout.write(output);
  console.log('Known route compiled. The same checker rejected the unregistered route.');
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
