import { addDoc, collection, doc, getDocs, orderBy, query, serverTimestamp, updateDoc } from 'firebase/firestore';
import { getFirebaseDb } from './firebase';
import { ADMIN_STORE_CHANGED_EVENT, readAdminData, writeAdminData } from './adminStore';

export type BookingInquiryStatus = 'new' | 'contacted' | 'quoted' | 'confirmed' | 'cancelled';
export type BookingInquirySource = 'whatsapp' | 'ai-concierge' | 'package-detail' | 'hotel-detail' | 'vehicle-rental' | 'general';

export interface BookingInquiry {
  id: string;
  referenceNumber?: string;
  customerName: string;
  phone: string;
  email?: string;
  message: string;
  source: BookingInquirySource;
  status: BookingInquiryStatus;
  preferredDate?: string;
  guestCount?: number;
  budget?: string;
  itemId?: string;
  itemTitle?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NewBookingInquiryInput {
  customerName: string;
  phone: string;
  email?: string;
  message: string;
  source?: BookingInquirySource;
  preferredDate?: string;
  guestCount?: number;
  budget?: string;
  itemId?: string;
  itemTitle?: string;
}

export interface BookingInquiryStats {
  total: number;
  new: number;
  contacted: number;
  quoted: number;
  confirmed: number;
  cancelled: number;
}

const LOCAL_INQUIRY_KEY = 'crt_admin_booking_inquiries';

function getInquiryBackendMode() {
  return import.meta.env.VITE_ADMIN_BACKEND === 'firebase' ? 'firebase' : 'local-storage';
}

function notifyInquiryChanged() {
  window.dispatchEvent(new CustomEvent(ADMIN_STORE_CHANGED_EVENT, { detail: { key: LOCAL_INQUIRY_KEY } }));
}

function createInquiry(input: NewBookingInquiryInput): BookingInquiry {
  const now = new Date().toISOString();
  return {
    id: `inquiry-${Date.now()}`,
    customerName: input.customerName,
    phone: input.phone,
    email: input.email,
    message: input.message,
    source: input.source || 'general',
    status: 'new',
    preferredDate: input.preferredDate,
    guestCount: input.guestCount,
    budget: input.budget,
    itemId: input.itemId,
    itemTitle: input.itemTitle,
    createdAt: now,
    updatedAt: now,
  };
}

export async function submitBookingInquiry(input: NewBookingInquiryInput): Promise<BookingInquiry> {
  const inquiry = createInquiry(input);

  if (getInquiryBackendMode() === 'firebase') {
    const db = getFirebaseDb();
    if (!db) throw new Error('Firebase Firestore is not configured.');

    const { id: _id, ...firestoreData } = inquiry;
    const docRef = await addDoc(collection(db, 'booking_inquiries'), {
      ...firestoreData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    notifyInquiryChanged();
    return { ...inquiry, id: docRef.id };
  }

  const current = readAdminData<BookingInquiry[]>(LOCAL_INQUIRY_KEY, []);
  const next = [inquiry, ...current];
  writeAdminData(LOCAL_INQUIRY_KEY, next);
  notifyInquiryChanged();
  return inquiry;
}

function toIsoString(raw: unknown): string {
  if (typeof raw === 'string' && raw) return raw;
  if (raw && typeof (raw as { toDate?: () => Date }).toDate === 'function') {
    const dt = (raw as { toDate: () => Date }).toDate();
    if (dt instanceof Date && !Number.isNaN(dt.getTime())) return dt.toISOString();
  }
  return new Date().toISOString();
}

export async function listBookingInquiries(): Promise<BookingInquiry[]> {
  if (getInquiryBackendMode() === 'firebase') {
    const db = getFirebaseDb();
    if (!db) return [];

    const snapshot = await getDocs(query(collection(db, 'booking_inquiries'), orderBy('updatedAt', 'desc')));
    return snapshot.docs.map((entry) => {
      const data = entry.data();
      return {
        id: entry.id,
        referenceNumber: data.referenceNumber ? String(data.referenceNumber) : undefined,
        customerName: String(data.customerName || ''),
        phone: String(data.phone || ''),
        email: data.email ? String(data.email) : undefined,
        message: String(data.message || ''),
        source: (data.source || 'general') as BookingInquirySource,
        status: (data.status || 'new') as BookingInquiryStatus,
        preferredDate: data.preferredDate ? String(data.preferredDate) : undefined,
        guestCount: typeof data.guestCount === 'number' ? data.guestCount : typeof data.travelers === 'number' ? data.travelers : undefined,
        budget: data.budget ? String(data.budget) : undefined,
        itemId: data.itemId ? String(data.itemId) : undefined,
        itemTitle: data.itemTitle ? String(data.itemTitle) : undefined,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  }

  return readAdminData<BookingInquiry[]>(LOCAL_INQUIRY_KEY, []);
}

export async function getBookingInquiryStats(): Promise<BookingInquiryStats> {
  const inquiries = await listBookingInquiries();
  return {
    total: inquiries.length,
    new: inquiries.filter((item) => item.status === 'new').length,
    contacted: inquiries.filter((item) => item.status === 'contacted').length,
    quoted: inquiries.filter((item) => item.status === 'quoted').length,
    confirmed: inquiries.filter((item) => item.status === 'confirmed').length,
    cancelled: inquiries.filter((item) => item.status === 'cancelled').length,
  };
}

export async function updateBookingInquiryStatus(id: string, status: BookingInquiryStatus): Promise<void> {
  if (getInquiryBackendMode() === 'firebase') {
    const db = getFirebaseDb();
    if (!db) throw new Error('Firebase Firestore is not configured.');

    await updateDoc(doc(db, 'booking_inquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
    notifyInquiryChanged();
    return;
  }

  const current = readAdminData<BookingInquiry[]>(LOCAL_INQUIRY_KEY, []);
  const now = new Date().toISOString();
  const next = current.map((item) => item.id === id ? { ...item, status, updatedAt: now } : item);
  writeAdminData(LOCAL_INQUIRY_KEY, next);
  notifyInquiryChanged();
}

export async function seedDemoBookingInquiry(): Promise<BookingInquiry> {
  return submitBookingInquiry({
    customerName: 'Demo Guest',
    phone: '+94770000000',
    email: 'guest@example.com',
    message: 'Interested in a 7-day luxury Sri Lanka tour with private vehicle, beach stay, and hill country route.',
    source: 'general',
    preferredDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    guestCount: 2,
    budget: 'USD 1,500 - 2,500',
    itemTitle: 'Luxury Sri Lanka Tour',
  });
}

export function getBookingInquiryBackendMode() {
  return getInquiryBackendMode();
}
