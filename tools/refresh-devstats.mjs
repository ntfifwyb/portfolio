#!/usr/bin/env node
// Keep the live site's devstats numbers current: take origin/main's site/, write a fresh
// snapshot into it (devstats-snapshot.py --refresh: GitHub's counts and every machine's
// sync first), and deploy it to Cloudflare Pages when the numbers moved. The working tree
// is never touched, so a branch in progress here doesn't go live.
//
// Run by a systemd user timer that claude-toolkit's ./install sets up on every machine
// with this repo cloned. Machines see each other's numbers only as of their last sync, so
// a machine whose counts are lower than the live ones anywhere doesn't deploy: the totals
// only grow, and the fresher machine deploys on its own tick.
//
// Usage: tools/refresh-devstats.mjs [--dry-run]   (--dry-run says what it would do)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const LIVE = 'https://portfolio-website-3e6.pages.dev/devstats.js';
export const PROJECT = 'portfolio-website';
// Shares, not counts: they can go down without the snapshot being stale.
const RATES = new Set(['date', 'cacheHit', 'ciPass']);

/** The numbers in a devstats.js file's text, or null if it isn't one. */
export function parseSnapshot(text) {
  const m = /export default (\{[\s\S]*\});/.exec(text ?? '');
  try {
    return m ? JSON.parse(m[1]) : null;
  } catch {
    return null;
  }
}

/** 'deploy' when the counts went up, 'same' when none moved, 'behind' when any is lower
 * than live (another machine has fresher numbers). No live snapshot: deploy. */
export function decide(live, next) {
  if (!live) return 'deploy';
  let up = false;
  for (const [k, v] of Object.entries(next)) {
    if (RATES.has(k)) continue;
    if (!(k in live) || v > live[k]) up = true;
    else if (v < live[k]) return 'behind';
  }
  return up ? 'deploy' : 'same';
}

function run(cmd, args, opts = {}) {
  return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], ...opts });
}

async function main(dryRun) {
  const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
  const tmp = mkdtempSync(join(tmpdir(), 'portfolio-devstats-'));
  try {
    run('git', ['-C', repo, 'fetch', '--quiet', 'origin']);
    const tar = run('git', ['-C', repo, 'archive', '--format=tar', 'origin/main', 'site', 'wrangler.toml'],
      { encoding: 'buffer', maxBuffer: 1 << 28 });
    execFileSync('tar', ['-x', '-C', tmp], { input: tar });
    const out = join(tmp, 'site', 'devstats.js');
    run('python3', [join(repo, 'tools', 'devstats-snapshot.py'), '--refresh', '--out', out], { stdio: 'inherit' });
    const next = parseSnapshot(readFileSync(out, 'utf8'));
    if (!next) throw new Error('the snapshot came out unreadable');
    const res = await fetch(LIVE, { headers: { 'user-agent': 'refresh-devstats' }, cache: 'no-store' });
    const live = res.ok ? parseSnapshot(await res.text()) : null;
    const what = decide(live, next);
    console.log(`refresh-devstats: ${{ deploy: 'numbers moved; deploying', same: 'up to date',
      behind: 'another machine has fresher numbers live; not deploying' }[what]}`);
    if (what !== 'deploy' || dryRun) return;
    run('npx', ['--yes', 'wrangler', 'pages', 'deploy', 'site', '--project-name', PROJECT,
      '--branch', 'main', '--commit-message', `devstats ${next.date}`, '--commit-dirty=true'],
    { cwd: tmp, stdio: 'inherit' });
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.includes('--dry-run')).catch((e) => {
    console.error(`refresh-devstats: ${e.message}`);
    process.exit(1);
  });
}
