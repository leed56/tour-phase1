import type { BookingRequest } from './BookingStorage';

const firebaseProjectId = 'torism-8b895';
const firestoreBaseUrl = `https://firestore.googleapis.com/v1/projects/${firebaseProjectId}/databases/(default)/documents`;

function stringValue(value?: string) {
  return { stringValue: value || '' };
}

export async function saveFirebaseBookingRequest(request: BookingRequest): Promise<boolean> {
  try {
    const response = await fetch(`${firestoreBaseUrl}/bookingRequests?documentId=${request.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          id: stringValue(request.id),
          itemId: stringValue(request.itemId),
          itemTitle: stringValue(request.itemTitle),
          category: stringValue(request.category),
          price: stringValue(request.price),
          name: stringValue(request.name),
          date: stringValue(request.date),
          travelers: stringValue(request.travelers),
          phone: stringValue(request.phone),
          note: stringValue(request.note),
          status: stringValue(request.status),
          createdAt: { timestampValue: request.createdAt },
          userId: stringValue('device_guest'),
          source: stringValue('expo-client'),
        },
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}
