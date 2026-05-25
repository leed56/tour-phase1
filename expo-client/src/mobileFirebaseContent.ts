import type { MobileCardItem } from './publicMobileAdapters';

const firebaseProjectId = 'torism-8b895';
const firestoreBaseUrl = `https://firestore.googleapis.com/v1/projects/${firebaseProjectId}/databases/(default)/documents`;

type FirestoreValue = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  arrayValue?: { values?: FirestoreValue[] };
};

type FirestoreDocument = {
  name: string;
  fields?: Record<string, FirestoreValue>;
};

function getDocId(name: string): string {
  return name.split('/').pop() || String(Date.now());
}

function readString(fields: Record<string, FirestoreValue> | undefined, key: string, fallback = ''): string {
  const value = fields?.[key];
  return value?.stringValue || value?.integerValue || String(value?.doubleValue || '') || fallback;
}

function readNumber(fields: Record<string, FirestoreValue> | undefined, key: string, fallback = 0): number {
  const value = fields?.[key];
  if (value?.integerValue) return Number(value.integerValue);
  if (typeof value?.doubleValue === 'number') return value.doubleValue;
  if (value?.stringValue && !Number.isNaN(Number(value.stringValue))) return Number(value.stringValue);
  return fallback;
}

function readBool(fields: Record<string, FirestoreValue> | undefined, key: string): boolean {
  return Boolean(fields?.[key]?.booleanValue);
}

function readCoordinate(fields: Record<string, FirestoreValue> | undefined, primary: string, fallbackKey: string): number | undefined {
  const value = readNumber(fields, primary, Number.NaN);
  if (!Number.isNaN(value)) return value;
  const fallback = readNumber(fields, fallbackKey, Number.NaN);
  return Number.isNaN(fallback) ? undefined : fallback;
}

async function fetchPublishedCollection(collectionName: string): Promise<FirestoreDocument[]> {
  try {
    const url = `${firestoreBaseUrl}/${collectionName}`;
    const response = await fetch(url);
    if (!response.ok) return [];
    const data = await response.json();
    const documents = Array.isArray(data.documents) ? data.documents as FirestoreDocument[] : [];
    return documents.filter((doc) => readString(doc.fields, 'status', 'published') === 'published');
  } catch (error) {
    console.warn(`Firebase mobile load failed for ${collectionName}`, error);
    return [];
  }
}

function toCard(doc: FirestoreDocument, type: MobileCardItem['type']): MobileCardItem {
  const fields = doc.fields;
  const title = readString(fields, type === 'package' ? 'title' : type === 'poi' ? 'name' : 'name', 'Premium Listing');
  const location = readString(fields, 'location') || readString(fields, 'region') || readString(fields, 'category') || 'Sri Lanka';
  const subtitle = readString(fields, 'subtitle') || readString(fields, 'special') || readString(fields, 'bestFor') || location;
  const rating = readString(fields, 'rating', String(readNumber(fields, 'rating', 4.8)));
  const image = readString(fields, 'image') || readString(fields, 'imageUrl');
  const latitude = readCoordinate(fields, 'latitude', 'lat');
  const longitude = readCoordinate(fields, 'longitude', 'lng');

  return {
    id: getDocId(doc.name),
    type,
    title,
    subtitle,
    rating,
    image,
    latitude,
    longitude,
    status: 'published',
    featured: readBool(fields, 'featured'),
  };
}

export async function loadFirebaseMobileCards(type: MobileCardItem['type']): Promise<MobileCardItem[]> {
  const collection = type === 'package' ? 'packages' : type === 'poi' ? 'pois' : `${type}s`;
  const docs = await fetchPublishedCollection(collection);
  return docs.map((doc) => toCard(doc, type));
}

export async function loadFirebaseMobileInventory() {
  const [hotels, packages, vehicles, pois] = await Promise.all([
    loadFirebaseMobileCards('hotel'),
    loadFirebaseMobileCards('package'),
    loadFirebaseMobileCards('vehicle'),
    loadFirebaseMobileCards('poi'),
  ]);

  return { hotels, packages, vehicles, pois };
}
