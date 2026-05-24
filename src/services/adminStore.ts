export const ADMIN_STORE_CHANGED_EVENT = 'crt_admin_store_changed';

export function readAdminData<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
  } catch {
    return fallback;
  }
}

export function writeAdminData<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(ADMIN_STORE_CHANGED_EVENT, { detail: { key } }));
}

export const adminStoreKeys = {
  hotels: 'crt_admin_hotels',
  packages: 'crt_admin_packages',
  pois: 'crt_admin_pois',
  vehicles: 'crt_admin_vehicles',
  affiliates: 'crt_admin_affiliates',
  settings: 'crt_admin_settings',
};
