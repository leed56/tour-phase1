import type { BookingRequest } from './BookingStorage';
import { getAuth } from 'firebase/auth';
import { doc, getFirestore, serverTimestamp, setDoc, Timestamp } from 'firebase/firestore';
import { getMobileFirebaseApp, hasMobileFirebaseConfig } from './mobileFirebaseApp';

const BOOKING_INQUIRIES_COLLECTION = 'booking_inquiries';

function sourceForCategory(category: string) {
  if (category === 'hotels') return 'hotel-detail';
  if (category === 'vehicles') return 'vehicle-rental';
  if (category === 'packages') return 'package-detail';
  return 'general';
}

function parseGuestCount(travelers: string) {
  const match = travelers.match(/\d+/);
  return match ? Number(match[0]) : null;
}

export async function saveFirebaseBookingRequest(request: BookingRequest): Promise<boolean> {
  if (!hasMobileFirebaseConfig()) return false;

  try {
    const app = getMobileFirebaseApp();
    const authUser = getAuth(app).currentUser;
    const guestCount = parseGuestCount(request.travelers);
    const message = request.note || `${request.category} booking request for ${request.itemTitle}`;

    await setDoc(doc(getFirestore(app), BOOKING_INQUIRIES_COLLECTION, request.id), {
      customerName: request.name,
      phone: request.phone,
      email: authUser?.email || '',
      message,
      source: sourceForCategory(request.category),
      status: 'new',
      preferredDate: request.date,
      guestCount,
      budget: request.price || '',
      itemId: request.itemId,
      itemTitle: request.itemTitle,
      mobileBookingId: request.id,
      category: request.category,
      price: request.price || '',
      travelers: request.travelers,
      note: request.note,
      mobileStatus: request.status,
      createdAt: Timestamp.fromDate(new Date(request.createdAt)),
      updatedAt: serverTimestamp(),
      userId: authUser?.uid || 'device_guest',
      userEmail: authUser?.email || '',
      sourceApp: 'expo-client',
    }, { merge: false });

    return true;
  } catch (error) {
    console.warn('Failed to save Firebase booking request', error);
    return false;
  }
}
