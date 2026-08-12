import { applyCors, isRateLimited } from './_lib/security';

type BookingInquiry = {
  customerName?: string;
  phone?: string;
  email?: string;
  itemId?: string;
  itemType?: string;
  title?: string;
  travelDate?: string;
  travelers?: number;
  notes?: string;
  source?: string;
};

function cleanText(value: unknown, fallback = '') {
  return typeof value === 'string' ? value.trim().slice(0, 500) : fallback;
}

function cleanNumber(value: unknown, fallback = 1) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export default async function handler(req: any, res: any) {
  applyCors(req, res);

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Use POST' });
    return;
  }

  if (isRateLimited(req)) {
    res.status(429).json({ ok: false, error: 'Too many requests, please try again shortly.' });
    return;
  }

  try {
    const body = (req.body || {}) as BookingInquiry;
    const inquiry = {
      id: `booking-${Date.now()}`,
      status: 'new',
      customerName: cleanText(body.customerName, 'Guest Traveler'),
      phone: cleanText(body.phone),
      email: cleanText(body.email),
      itemId: cleanText(body.itemId),
      itemType: cleanText(body.itemType),
      title: cleanText(body.title, 'Tourism inquiry'),
      travelDate: cleanText(body.travelDate),
      travelers: cleanNumber(body.travelers, 1),
      notes: cleanText(body.notes),
      source: cleanText(body.source, 'tourism_super_app'),
      createdAt: new Date().toISOString(),
    };

    // Free-plan safe foundation: this endpoint validates and normalizes the inquiry.
    // Next step can store it in Firestore via client-approved rules, Vercel KV, or email/WhatsApp notification.
    res.status(200).json({ ok: true, bookingId: inquiry.id, inquiry });
  } catch (error) {
    console.error('create-booking failed', error);
    res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
