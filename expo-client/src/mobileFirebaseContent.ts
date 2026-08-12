import type { MobileCardItem } from './publicMobileAdapters';

const firebaseProjectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'torism-8b895';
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

type FirestoreRunQueryRow = {
  document?: FirestoreDocument;
};

type MobileInventoryDiagnostics = {
  projectId: string;
  loadedAt: string;
  status: 'ok' | 'partial' | 'empty' | 'error';
  counts: {
    hotels: number;
    packages: number;
    vehicles: number;
    pois: number;
  };
  errors: string[];
};

function getDocId(name: string): string {
  return name.split('/').pop() || String(Date.now());
}

function readString(fields: Record<string, FirestoreValue> | undefined, key: string, fallback = ''): string {
  const value = fields?.[key];
  if (!value) return fallback;
  if (typeof value.stringValue === 'string') return value.stringValue;
  if (typeof value.integerValue === 'string') return value.integerValue;
  if (typeof value.doubleValue === 'number') return String(value.doubleValue);
  if (typeof value.booleanValue === 'boolean') return String(value.booleanValue);
  return fallback;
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

async function fetchPublishedCollection(collectionName: string): Promise<{ docs: FirestoreDocument[]; error?: string }> {
  try {
    const response = await fetch(`${firestoreBaseUrl}:runQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: collectionName }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'status' },
              op: 'EQUAL',
              value: { stringValue: 'published' },
            },
          },
        },
      }),
    });
    if (!response.ok) {
      return { docs: [], error: `${collectionName}: HTTP ${response.status}` };
    }
    const rows = await response.json() as FirestoreRunQueryRow[];
    const documents = Array.isArray(rows)
      ? rows.map((row) => row.document).filter((doc): doc is FirestoreDocument => Boolean(doc))
      : [];
    return { docs: documents };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`Firebase mobile load failed for ${collectionName}`, error);
    return { docs: [], error: `${collectionName}: ${message}` };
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
    source: 'firebase',
    status: 'published',
    featured: readBool(fields, 'featured'),
  };
}

export async function loadFirebaseMobileCards(type: MobileCardItem['type']): Promise<{ cards: MobileCardItem[]; error?: string }> {
  const collection = type === 'package' ? 'packages' : type === 'poi' ? 'pois' : `${type}s`;
  const result = await fetchPublishedCollection(collection);
  return { cards: result.docs.map((doc) => toCard(doc, type)), error: result.error };
}

export async function loadFirebaseMobileInventory() {
  const [hotelsResult, packagesResult, vehiclesResult, poisResult] = await Promise.all([
    loadFirebaseMobileCards('hotel'),
    loadFirebaseMobileCards('package'),
    loadFirebaseMobileCards('vehicle'),
    loadFirebaseMobileCards('poi'),
  ]);

  const errors = [hotelsResult.error, packagesResult.error, vehiclesResult.error, poisResult.error].filter(Boolean) as string[];
  const inventory = {
    hotels: hotelsResult.cards,
    packages: packagesResult.cards,
    vehicles: vehiclesResult.cards,
    pois: poisResult.cards,
  };
  const total = inventory.hotels.length + inventory.packages.length + inventory.vehicles.length + inventory.pois.length;
  const diagnostics: MobileInventoryDiagnostics = {
    projectId: firebaseProjectId,
    loadedAt: new Date().toISOString(),
    status: errors.length ? (total ? 'partial' : 'error') : (total ? 'ok' : 'empty'),
    counts: {
      hotels: inventory.hotels.length,
      packages: inventory.packages.length,
      vehicles: inventory.vehicles.length,
      pois: inventory.pois.length,
    },
    errors,
  };

  return { ...inventory, diagnostics };
}

export type { MobileInventoryDiagnostics };
