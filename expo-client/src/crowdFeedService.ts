import { getAuth } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  type DocumentData,
} from 'firebase/firestore';
import type { ImageSourcePropType } from 'react-native';
import { getMobileFirebaseApp, hasMobileFirebaseConfig } from './mobileFirebaseApp';

export type CrowdFeedComment = { id?: string; authorHash?: string; user: string; text: string };

export type CrowdFeedPost = {
  id: string;
  authorId: string;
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

function formatRelativeTime(value?: Timestamp | Date | string | null, language = 'en') {
  const isFr = language === 'fr';
  if (!value) return isFr ? 'Récemment' : 'Recently';
  const date = value instanceof Timestamp ? value.toDate() : value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return isFr ? 'Récemment' : 'Recently';
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return isFr ? 'À l’instant' : 'Just now';
  if (minutes < 60) return isFr ? `Il y a ${minutes} min` : `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return isFr ? `Il y a ${hours} h` : `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return isFr ? `Il y a ${days} j` : `${days}d ago`;
  return date.toLocaleDateString();
}

export function isQaTestPost(data: { id?: string; username?: string; title?: string; tags?: string; isQaTest?: boolean; isTest?: boolean }): boolean {
  if (data.isQaTest === true || data.isTest === true) return true;
  const username = (data.username || '').trim().toLowerCase();
  const title = (data.title || '').trim().toLowerCase();
  const tags = (data.tags || '').trim().toLowerCase();
  if (username === 'qa probe' || username.startsWith('qa ')) return true;
  if (title.includes('rules probe') || title.includes('safe to delete')) return true;
  if (/(^|\s)#qa(\s|$)/i.test(tags) && /(^|\s)#probe(\s|$)/i.test(tags)) return true;
  return false;
}

function resolveImage(data: DocumentData): ImageSourcePropType {
  const url = typeof data.imageUrl === 'string' ? data.imageUrl.trim() : '';
  if (url) return { uri: url };
  const key = typeof data.coverAssetKey === 'string' ? data.coverAssetKey : '';
  if (key && assetImages[key]) return assetImages[key];
  return assetImages.mirissa;
}

function mapDoc(id: string, data: DocumentData, language = 'en'): CrowdFeedPost {
  const commentsRaw = Array.isArray(data.commentsPreview) ? data.commentsPreview : [];
  const comments: CrowdFeedComment[] = commentsRaw
    .filter((item) => item && typeof item === 'object')
    .map((item, index) => ({
      id: `c-${index}`,
      user: String(item.user || 'Traveler'),
      text: String(item.text || ''),
    }));

  const username = String(data.username || 'Royal Traveler');
  const rawAuthorId = typeof data.authorId === 'string' && /^[A-Za-z0-9_-]{3,128}$/.test(data.authorId.trim())
    ? data.authorId.trim()
    : `author_${safeFollowDocId(username)}`;

  return {
    id,
    authorId: rawAuthorId,
    username,
    location: String(data.location || 'Sri Lanka'),
    time: formatRelativeTime(data.createdAt as Timestamp | undefined, language),
    image: resolveImage(data),
    title: String(data.title || ''),
    tags: String(data.tags || '#srilanka'),
    likes: Number(data.likes || 0),
    commentsCount: Number(data.commentsCount ?? comments.length),
    comments,
    source: 'live',
  };
}

export async function fetchCrowdFeedPosts(
  max = 20,
  options?: { includeTestPosts?: boolean; language?: string },
): Promise<CrowdFeedLoadResult> {
  const includeTestPosts = options?.includeTestPosts === true;
  const language = options?.language || 'en';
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
    const posts = snapshot.docs
      .filter((docSnap) => includeTestPosts || !isQaTestPost({ id: docSnap.id, ...(docSnap.data() as Record<string, unknown>) }))
      .map((docSnap) => mapDoc(docSnap.id, docSnap.data(), language));
    return { posts, mode: posts.length ? 'live' : 'sample' };
  } catch (error) {
    console.warn('Crowd feed SDK fetch failed, trying REST fallback', error);
    const restPosts = await fetchCrowdFeedPostsViaRest(max, includeTestPosts, language);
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

async function fetchCrowdFeedPostsViaRest(max = 20, includeTestPosts = false, language = 'en'): Promise<CrowdFeedPost[]> {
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
        return { id, data };
      })
      .filter(({ id, data }) => includeTestPosts || !isQaTestPost({ id, ...(data as Record<string, unknown>) }))
      .map(({ id, data }) => mapDoc(id, data, language));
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

  const contentCheck = validateCrowdContent(input.title);
  if (!contentCheck.ok) {
    console.warn('Crowd feed post rejected by content filter:', contentCheck.reason);
    return null;
  }

  try {
    const app = getMobileFirebaseApp();
    const firestore = getFirestore(app);
    const authed = getAuthenticatedCrowdUser();
    if (!authed?.uid) {
      console.warn('Crowd feed create requires authenticated Firebase UID');
      return null;
    }
    const authorId = authed.uid;
    const authorHash = await hashAuthorUid(authorId);
    const cleanImage = input.imageUrl?.trim() || '';
    const safeImageUrl = cleanImage.startsWith('https://') ? cleanImage.slice(0, 2000) : '';
    const payload = {
      authorId,
      authorHash,
      username: (input.username.trim() || authed.displayName || 'Royal Traveler').slice(0, 60),
      location: (input.location.trim() || 'Sri Lanka').slice(0, 120),
      title: input.title.trim().slice(0, 500),
      tags: (input.tags.trim().startsWith('#') ? input.tags.trim() : `#${input.tags.trim()}`).slice(0, 200),
      imageUrl: safeImageUrl,
      coverAssetKey: (input.coverAssetKey || 'mirissa').slice(0, 100),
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
      authorId,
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

export type CrowdReportReason = 'spam' | 'harassment' | 'inappropriate' | 'misleading' | 'scam' | 'other';

const BLOCKED_SPAM_PATTERNS = [
  /https?:\/\/\S+.*https?:\/\/\S+/i, // multiple raw links
  /(.)\1{9,}/, // repeated character flood
  /\b(crypto giveaway|free bitcoin|whatsapp me for money|casino bonus|telegram\.me)\b/i,
];

export function validateCrowdContent(text: string): { ok: boolean; reason?: string } {
  const trimmed = (text || '').trim();
  if (!trimmed) return { ok: false, reason: 'EMPTY_CONTENT' };
  if (trimmed.length > 500) return { ok: false, reason: 'TOO_LONG' };
  for (const pat of BLOCKED_SPAM_PATTERNS) {
    if (pat.test(trimmed)) return { ok: false, reason: 'SPAM_FILTERED' };
  }
  return { ok: true };
}

/**
 * Submits a real server-persisted UGC moderation report to `crowd_reports`.
 */
export async function reportCrowdContentRemote(input: {
  targetType: 'post' | 'comment' | 'user';
  targetId: string;
  parentPostId?: string;
  reason: CrowdReportReason;
  details?: string;
}): Promise<RemoteWriteResult> {
  const authed = getAuthenticatedCrowdUser();
  if (!authed) return { ok: false, error: 'Please sign in to submit a report.' };
  try {
    const firestore = getFirestore(getMobileFirebaseApp());
    await addDoc(collection(firestore, 'crowd_reports'), {
      reporterUid: authed.uid,
      targetType: input.targetType,
      targetId: safeFollowDocId(input.targetId),
      parentPostId: input.parentPostId ? safeFollowDocId(input.parentPostId) : '',
      reason: input.reason,
      details: (input.details || '').trim().slice(0, 500),
      status: 'open',
      createdAt: serverTimestamp(),
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Unable to submit report' };
  }
}

export async function fetchBlockedAuthorsRemote(): Promise<{ ok: boolean; targetIds: string[] }> {
  const authed = getAuthenticatedCrowdUser();
  if (!authed) return { ok: false, targetIds: [] };
  try {
    const firestore = getFirestore(getMobileFirebaseApp());
    const snap = await getDocs(collection(firestore, 'crowd_blocks', authed.uid, 'blocked'));
    return { ok: true, targetIds: snap.docs.map((d) => String(d.data()?.targetId || d.id || '')).filter(Boolean) };
  } catch {
    return { ok: false, targetIds: [] };
  }
}

export async function toggleBlockAuthorRemote(targetId: string, block: boolean): Promise<RemoteWriteResult> {
  const authed = getAuthenticatedCrowdUser();
  if (!authed || !targetId.trim()) return { ok: false, error: 'Not signed in' };
  const cleanTarget = safeFollowDocId(targetId);
  if (cleanTarget === authed.uid) return { ok: false, error: 'Cannot block yourself' };
  try {
    const firestore = getFirestore(getMobileFirebaseApp());
    const ref = doc(firestore, 'crowd_blocks', authed.uid, 'blocked', cleanTarget);
    if (block) {
      await setDoc(ref, { targetId: cleanTarget, createdAt: serverTimestamp() });
    } else {
      await deleteDoc(ref);
    }
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Unable to sync block' };
  }
}

export function mergeSampleAndLive(sample: CrowdFeedPost[], live: CrowdFeedPost[]): CrowdFeedLoadResult {
  if (!live.length) return { posts: sample.map((post) => ({ ...post, source: 'sample' as const })), mode: 'sample' };
  if (!sample.length) return { posts: live, mode: 'live' };
  const liveIds = new Set(live.map((post) => post.id));
  const curated = sample.filter((post) => !liveIds.has(post.id)).map((post) => ({ ...post, source: 'sample' as const }));
  return { posts: [...live, ...curated], mode: 'mixed' };
}

export function getAuthenticatedCrowdUser(): { uid: string; displayName: string } | null {
  if (!hasMobileFirebaseConfig()) return null;
  try {
    const auth = getAuth(getMobileFirebaseApp());
    const user = auth.currentUser;
    if (!user?.uid) return null;
    const displayName = user.displayName || user.email?.split('@')[0] || 'Royal Traveler';
    return { uid: user.uid, displayName };
  } catch {
    return null;
  }
}

function safeFollowDocId(value: string) {
  return value.trim().replace(/[^A-Za-z0-9_-]+/g, '_').slice(0, 128) || 'traveler';
}

// Pure-JS SHA-256 fallback for environments without SubtleCrypto, matching
// Firestore Rules `hashing.sha256(request.auth.uid.toUtf8()).toHexString()`.
function sha256HexSync(ascii: string): string {
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const bytes: number[] = [];
  for (let i = 0; i < ascii.length; i++) {
    const code = ascii.charCodeAt(i);
    if (code < 0x80) bytes.push(code);
    else if (code < 0x800) bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    else bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
  }
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while ((bytes.length % 64) !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) bytes.push((bitLen / Math.pow(2, i * 8)) & 0xff);

  let [h0, h1, h2, h3, h4, h5, h6, h7] = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));
  const w = new Array<number>(64);
  for (let i = 0; i < bytes.length; i += 64) {
    for (let j = 0; j < 16; j++) {
      w[j] = ((bytes[i + j * 4] << 24) | (bytes[i + j * 4 + 1] << 16) | (bytes[i + j * 4 + 2] << 8) | bytes[i + j * 4 + 3]) >>> 0;
    }
    for (let j = 16; j < 64; j++) {
      const s0 = rotr(7, w[j - 15]) ^ rotr(18, w[j - 15]) ^ (w[j - 15] >>> 3);
      const s1 = rotr(17, w[j - 2]) ^ rotr(19, w[j - 2]) ^ (w[j - 2] >>> 10);
      w[j] = (w[j - 16] + s0 + w[j - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = [h0, h1, h2, h3, h4, h5, h6, h7];
    for (let j = 0; j < 64; j++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[j] + w[j]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7].map((v) => v.toString(16).padStart(8, '0')).join('');
}

export async function hashAuthorUid(uid: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(uid));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    /* fallback to pure-JS implementation */
  }
  return sha256HexSync(uid);
}

export type RemotePostEngagement = {
  userLiked: boolean;
  comments: CrowdFeedComment[];
};

export type RemoteEngagementResult = {
  ok: boolean;
  byPost: Record<string, RemotePostEngagement>;
};

export async function fetchPostEngagementRemote(postIds: string[]): Promise<RemoteEngagementResult> {
  if (!hasMobileFirebaseConfig() || !postIds.length) return { ok: false, byPost: {} };
  const authed = getAuthenticatedCrowdUser();
  try {
    const firestore = getFirestore(getMobileFirebaseApp());
    let anySuccess = false;
    const entries = await Promise.all(
      postIds.map(async (postId) => {
        try {
          const [likeDoc, commentsSnap] = await Promise.all([
            authed ? getDoc(doc(firestore, COLLECTION, postId, 'likes', authed.uid)) : Promise.resolve(null),
            getDocs(query(collection(firestore, COLLECTION, postId, 'comments'), orderBy('createdAt', 'asc'), limit(50))),
          ]);
          anySuccess = true;
          const userLiked = Boolean(likeDoc && likeDoc.exists());
          const comments: CrowdFeedComment[] = commentsSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              authorHash: typeof data.authorHash === 'string' ? data.authorHash : undefined,
              user: String(data.user || 'Traveler'),
              text: String(data.text || ''),
            };
          });
          return [postId, { userLiked, comments }] as const;
        } catch {
          return null;
        }
      }),
    );
    const valid = entries.filter((e): e is readonly [string, RemotePostEngagement] => Boolean(e));
    return { ok: anySuccess, byPost: Object.fromEntries(valid) };
  } catch {
    return { ok: false, byPost: {} };
  }
}

export type RemoteWriteResult = { ok: boolean; error?: string };

export async function toggleCrowdLikeRemote(postId: string, like: boolean): Promise<RemoteWriteResult> {
  const authed = getAuthenticatedCrowdUser();
  if (!authed) return { ok: false, error: 'Not signed in' };
  try {
    const firestore = getFirestore(getMobileFirebaseApp());
    const ref = doc(firestore, COLLECTION, postId, 'likes', authed.uid);
    if (like) {
      await setDoc(ref, { createdAt: serverTimestamp() });
    } else {
      await deleteDoc(ref);
    }
    return { ok: true };
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unable to sync like';
    console.warn('Remote like sync failed', error);
    return { ok: false, error: msg };
  }
}

export async function addCrowdCommentRemote(
  postId: string,
  displayName: string,
  text: string,
): Promise<{ ok: boolean; comment?: CrowdFeedComment; error?: string }> {
  const authed = getAuthenticatedCrowdUser();
  if (!authed || !text.trim()) return { ok: false, error: 'Not signed in' };
  try {
    const firestore = getFirestore(getMobileFirebaseApp());
    const userLabel = (displayName || authed.displayName).trim().slice(0, 60) || 'Royal Traveler';
    const cleanComment = text.trim().slice(0, 500);
    const authorHash = await hashAuthorUid(authed.uid);
    const ref = await addDoc(collection(firestore, COLLECTION, postId, 'comments'), {
      authorHash,
      user: userLabel,
      text: cleanComment,
      createdAt: serverTimestamp(),
    });
    return { ok: true, comment: { id: ref.id, authorHash, user: userLabel, text: cleanComment } };
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unable to sync comment';
    console.warn('Remote comment sync failed', error);
    return { ok: false, error: msg };
  }
}

export async function fetchUserFollowsRemote(): Promise<{ ok: boolean; targetUids: string[] }> {
  const authed = getAuthenticatedCrowdUser();
  if (!authed) return { ok: false, targetUids: [] };
  try {
    const firestore = getFirestore(getMobileFirebaseApp());
    const snap = await getDocs(collection(firestore, 'crowd_follows', authed.uid, 'following'));
    const targetUids = snap.docs
      .map((d) => String(d.data()?.targetUid || d.id || ''))
      .filter(Boolean);
    return { ok: true, targetUids };
  } catch {
    return { ok: false, targetUids: [] };
  }
}

export async function toggleUserFollowRemote(targetUid: string, follow: boolean): Promise<RemoteWriteResult> {
  const authed = getAuthenticatedCrowdUser();
  if (!authed || !targetUid.trim()) return { ok: false, error: 'Not signed in' };
  const cleanTarget = safeFollowDocId(targetUid);
  if (cleanTarget === authed.uid) return { ok: false, error: 'Cannot follow yourself' };
  try {
    const firestore = getFirestore(getMobileFirebaseApp());
    const ref = doc(firestore, 'crowd_follows', authed.uid, 'following', cleanTarget);
    if (follow) {
      await setDoc(ref, {
        targetUid: cleanTarget,
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
    return { ok: true };
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unable to sync follow';
    console.warn('Remote follow sync failed', error);
    return { ok: false, error: msg };
  }
}
