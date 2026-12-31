import type { BookingRequest } from './BookingStorage';
import { createTourismBookingInquiry } from './tourismApi';

function sourceForCategory(category: string) {
  if (category === 'hotels') return 'hotel-detail';
  if (category === 'vehicles') return 'vehicle-rental';
  if (category === 'packages') return 'package-detail';
  return 'general';
}

function parseGuestCount(travelers: string) {
  const match = travelers.match(/\d+/);
  return match ? Number(match[0]) : 1;
}

/**
 * Routes booking inquiries exclusively through the verified `createBookingInquiry`
 * Cloud Function (never direct unauthenticated Firestore writes) so identity,
 * contact validation, distributed rate limits, and idempotency are enforced server-side.
 */
export async function saveFirebaseBookingRequest(request: BookingRequest): Promise<boolean> {
  const clientRequestId = (request.clientRequestId || request.id).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 128);
  const res = await createTourismBookingInquiry({
    clientRequestId,
    customerName: request.name,
    phone: request.phone,
    email: request.email || '',
    message: request.note || `${request.category} booking request for ${request.itemTitle}`,
    source: sourceForCategory(request.category),
    preferredDate: request.date,
    travelers: parseGuestCount(request.travelers),
    budget: request.price || '',
    itemId: request.itemId,
    itemTitle: request.itemTitle,
    category: request.category,
  });
  return Boolean(res?.ok);
}
