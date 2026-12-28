/**
 * Pre-flight checks before EAS production builds.
 *
 * Usage: node scripts/eas-preflight.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const expoRoot = path.join(root, 'expo-client');

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
}

function check(label, ok, detail) {
  console.log(`[${ok ? 'PASS' : 'FAIL'}] ${label}`);
  console.log(`       ${detail}\n`);
  return ok;
}

function main() {
  console.log('\nEAS production preflight\n');

  const appJson = readJson('expo-client/app.json').expo;
  const easJson = readJson('expo-client/eas.json');

  let failed = 0;
  const set = (ok) => { if (!ok) failed += 1; };

  set(check(
    'Android package',
    Boolean(appJson.android?.package),
    appJson.android?.package || 'Missing android.package',
  ));
  set(check(
    'iOS bundle identifier',
    Boolean(appJson.ios?.bundleIdentifier),
    appJson.ios?.bundleIdentifier || 'Missing ios.bundleIdentifier',
  ));
  set(check(
    'App icon asset',
    fs.existsSync(path.join(expoRoot, 'assets/icon.png')),
    'expo-client/assets/icon.png',
  ));
  set(check(
    'Splash asset',
    fs.existsSync(path.join(expoRoot, 'assets/splash.png')),
    'expo-client/assets/splash.png',
  ));
  set(check(
    'EAS production profile',
    Boolean(easJson.build?.production),
    'eas.json build.production configured',
  ));
  const hasLocalEnv = fs.existsSync(path.join(expoRoot, '.env'));
  const hasEasEnv = Boolean(easJson.build?.production?.env?.EXPO_PUBLIC_FIREBASE_API_KEY);
  set(check(
    'Expo env config',
    hasLocalEnv || hasEasEnv,
    hasLocalEnv
      ? 'expo-client/.env present'
      : hasEasEnv
        ? 'EXPO_PUBLIC_FIREBASE_* configured in eas.json'
        : 'Create expo-client/.env or set build.production.env in eas.json',
  ));

  console.log('Build commands (run from expo-client):');
  console.log('  npm run eas:android:production');
  console.log('  npm run eas:ios:production\n');

  if (failed) process.exit(1);
  console.log('Preflight OK — ready for EAS build when credentials are configured.\n');
}

main();
