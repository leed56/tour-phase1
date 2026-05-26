import AsyncStorage from '@react-native-async-storage/async-storage';
import { saveFirebaseBookingRequest } from './mobileFirebaseBookings';

export type BookingRequest = {
  id: string;
  itemId: string;
  itemTitle: string;
  category: string;
  price?: string;
  name: string;
  date: string;
  travelers: string;
  phone: string;
  note: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
};

const KEY = 'ceylon_royal_travels_booking_requests_v1';

function parse(raw: string | null): BookingRequest[] {
  if (!raw) return [];
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

export async function loadBookingRequests(): Promise<BookingRequest[]> {
  try {
    return parse(await AsyncStorage.getItem(KEY));
  } catch (error) {
    console.warn('Failed to load booking requests', error);
    return [];
  }
}

export async function saveBookingRequest(request: Omit<BookingRequest, 'id' | 'status' | 'createdAt'>): Promise<BookingRequest> {
  const next: BookingRequest = {
    ...request,
    id: `booking-${Date.now()}`,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  try {
    const existing = await loadBookingRequests();
    await AsyncStorage.setItem(KEY, JSON.stringify([next, ...existing]));
    await saveFirebaseBookingRequest(next);
  } catch (error) {
    console.warn('Failed to save booking request', error);
  }
  return next;
}

export async function clearBookingRequests(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch (error) {
    console.warn('Failed to clear booking requests', error);
  }
}
