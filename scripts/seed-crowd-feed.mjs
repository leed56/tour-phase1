/**
 * Seed published crowd feed posts into Firestore.
 * Requires firestore.rules deployed with crowd_posts create allowed.
 *
 * Usage: node scripts/seed-crowd-feed.mjs
 */

const projectId = process.env.FIREBASE_PROJECT_ID || 'torism-8b895';
const base = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;

const posts = [
  {
    id: 'seed-mirissa-sunset',
    username: 'TravelWithSarah',
    location: 'Mirissa Beach, Southern Province',
    title: 'Watching the sky turn into liquid gold over Mirissa!',
    tags: '#srilanka #mirissa #sunset #beachlife',
    coverAssetKey: 'mirissa',
  },
  {
    id: 'seed-sigiriya-sunrise',
    username: 'MaxHeritage',
    location: 'Sigiriya Rock Fortress, Central Province',
    title: 'Climbed the 1,200 steps at sunrise — UNESCO views that stop you mid-step.',
    tags: '#sigiriya #unesco #heritage #wanderlust',
    coverAssetKey: 'sigiriya',
  },
  {
    id: 'seed-ella-train',
    username: 'AriaInMist',
    location: 'Nine Arch Bridge, Ella',
    title: 'Caught the blue train crossing Nine Arch Bridge as mist rolled in.',
    tags: '#ella #ninearchbridge #srilankatrains',
    coverAssetKey: 'ella',
  },
  {
    id: 'seed-yala-leopard',
    username: 'OliverSafaris',
    location: 'Yala National Park, Southern Province',
    title: 'Incredible luck — leopard resting on a tree limb before sunset.',
    tags: '#yala #safari #leopard #wildlife',
    coverAssetKey: 'yala',
  },
];

function fieldString(value) {
  return { stringValue: String(value) };
}

function fieldInt(value) {
  return { integerValue: String(value) };
}

function fieldTimestamp(iso) {
  return { timestampValue: iso };
}

async function upsertPost(post) {
  const url = `${base}/crowd_posts/${post.id}`;
  const body = {
    fields: {
      username: fieldString(post.username),
      location: fieldString(post.location),
      title: fieldString(post.title),
      tags: fieldString(post.tags),
      coverAssetKey: fieldString(post.coverAssetKey),
      imageUrl: fieldString(''),
      likes: fieldInt(0),
      commentsCount: fieldInt(0),
      commentsPreview: { arrayValue: { values: [] } },
      status: fieldString('published'),
      sourceApp: fieldString('seed-script'),
      createdAt: fieldTimestamp(new Date().toISOString()),
      updatedAt: fieldTimestamp(new Date().toISOString()),
    },
  };

  const response = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const createResponse = await fetch(`${base}/crowd_posts?documentId=${post.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!createResponse.ok) {
      const text = await createResponse.text();
      throw new Error(`${post.id}: ${createResponse.status} ${text}`);
    }
    return 'created';
  }
  return 'updated';
}

async function main() {
  console.log(`Seeding crowd feed to ${projectId}...`);
  for (const post of posts) {
    const result = await upsertPost(post);
    console.log(`  ${result}: ${post.id}`);
  }
  console.log('Done. Deploy firestore.rules if writes failed with permission denied.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
