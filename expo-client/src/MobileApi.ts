export const MOBILE_API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || '';

export async function mobileGet<T>(path: string, fallback: T): Promise<T> {
  if (!MOBILE_API_BASE_URL) return fallback;
  try {
    const response = await fetch(`${MOBILE_API_BASE_URL}${path}`);
    if (!response.ok) return fallback;
    return await response.json();
  } catch (error) {
    console.warn('Mobile API GET fallback', error);
    return fallback;
  }
}

export async function mobilePost<T>(path: string, body: unknown, fallback: T): Promise<T> {
  if (!MOBILE_API_BASE_URL) return fallback;
  try {
    const response = await fetch(`${MOBILE_API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!response.ok) return fallback;
    return await response.json();
  } catch (error) {
    console.warn('Mobile API POST fallback', error);
    return fallback;
  }
}
