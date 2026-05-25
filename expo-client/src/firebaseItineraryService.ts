const firebaseProjectId = 'torism-8b895';
const firestoreBaseUrl = `https://firestore.googleapis.com/v1/projects/${firebaseProjectId}/databases/(default)/documents`;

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

type FirestoreValue = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  arrayValue?: { values?: FirestoreValue[] };
  mapValue?: { fields?: Record<string, FirestoreValue> };
};

type FirestoreDocument = {
  name: string;
  fields?: Record<string, FirestoreValue>;
};

function getDocId(name: string): string {
  return name.split('/').pop() || String(Date.now());
}

function stringValue(value = ''): FirestoreValue {
  return { stringValue: value };
}

function integerValue(value = 0): FirestoreValue {
  return { integerValue: String(value) };
}

function mapValue(fields: Record<string, FirestoreValue>): FirestoreValue {
  return { mapValue: { fields } };
}

function arrayValue(values: FirestoreValue[]): FirestoreValue {
  return { arrayValue: { values } };
}

function readString(fields: Record<string, FirestoreValue> | undefined, key: string, fallback = ''): string {
  const value = fields?.[key];
  return value?.stringValue || value?.integerValue || String(value?.doubleValue || '') || fallback;
}

function readNumber(fields: Record<string, FirestoreValue> | undefined, key: string, fallback = 0): number {
  const value = fields?.[key];
  if (value?.integerValue) return Number(value.integerValue);
  if (typeof value?.doubleValue === 'number') return value.doubleValue;
  return fallback;
}

function toFirestoreFields(draft: FirebaseItineraryDraft): Record<string, FirestoreValue> {
  const now = new Date().toISOString();
  return {
    userId: stringValue(draft.userId || 'guest'),
    title: stringValue(draft.title),
    language: stringValue(draft.language || 'en'),
    days: integerValue(draft.days),
    theme: stringValue(draft.theme || 'Luxury Sri Lanka'),
    status: stringValue(draft.status || 'draft'),
    createdAt: stringValue(draft.createdAt || now),
    updatedAt: stringValue(now),
    stops: arrayValue(
      draft.stops.map((stop, index) => mapValue({
        id: stringValue(stop.id || `stop-${index + 1}`),
        title: stringValue(stop.title),
        location: stringValue(stop.location),
        category: stringValue(stop.category || ''),
        day: integerValue(stop.day || 1),
        notes: stringValue(stop.notes || ''),
      }))
    ),
  };
}

function fromFirestoreDoc(doc: FirestoreDocument): FirebaseItineraryDraft {
  const fields = doc.fields;
  const stopsValues = fields?.stops?.arrayValue?.values || [];
  const stops = stopsValues.map((value, index) => {
    const stopFields = value.mapValue?.fields;
    return {
      id: readString(stopFields, 'id', `stop-${index + 1}`),
      title: readString(stopFields, 'title', 'Premium stop'),
      location: readString(stopFields, 'location', 'Sri Lanka'),
      category: readString(stopFields, 'category'),
      day: readNumber(stopFields, 'day', 1),
      notes: readString(stopFields, 'notes'),
    };
  });

  return {
    id: getDocId(doc.name),
    userId: readString(fields, 'userId', 'guest'),
    title: readString(fields, 'title', 'Luxury Sri Lanka itinerary'),
    language: readString(fields, 'language', 'en'),
    days: readNumber(fields, 'days', 1),
    theme: readString(fields, 'theme', 'Luxury Sri Lanka'),
    status: readString(fields, 'status', 'draft') as FirebaseItineraryDraft['status'],
    createdAt: readString(fields, 'createdAt'),
    updatedAt: readString(fields, 'updatedAt'),
    stops,
  };
}

export async function saveFirebaseItineraryDraft(draft: FirebaseItineraryDraft): Promise<string | null> {
  try {
    const id = draft.id || `itinerary-${Date.now()}`;
    const response = await fetch(`${firestoreBaseUrl}/itineraries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: toFirestoreFields({ ...draft, id }) }),
    });
    if (!response.ok) return null;
    return id;
  } catch (error) {
    console.warn('Firebase itinerary save failed', error);
    return null;
  }
}

export async function loadFirebaseItineraries(userId = 'guest'): Promise<FirebaseItineraryDraft[]> {
  try {
    const response = await fetch(`${firestoreBaseUrl}/itineraries`);
    if (!response.ok) return [];
    const data = await response.json();
    const documents = Array.isArray(data.documents) ? data.documents as FirestoreDocument[] : [];
    return documents.map(fromFirestoreDoc).filter((item) => item.userId === userId);
  } catch (error) {
    console.warn('Firebase itinerary load failed', error);
    return [];
  }
}
