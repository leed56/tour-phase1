/**
 * One-command QA smoke: Firebase + crowd rules + mobile typecheck.
 *
 * Usage: node scripts/qa-smoke.mjs
 */

import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function run(label, command, args, options = {}) {
  console.log(`\n--- ${label} ---\n`);
  const result = spawnSync(command, args, {
    cwd: options.cwd || root,
    stdio: 'inherit',
    shell: true,
    env: { ...process.env, ...options.env },
  });
  return result.status === 0;
}

async function main() {
  console.log('\nCeylon Royal Travels — QA smoke\n');

  const firebaseOk = run('Firebase connectivity', 'node', ['scripts/verify-firebase-connection.mjs']);
  const crowdOk = run('Crowd feed rules', 'node', ['scripts/verify-crowd-feed-rules.mjs']);
  const typecheckOk = run('Expo typecheck', 'npm', ['run', 'typecheck'], {
    cwd: path.join(root, 'expo-client'),
    env: { NODE_OPTIONS: '--max-old-space-size=8192' },
  });

  console.log('\n--- Summary ---\n');
  console.log(`Firebase connectivity: ${firebaseOk ? 'PASS' : 'FAIL'}`);
  console.log(`Crowd feed rules:      ${crowdOk ? 'PASS' : 'FAIL (deploy rules)'}`);
  console.log(`Mobile typecheck:      ${typecheckOk ? 'PASS' : 'FAIL'}`);
  console.log('\nAdmin:  http://localhost:3000/admin');
  console.log('Mobile: cd expo-client && npx expo start --web --port 8083\n');

  if (!firebaseOk || !typecheckOk) process.exit(1);
  if (!crowdOk) process.exit(2);
}

main();
