/**
 * Verifies Firestore crowd_posts rules using the exact same published-status
 * filter as the app. Never creates public QA Probe documents in production:
 * write-permission tests run ONLY when FIRESTORE_EMULATOR_HOST is configured.
 *
 * Usage:
 *   Read-only production check: node scripts/verify-crowd-feed-rules.mjs
 *   Full read+write check in Emulator:
 *     firebase emulators:exec --only firestore "node scripts/verify-crowd-feed-rules.mjs"
 */

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'torism-8b895';
const EMULATOR_HOST = (process.env.FIRESTORE_EMULATOR_HOST || '').trim();
const BASE = EMULATOR_HOST
  ? `http://${EMULATOR_HOST}/v1/projects/${PROJECT_ID}/databases/(default)/documents`
  : `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

function fieldString(value) {
  return { stringValue: String(value) };
}

function fieldTimestamp(iso) {
  return { timestampValue: iso };
}

async function checkCrowdRead() {
  // Query published posts with the exact same structuredQuery filter used by crowdFeedService.ts
  const url = `${BASE}:runQuery`;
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
        orderBy: [{ field: { fieldPath: 'createdAt' }, direction: 'DESCENDING' }],
        limit: 5,
      },
    }),
  });

  const body = await res.json().catch(() => ({}));

  if (res.status === 403) {
    return {
      name: 'crowd_posts published read (public)',
      ok: false,
      detail: 'PERMISSION_DENIED — verify firestore.rules allows published reads',
    };
  }

  if (!res.ok) {
    const errMsg = Array.isArray(body) ? body[0]?.error?.message : body?.error?.message;
    return {
      name: 'crowd_posts published read (public)',
      ok: false,
      detail: `HTTP ${res.status}${errMsg ? `: ${String(errMsg).slice(0, 120)}` : ''}`,
    };
  }

  const rows = Array.isArray(body) ? body.filter((row) => row.document) : [];
  return {
    name: 'crowd_posts published read (public)',
    ok: true,
    detail: rows.length
      ? `${rows.length} published document(s) readable via app query`
      : 'Published query succeeded (0 published posts yet)',
  };
}

async function checkCrowdCreateInEmulator() {
  if (!EMULATOR_HOST) {
    return {
      name: 'crowd_posts create (emulator only)',
      ok: true,
      detail: 'Skipped against production to avoid creating public QA Probe posts. Run via Firebase Emulator to test writes.',
    };
  }

  const probeId = `_emulator_probe_${Date.now()}`;
  const url = `${BASE}/crowd_posts?documentId=${probeId}`;
  const body = {
    fields: {
      username: fieldString('Emulator Test'),
      location: fieldString('Colombo'),
      title: fieldString('Emulator rules verification post'),
      tags: fieldString('#emulator #test'),
      imageUrl: fieldString(''),
      coverAssetKey: fieldString('mirissa'),
      likes: { integerValue: '0' },
      commentsCount: { integerValue: '0' },
      commentsPreview: { arrayValue: { values: [] } },
      status: fieldString('published'),
      isQaTest: { booleanValue: true },
      sourceApp: fieldString('emulator-qa'),
      createdAt: fieldTimestamp(new Date().toISOString()),
      updatedAt: fieldTimestamp(new Date().toISOString()),
    },
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (res.status === 403) {
    return {
      name: 'crowd_posts create (emulator)',
      ok: false,
      detail: 'PERMISSION_DENIED in Emulator — check isValidCrowdPost() in firestore.rules',
    };
  }

  if (!res.ok) {
    const text = await res.text();
    return { name: 'crowd_posts create (emulator)', ok: false, detail: `HTTP ${res.status}: ${text.slice(0, 120)}` };
  }

  // Also verify invalid write (e.g. forged likes > 0) is rejected by firestore.rules
  const badUrl = `${BASE}/crowd_posts?documentId=_emulator_bad_${Date.now()}`;
  const badBody = {
    fields: {
      ...body.fields,
      likes: { integerValue: '999' },
    },
  };
  const badRes = await fetch(badUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(badBody),
  });
  const rejectedForged = badRes.status === 403;

  return {
    name: 'crowd_posts create (emulator)',
    ok: rejectedForged,
    detail: rejectedForged
      ? `Valid create succeeded (${probeId}); forged likes=999 properly rejected (403).`
      : `Valid create succeeded, but forged likes=999 returned HTTP ${badRes.status} (expected 403).`,
  };
}

async function main() {
  const target = EMULATOR_HOST ? `Emulator (${EMULATOR_HOST})` : `Production (${PROJECT_ID}, read-only)`;
  console.log(`\nCrowd feed rules audit — ${target}\n`);

  const readCheck = await checkCrowdRead();
  const createCheck = await checkCrowdCreateInEmulator();
  const checks = [readCheck, createCheck];

  let failed = 0;
  for (const check of checks) {
    const icon = check.ok ? 'PASS' : 'FAIL';
    if (!check.ok) failed += 1;
    console.log(`[${icon}] ${check.name}`);
    console.log(`       ${check.detail}\n`);
  }

  if (failed) {
    process.exit(1);
  }

  console.log('Crowd feed rules audit passed.\n');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
