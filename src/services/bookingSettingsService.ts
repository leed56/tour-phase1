import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { adminStoreKeys, readAdminData, writeAdminData } from './adminStore';
import { getFirebaseDb } from './firebase';

export type BookingSettings = {
  whatsappNumber: string;
  contactEmail: string;
  inquiryIntro: string;
  depositRules: string;
  autoReply: string;
  termsNotice: string;
  whatsappEnabled: boolean;
};

export const defaultBookingSettings: BookingSettings = {
  whatsappNumber: '94770000000',
  contactEmail: 'concierge@ceylonroyaltravels.com',
  inquiryIntro: 'Tell us your preferred date, travelers, pickup city, and any special requests.',
  depositRules: 'A refundable deposit may be requested after availability is confirmed by the concierge team.',
  autoReply: 'Thank you. Your booking inquiry has been received. A Ceylon Royal concierge will contact you shortly.',
  termsNotice: 'Final prices, availability, and cancellation terms are confirmed before payment.',
  whatsappEnabled: true,
};

const SETTINGS_COLLECTION = 'settings';
const BOOKING_SETTINGS_DOC = 'booking';

function coerceBookingSettings(value: Partial<BookingSettings> | undefined): BookingSettings {
  return {
    ...defaultBookingSettings,
    ...value,
    whatsappNumber: String(value?.whatsappNumber || defaultBookingSettings.whatsappNumber),
    contactEmail: String(value?.contactEmail || defaultBookingSettings.contactEmail),
    inquiryIntro: String(value?.inquiryIntro || defaultBookingSettings.inquiryIntro),
    depositRules: String(value?.depositRules || defaultBookingSettings.depositRules),
    autoReply: String(value?.autoReply || defaultBookingSettings.autoReply),
    termsNotice: String(value?.termsNotice || defaultBookingSettings.termsNotice),
    whatsappEnabled: typeof value?.whatsappEnabled === 'boolean' ? value.whatsappEnabled : defaultBookingSettings.whatsappEnabled,
  };
}

export function getLocalBookingSettings(): BookingSettings {
  return coerceBookingSettings(readAdminData<Partial<BookingSettings>>(adminStoreKeys.settings, defaultBookingSettings));
}

export async function getBookingSettings(): Promise<BookingSettings> {
  const localSettings = getLocalBookingSettings();
  const db = getFirebaseDb();
  if (!db) return localSettings;

  try {
    const snapshot = await getDoc(doc(db, SETTINGS_COLLECTION, BOOKING_SETTINGS_DOC));
    if (!snapshot.exists()) return localSettings;
    return coerceBookingSettings(snapshot.data() as Partial<BookingSettings>);
  } catch (error) {
    console.warn('Failed to load booking settings from Firebase', error);
    return localSettings;
  }
}

export async function saveBookingSettings(settings: BookingSettings): Promise<'firebase' | 'local-storage'> {
  const nextSettings = coerceBookingSettings(settings);
  writeAdminData(adminStoreKeys.settings, nextSettings);

  const db = getFirebaseDb();
  if (!db) return 'local-storage';

  await setDoc(doc(db, SETTINGS_COLLECTION, BOOKING_SETTINGS_DOC), {
    ...nextSettings,
    public: true,
    updatedAt: serverTimestamp(),
  }, { merge: true });

  return 'firebase';
}

export function normalizeWhatsappNumber(value: string): string {
  const digits = value.replace(/\D/g, '');
  return digits.startsWith('0') ? `94${digits.slice(1)}` : digits;
}

export function formatWhatsappNumber(value: string): string {
  const digits = normalizeWhatsappNumber(value);
  return digits ? `+${digits}` : '';
}

export function buildWhatsAppUrl(number: string, message: string): string {
  return `https://wa.me/${normalizeWhatsappNumber(number)}?text=${encodeURIComponent(message)}`;
}
