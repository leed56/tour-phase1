import { getAuth } from 'firebase/auth';
import { collection, doc, getDocs, getFirestore, setDoc } from 'firebase/firestore';
import { getMobileFirebaseApp, hasMobileFirebaseConfig } from './mobileFirebaseApp';

export type FirebaseItineraryStop = {
  id: string;
  title: string;
  location: string;
  category?: string;
  day?: number;
  notes?: string;
};

export type FirebaseItineraryDraft = {
  id?: string;
  userId?: string;
  title: string;
  language?: string;
  days: number;
  theme?: string;
  status?: 'draft' | 'generated' | 'saved';
  stops: FirebaseItineraryStop[];
  createdAt?: string;
  updatedAt?: string;
};

/**
 * Authenticated, UID-scoped Firestore trip persistence using `user_trips/{uid}/trips/{tripId}`.
 * Replaces the previous unauthenticated REST calls to `/itineraries`.
 */
export async function saveFirebaseItineraryDraft(draft: FirebaseItineraryDraft): Promise<string | null> {
  if (!hasMobileFirebaseConfig()) return null;
  try {
    const app = getMobileFirebaseApp();
    const uid = getAuth(app).currentUser?.uid;
    if (!uid) return null;
    const id = (draft.id || `itinerary-${Date.now()}`).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 128);
    const now = new Date().toISOString();
    const db = getFirestore(app);
    await setDoc(doc(db, 'user_trips', uid, 'trips', id), {
      userId: uid,
      title: draft.title.slice(0, 160),
      language: draft.language || 'en',
      days: [{ day: 1, title: draft.title, stops: draft.stops }],
      theme: draft.theme || 'Luxury Sri Lanka',
      status: draft.status || 'draft',
      createdAt: draft.createdAt || now,
      updatedAt: now,
    });
    return id;
  } catch (error) {
    console.warn('Firebase itinerary save failed', error);
    return null;
  }
}

export async function loadFirebaseItineraries(): Promise<FirebaseItineraryDraft[]> {
  if (!hasMobileFirebaseConfig()) return [];
  try {
    const app = getMobileFirebaseApp();
    const uid = getAuth(app).currentUser?.uid;
    if (!uid) return [];
    const db = getFirestore(app);
    const snap = await getDocs(collection(db, 'user_trips', uid, 'trips'));
    return snap.docs.map((d) => {
      const data = d.data() as any;
      const firstDayStops = Array.isArray(data.days) ? data.days.flatMap((day: any) => day?.stops || []) : [];
      return {
        id: d.id,
        userId: uid,
        title: String(data.title || 'Saved Sri Lanka trip'),
        language: String(data.language || 'en'),
        days: Array.isArray(data.days) ? data.days.length : 1,
        theme: String(data.theme || 'Luxury Sri Lanka'),
        status: (data.status || 'saved') as FirebaseItineraryDraft['status'],
        stops: firstDayStops,
        createdAt: String(data.createdAt || ''),
        updatedAt: String(data.updatedAt || ''),
      };
    });
  } catch (error) {
    console.warn('Firebase itinerary load failed', error);
    return [];
  }
}
