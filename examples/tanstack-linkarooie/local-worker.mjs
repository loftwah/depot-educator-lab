// Optional second server for exactly the files already built by Vite.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../workerd-failover/cli/node_modules/wrangler/bin/wrangler.js', import.meta.url));

export async function localWorker(root) {
  await writeFile(join(root, 'wrangler.json'), JSON.stringify({
    name: 'offline-profile-proof',
    compatibility_date: '2026-10-13',
    assets: { directory: './dist', not_found_handling: 'single-page-application' },
  }));
  const proc = spawn(process.execPath, [cli, 'dev', '--local', '--ip', '127.0.0.1',
    '--port', '0', '--inspector-port', '0', '--show-interactive-dev-session=false'], {
    cwd: root,
    env: { PATH: process.env.PATH, HOME: root, WRANGLER_SEND_METRICS: 'false', NO_COLOR: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const closed = once(proc, 'close');
  async function close() {
    proc.kill('SIGTERM');
    const timer = setTimeout(() => proc.kill('SIGKILL'), 3000);
    try { await closed; } finally { clearTimeout(timer); }
  }
  let output = '';
  let timeout;
  try {
    return await new Promise((resolve, reject) => {
      timeout = setTimeout(() => reject(new Error('Worker preview timed out. ' + output)), 20000);
      closed.then(() => reject(new Error('Local Worker exited. ' + output)), reject);
      proc.stderr.on('data', chunk => { output += chunk; });
      proc.stdout.on('data', chunk => {
        output += chunk;
        const match = output.match(/Ready on (http:\/\/127\.0\.0\.1:\d+)/);
        if (match) resolve({ origin: match[1], close });
      });
    });
  } catch (error) {
    await close();
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
