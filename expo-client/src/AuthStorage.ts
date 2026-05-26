import AsyncStorage from '@react-native-async-storage/async-storage';

export type MobileUser = {
  id: string;
  name: string;
  contact: string;
  phone?: string;
  memberTier: 'Guest' | 'Premium';
};

const KEY = 'ceylon_mobile_user_v1';

export async function loadMobileUser(): Promise<MobileUser | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function saveMobileUser(user: MobileUser): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(user));
}

export async function clearMobileUser(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}

export function createPreviewUser(name: string, contact: string, phone?: string): MobileUser {
  return {
    id: `user-${Date.now()}`,
    name: name.trim() || 'Yasiru',
    contact: contact.trim() || 'yasiru@example.com',
    phone,
    memberTier: 'Premium',
  };
}
