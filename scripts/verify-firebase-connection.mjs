/**
 * Read-only connectivity check for the configured Firebase project.
 * Does not require admin credentials.
 *
 * Usage: node scripts/verify-firebase-connection.mjs
 * Reads PROJECT_ID/API_KEY from env (falls back to .env.local's VITE_FIREBASE_* values).
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

function loadDotEnvLocal() {
  try {
    const envPath = join(dirname(fileURLToPath(import.meta.url)), '..', '.env.local');
    const content = readFileSync(envPath, 'utf8');
    const values = {};
    for (const line of content.split('\n')) {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
      if (match) values[match[1]] = match[2].replace(/^["']|["']$/g, '');
    }
    return values;
  } catch {
    return {};
  }
}

const dotEnv = loadDotEnvLocal();
const PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID || dotEnv.VITE_FIREBASE_PROJECT_ID;
const API_KEY = process.env.VITE_FIREBASE_API_KEY || dotEnv.VITE_FIREBASE_API_KEY;

if (!PROJECT_ID || !API_KEY) {
  console.error('Missing VITE_FIREBASE_PROJECT_ID / VITE_FIREBASE_API_KEY. Set them in .env.local or the environment.');
  process.exit(1);
}

async function checkAuthConfig() {
  const url = `https://identitytoolkit.googleapis.com/v1/projects?key=${API_KEY}`;
  const res = await fetch(url);
  const ok = res.ok;
  return { name: 'Firebase Auth API reachable', ok, detail: ok ? 'OK' : `HTTP ${res.status}` };
}

async function checkFirestorePublicRead() {
  const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/hotels?pageSize=1`;
  const res = await fetch(url);
  const ok = res.status === 200 || res.status === 403 || res.status === 404;
  let detail = `HTTP ${res.status}`;
  if (res.status === 403) detail = 'Firestore reachable (rules block unauthenticated read — expected)';
  if (res.status === 200) detail = 'Firestore reachable (public read returned data)';
  if (res.status === 404) detail = 'Firestore reachable (hotels collection empty or missing)';
  return { name: 'Firestore API', ok, detail };
}

async function checkCrowdRulesHint() {
  const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents:runQuery`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'crowd_posts' }],
        where: {
          fieldFilter: {
            field: { fieldPath: 'status' },
            op: 'EQUAL',
            value: { stringValue: 'published' },
          },
        },
        limit: 1,
      },
    }),
  });
  if (res.status === 403) {
    return {
      name: 'Crowd feed rules',
      ok: false,
      detail: 'PERMISSION_DENIED on published crowd_posts query',
    };
  }
  return {
    name: 'Crowd feed rules',
    ok: res.ok,
    detail: res.ok ? 'Published crowd_posts query readable (live feed enabled)' : `HTTP ${res.status}`,
  };
}

async function checkFunctionsHealth() {
  const candidates = [
    `https://us-central1-${PROJECT_ID}.cloudfunctions.net/healthCheck`,
    `https://${PROJECT_ID}.web.app/api/health`,
  ];
  for (const url of candidates) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (res.ok) {
        const json = await res.json().catch(() => ({}));
        return { name: 'Cloud Functions healthCheck', ok: true, detail: `${url} → ${JSON.stringify(json)}` };
      }
    } catch {
      /* try next */
    }
  }
  return {
    name: 'Cloud Functions healthCheck',
    ok: false,
    detail: 'Not deployed or unreachable (optional for CMS QA)',
  };
}

async function main() {
  console.log(`\nFirebase connectivity audit — ${PROJECT_ID}\n`);
  const checks = await Promise.all([
    checkAuthConfig(),
    checkFirestorePublicRead(),
    checkCrowdRulesHint(),
    checkFunctionsHealth(),
  ]);

  for (const check of checks) {
    const icon = check.ok ? 'PASS' : 'WARN';
    console.log(`[${icon}] ${check.name}`);
    console.log(`       ${check.detail}\n`);
  }

  console.log('Verify Firebase: npm run verify:firebase');
  console.log('Verify crowd:    npm run verify:crowd');
  console.log('Full QA smoke:   npm run qa:smoke');
  console.log('Deploy rules:    npm run firebase:deploy-rules\n');
}

main().catch((error) => {
  console.error('Audit script failed:', error);
  process.exit(1);
});
