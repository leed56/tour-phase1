import { GoogleGenAI } from '@google/genai';
import { applyCors, isRateLimited } from './_lib/security';

type ChatMessage = {
  role: 'user' | 'assistant';
  text: string;
};

type ConciergeRequest = {
  language?: string;
  message?: string;
  history?: ChatMessage[];
};

function buildPrompt(request: ConciergeRequest) {
  const language = request.language || 'en';
  const history = (request.history || [])
    .slice(-8)
    .map((item) => `${item.role.toUpperCase()}: ${item.text}`)
    .join('\n');

  return `
You are a luxury Sri Lanka tourism AI concierge for a premium travel app.

Reply language: ${language}
User latest message: ${request.message || ''}

Conversation history:
${history || 'No previous history'}

Rules:
- Give practical Sri Lanka travel advice.
- Recommend routes, POIs, hotels, chauffeurs, family-friendly and halal-friendly options when relevant.
- Keep answer concise but useful, 4 to 8 sentences maximum.
- Do not confirm real booking, final price, or availability.
- Say the booking team must verify final hotels, vehicles, tickets and timing.
`;
}

function fallbackReply(request: ConciergeRequest, reason = 'Gemini quota is temporarily unavailable') {
  const msg = (request.message || '').toLowerCase();
  const isArabic = request.language === 'ar';

  if (isArabic) {
    if (msg.includes('حلال') || msg.includes('عائل')) {
      return `${reason}. أقترح مساراً عائلياً حلالاً: كولومبو للوصول، كاندي للثقافة، نوارا إليا أو إيلا للشاي والجو البارد، ثم بنتوتا أو جالي للراحة على البحر. استخدم سيارة خاصة، أيام سفر قصيرة، وفنادق مناسبة للعائلة. يجب أن يؤكد فريق الحجز توفر الفنادق والسيارة والمطاعم.`;
    }
    if (msg.includes('سفاري') || msg.includes('شاطئ')) {
      return `${reason}. أفضل مسار فاخر: جالي أو بنتوتا للساحل، ميريسا للاسترخاء، ثم يالا أو أوداوالاوي لسفاري خاص. يمكن إضافة فيلا شاطئية، سيارة بسائق، ودليل سفاري. يجب تأكيد التوفر قبل الحجز.`;
    }
    return `${reason}. مسار فاخر مبدئي: وصول VIP إلى كولومبو، سيجيريا للتراث، كاندي للثقافة، إيلا أو نوارا إليا للشاي، ثم جالي والساحل الجنوبي. يمكن لفريق الحجز تخصيص الفنادق والسيارة حسب الميزانية.`;
  }

  if (msg.includes('halal') || msg.includes('family')) {
    return `${reason}. A strong family and halal-friendly route is Colombo arrival, Kandy culture, Nuwara Eliya or Ella tea country, then Bentota or Galle for a calm beach stay. Use a private van, shorter travel days, family-friendly hotels, and halal-friendly dining checks. The booking team should verify final hotel, vehicle and restaurant availability.`;
  }

  if (msg.includes('safari') || msg.includes('beach')) {
    return `${reason}. A good luxury coast and safari route is Galle or Bentota first, Mirissa for the south coast, then Yala or Udawalawe for a private jeep safari. Add a beach villa, chauffeur, seafood dining and wildlife guide. Final availability and safari timing should be confirmed by the booking team.`;
  }

  if (msg.includes('tea') || msg.includes('hill') || msg.includes('ella')) {
    return `${reason}. For slow hill-country luxury, plan Kandy, Hatton, Nuwara Eliya and Ella with tea bungalow stays, viewpoints, waterfalls and scenic drives. Avoid rushing because mountain roads take time. A private chauffeur and boutique stays will make the route more comfortable.`;
  }

  return `${reason}. A premium starter plan is Colombo VIP arrival, Sigiriya heritage, Kandy culture, Ella or Nuwara Eliya tea country, then Galle Fort and the south coast. Add private chauffeur, boutique hotels and flexible rest stops. Final bookings and prices should be verified by the travel team.`;
}

function isQuotaOrModelError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return message.includes('429') || message.includes('RESOURCE_EXHAUSTED') || message.includes('quota') || message.includes('not found for API version');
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

  const request = (req.body || {}) as ConciergeRequest;

  try {
    if (!request.message?.trim()) {
      res.status(400).json({ ok: false, error: 'Message is required' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(200).json({ ok: true, source: 'fallback', reply: fallbackReply(request, 'Gemini API key is not configured yet') });
      return;
    }

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: buildPrompt(request),
    });

    const reply = response.text?.trim() || fallbackReply(request, 'Gemini returned an empty answer');
    res.status(200).json({ ok: true, source: 'gemini', reply });
  } catch (error) {
    console.error('concierge-chat failed', error);
    if (isQuotaOrModelError(error)) {
      res.status(200).json({ ok: true, source: 'fallback', reply: fallbackReply(request) });
      return;
    }

    res.status(500).json({ ok: false, error: error instanceof Error ? error.message : 'Unknown error' });
  }
}
