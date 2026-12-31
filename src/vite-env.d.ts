interface ImportMetaEnv {
  readonly VITE_ADMIN_BACKEND?: string;
  readonly VITE_ADMIN_EMAIL?: string;
  readonly VITE_AI_CONCIERGE_URL?: string;
  readonly VITE_AI_ITINERARY_URL?: string;
  readonly VITE_BOOKING_INQUIRY_URL?: string;
  readonly VITE_FIREBASE_API_KEY?: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string;
  readonly VITE_FIREBASE_PROJECT_ID?: string;
  readonly VITE_FIREBASE_STORAGE_BUCKET?: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  readonly VITE_FIREBASE_APP_ID?: string;
  readonly VITE_IMAGE_STORAGE_BACKEND?: string;
  readonly VITE_ADMIN_URL?: string;
  readonly VITE_APP_ENV?: string;
  readonly VITE_FUNCTIONS_BASE_URL?: string;
  readonly VITE_FIREBASE_EMULATOR_HOST?: string;
  readonly VITE_AUTH_EMULATOR_PORT?: string;
  readonly VITE_FIRESTORE_EMULATOR_PORT?: string;
  readonly VITE_STORAGE_EMULATOR_PORT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
