/**
 * Verifies Firestore crowd_posts rules are deployed (read + anonymous create).
 *
 * Usage: node scripts/verify-crowd-feed-rules.mjs
 */

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'torism-8b895';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

function fieldString(value) {
  return { stringValue: String(value) };
}

function fieldTimestamp(iso) {
  return { timestampValue: iso };
}

async function checkCrowdRead() {
  const url = `${BASE}/crowd_posts?pageSize=3`;
  const res = await fetch(url);
  const body = await res.json().catch(() => ({}));

  if (res.status === 403) {
    return {
      name: 'crowd_posts read (public)',
      ok: false,
      detail: 'PERMISSION_DENIED — deploy firestore.rules (npm run firebase:deploy-rules)',
    };
  }

  if (!res.ok) {
    return { name: 'crowd_posts read (public)', ok: false, detail: `HTTP ${res.status}` };
  }

  const count = Array.isArray(body.documents) ? body.documents.length : 0;
  return {
    name: 'crowd_posts read (public)',
    ok: true,
    detail: count ? `${count} document(s) visible` : 'Collection reachable (empty or no published posts)',
  };
}

async function checkCrowdCreate() {
  const probeId = `_qa_probe_${Date.now()}`;
  const url = `${BASE}/crowd_posts?documentId=${probeId}`;
  const body = {
    fields: {
      username: fieldString('QA Probe'),
      location: fieldString('Colombo'),
      title: fieldString('Rules probe — safe to delete'),
      tags: fieldString('#qa #probe'),
      imageUrl: fieldString(''),
      coverAssetKey: fieldString('mirissa'),
      likes: { integerValue: '0' },
      commentsCount: { integerValue: '0' },
      commentsPreview: { arrayValue: { values: [] } },
      status: fieldString('published'),
      sourceApp: fieldString('qa-probe'),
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
      name: 'crowd_posts create (anonymous)',
      ok: false,
      detail: 'PERMISSION_DENIED — deploy firestore.rules then re-run npm run seed:crowd',
    };
  }

  if (!res.ok) {
    const text = await res.text();
    return { name: 'crowd_posts create (anonymous)', ok: false, detail: `HTTP ${res.status}: ${text.slice(0, 120)}` };
  }

  return {
    name: 'crowd_posts create (anonymous)',
    ok: true,
    detail: `Probe post created (${probeId}). Delete from Firebase Console if desired.`,
  };
}

async function main() {
  console.log(`\nCrowd feed rules audit — ${PROJECT_ID}\n`);
  const checks = await Promise.all([checkCrowdRead(), checkCrowdCreate()]);

  let failed = 0;
  for (const check of checks) {
    const icon = check.ok ? 'PASS' : 'FAIL';
    if (!check.ok) failed += 1;
    console.log(`[${icon}] ${check.name}`);
    console.log(`       ${check.detail}\n`);
  }

  if (failed) {
    console.log('Fix: npm run firebase:deploy-rules');
    console.log('Then: npm run seed:crowd\n');
    process.exit(1);
  }

  console.log('Crowd feed rules OK. Seed content: npm run seed:crowd\n');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
