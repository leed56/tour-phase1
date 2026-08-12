export type MobileBookingSettings = {
  whatsappNumber: string;
  contactEmail: string;
  inquiryIntro: string;
  depositRules: string;
  autoReply: string;
  termsNotice: string;
  whatsappEnabled: boolean;
};

export const defaultMobileBookingSettings: MobileBookingSettings = {
  whatsappNumber: '94770000000',
  contactEmail: 'concierge@ceylonroyaltravels.com',
  inquiryIntro: 'Tell us your preferred date, travelers, pickup city, and any special requests.',
  depositRules: 'A refundable deposit may be requested after availability is confirmed by the concierge team.',
  autoReply: 'Thank you. Your booking inquiry has been received. A Ceylon Royal concierge will contact you shortly.',
  termsNotice: 'Final prices, availability, and cancellation terms are confirmed before payment.',
  whatsappEnabled: true,
};

const firebaseProjectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'torism-8b895';
const settingsUrl = `https://firestore.googleapis.com/v1/projects/${firebaseProjectId}/databases/(default)/documents/settings/booking`;

type FirestoreValue = {
  stringValue?: string;
  booleanValue?: boolean;
};

type FirestoreDocument = {
  fields?: Record<string, FirestoreValue>;
};

function readString(fields: Record<string, FirestoreValue> | undefined, key: keyof MobileBookingSettings, fallback: string): string {
  const value = fields?.[key];
  return typeof value?.stringValue === 'string' && value.stringValue.trim() ? value.stringValue : fallback;
}

function readBool(fields: Record<string, FirestoreValue> | undefined, key: keyof MobileBookingSettings, fallback: boolean): boolean {
  const value = fields?.[key];
  return typeof value?.booleanValue === 'boolean' ? value.booleanValue : fallback;
}

function parseSettings(document: FirestoreDocument): MobileBookingSettings {
  const fields = document.fields;
  return {
    whatsappNumber: readString(fields, 'whatsappNumber', defaultMobileBookingSettings.whatsappNumber),
    contactEmail: readString(fields, 'contactEmail', defaultMobileBookingSettings.contactEmail),
    inquiryIntro: readString(fields, 'inquiryIntro', defaultMobileBookingSettings.inquiryIntro),
    depositRules: readString(fields, 'depositRules', defaultMobileBookingSettings.depositRules),
    autoReply: readString(fields, 'autoReply', defaultMobileBookingSettings.autoReply),
    termsNotice: readString(fields, 'termsNotice', defaultMobileBookingSettings.termsNotice),
    whatsappEnabled: readBool(fields, 'whatsappEnabled', defaultMobileBookingSettings.whatsappEnabled),
  };
}

export async function loadMobileBookingSettings(): Promise<MobileBookingSettings> {
  try {
    const response = await fetch(settingsUrl);
    if (!response.ok) return defaultMobileBookingSettings;
    return parseSettings(await response.json() as FirestoreDocument);
  } catch (error) {
    console.warn('Failed to load mobile booking settings', error);
    return defaultMobileBookingSettings;
  }
}

export function normalizeMobileWhatsappNumber(value: string): string {
  const digits = value.replace(/\D/g, '');
  return digits.startsWith('0') ? `94${digits.slice(1)}` : digits;
}

export function formatMobileWhatsappNumber(value: string): string {
  const digits = normalizeMobileWhatsappNumber(value);
  return digits ? `+${digits}` : '';
}

export function buildMobileWhatsAppUrl(number: string, message: string): string {
  return `https://wa.me/${normalizeMobileWhatsappNumber(number)}?text=${encodeURIComponent(message)}`;
}
