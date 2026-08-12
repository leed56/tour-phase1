import {
  addDoc,
  collection,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  where,
  type DocumentData,
} from 'firebase/firestore';
import type { ImageSourcePropType } from 'react-native';
import { getMobileFirebaseApp, hasMobileFirebaseConfig } from './mobileFirebaseApp';

export type CrowdFeedComment = { id?: string; user: string; text: string };

export type CrowdFeedPost = {
  id: string;
  username: string;
  location: string;
  time: string;
  image: ImageSourcePropType;
  title: string;
  tags: string;
  likes: number;
  commentsCount: number;
  comments: CrowdFeedComment[];
  isLiked?: boolean;
  source: 'live' | 'sample';
};

export type CrowdFeedLoadResult = {
  posts: CrowdFeedPost[];
  mode: 'live' | 'sample' | 'mixed';
  error?: string;
};

export type CreateCrowdPostInput = {
  username: string;
  location: string;
  title: string;
  tags: string;
  imageUrl?: string;
  coverAssetKey?: string;
};

const COLLECTION = 'crowd_posts';

const assetImages: Record<string, ImageSourcePropType> = {
  mirissa: require('../assets/home/mirissa.png'),
  sigiriya: require('../assets/home/sigiriya.png'),
  ella: require('../assets/home/ella.png'),
  yala: require('../assets/pois/yala-national-park/cover.jpg'),
};

function formatRelativeTime(value?: Timestamp | Date | string | null) {
  if (!value) return 'Recently';
  const date = value instanceof Timestamp ? value.toDate() : value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

function resolveImage(data: DocumentData): ImageSourcePropType {
  const url = typeof data.imageUrl === 'string' ? data.imageUrl.trim() : '';
  if (url) return { uri: url };
  const key = typeof data.coverAssetKey === 'string' ? data.coverAssetKey : '';
  if (key && assetImages[key]) return assetImages[key];
  return assetImages.mirissa;
}

function mapDoc(id: string, data: DocumentData): CrowdFeedPost {
  const commentsRaw = Array.isArray(data.commentsPreview) ? data.commentsPreview : [];
  const comments: CrowdFeedComment[] = commentsRaw
    .filter((item) => item && typeof item === 'object')
    .map((item, index) => ({
      id: `c-${index}`,
      user: String(item.user || 'Traveler'),
      text: String(item.text || ''),
    }));

  return {
    id,
    username: String(data.username || 'Royal Traveler'),
    location: String(data.location || 'Sri Lanka'),
    time: formatRelativeTime(data.createdAt as Timestamp | undefined),
    image: resolveImage(data),
    title: String(data.title || ''),
    tags: String(data.tags || '#srilanka'),
    likes: Number(data.likes || 0),
    commentsCount: Number(data.commentsCount ?? comments.length),
    comments,
    source: 'live',
  };
}

export async function fetchCrowdFeedPosts(max = 20): Promise<CrowdFeedLoadResult> {
  if (!hasMobileFirebaseConfig()) {
    return { posts: [], mode: 'sample', error: 'Firebase config missing' };
  }

  try {
    const app = getMobileFirebaseApp();
    const firestore = getFirestore(app);
    const postsQuery = query(
      collection(firestore, COLLECTION),
      where('status', '==', 'published'),
      orderBy('createdAt', 'desc'),
      limit(max),
    );
    const snapshot = await getDocs(postsQuery);
    const posts = snapshot.docs.map((docSnap) => mapDoc(docSnap.id, docSnap.data()));
    return { posts, mode: posts.length ? 'live' : 'sample' };
  } catch (error) {
    console.warn('Crowd feed SDK fetch failed, trying REST fallback', error);
    const restPosts = await fetchCrowdFeedPostsViaRest(max);
    if (restPosts.length) {
      return { posts: restPosts, mode: 'live' };
    }
    return {
      posts: [],
      mode: 'sample',
      error: error instanceof Error ? error.message : 'Crowd feed unavailable',
    };
  }
}

async function fetchCrowdFeedPostsViaRest(max = 20): Promise<CrowdFeedPost[]> {
  const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'torism-8b895';
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery`;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: COLLECTION }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'status' },
              op: 'EQUAL',
              value: { stringValue: 'published' },
            },
          },
          orderBy: [{ field: { fieldPath: 'createdAt' }, direction: 'DESCENDING' }],
          limit: max,
        },
      }),
    });
    if (!response.ok) return [];
    const payload = await response.json();
    const rows = Array.isArray(payload) ? payload : [];
    return rows
      .filter((row: { document?: unknown }) => row.document)
      .map((row: { document: { name: string; fields?: Record<string, unknown> } }) => {
        const id = row.document.name.split('/').pop() || '';
        const data = parseRestFields(row.document.fields || {});
        return mapDoc(id, data);
      });
  } catch {
    return [];
  }
}

function parseRestFields(fields: Record<string, unknown>): DocumentData {
  const result: DocumentData = {};
  for (const [key, value] of Object.entries(fields)) {
    const field = value as Record<string, unknown>;
    if (typeof field.stringValue === 'string') result[key] = field.stringValue;
    else if (typeof field.integerValue === 'string') result[key] = Number(field.integerValue);
    else if (typeof field.timestampValue === 'string') result[key] = field.timestampValue;
    else if (Array.isArray((field.arrayValue as { values?: unknown[] } | undefined)?.values)) {
      result[key] = ((field.arrayValue as { values: unknown[] }).values || []).map((item) => {
        const row = item as { mapValue?: { fields?: Record<string, { stringValue?: string }> } };
        const mapFields = row.mapValue?.fields;
        return {
          user: mapFields?.user?.stringValue || 'Traveler',
          text: mapFields?.text?.stringValue || '',
        };
      });
    }
  }
  return result;
}

export async function createCrowdFeedPost(input: CreateCrowdPostInput): Promise<CrowdFeedPost | null> {
  if (!hasMobileFirebaseConfig() || !input.title.trim()) return null;

  try {
    const app = getMobileFirebaseApp();
    const firestore = getFirestore(app);
    const payload = {
      username: input.username.trim() || 'Royal Traveler',
      location: input.location.trim() || 'Sri Lanka',
      title: input.title.trim(),
      tags: input.tags.trim().startsWith('#') ? input.tags.trim() : `#${input.tags.trim()}`,
      imageUrl: input.imageUrl?.trim() || '',
      coverAssetKey: input.coverAssetKey || 'mirissa',
      likes: 0,
      commentsCount: 0,
      commentsPreview: [],
      status: 'published',
      sourceApp: 'expo-client',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const ref = await addDoc(collection(firestore, COLLECTION), payload);
    return {
      id: ref.id,
      username: payload.username,
      location: payload.location,
      time: 'Just now',
      image: resolveImage(payload),
      title: payload.title,
      tags: payload.tags,
      likes: 0,
      commentsCount: 0,
      comments: [],
      isLiked: false,
      source: 'live',
    };
  } catch (error) {
    console.warn('Crowd feed create failed', error);
    return null;
  }
}

export function mergeSampleAndLive(sample: CrowdFeedPost[], live: CrowdFeedPost[]): CrowdFeedLoadResult {
  if (!live.length) return { posts: sample.map((post) => ({ ...post, source: 'sample' as const })), mode: 'sample' };
  if (!sample.length) return { posts: live, mode: 'live' };
  const liveIds = new Set(live.map((post) => post.id));
  const curated = sample.filter((post) => !liveIds.has(post.id)).map((post) => ({ ...post, source: 'sample' as const }));
  return { posts: [...live, ...curated], mode: 'mixed' };
}
