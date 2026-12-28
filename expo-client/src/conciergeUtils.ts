import type { GeneratedItinerary } from './tourismApi';
import type { MobileLanguage } from './mobileI18n';
import { createConciergeTranslator, conciergeSectionTitle, type ConciergeTranslator } from './conciergeI18n';
import { pois } from './PoiHotelVehicleData';
import { normalizeRegistryKey } from './VerifiedPoiImageRegistry';

const POI_ALIASES: Record<string, string> = {
  sigiriya: 'sigiriya-rock',
  pidurangala: 'pidurangala-rock',
  dambulla: 'dambulla-cave-temple',
  kandy: 'temple-tooth',
  'temple of the tooth': 'temple-tooth',
  galle: 'galle-fort',
  mirissa: 'mirissa-beach',
  ella: 'ella-nine-arch',
  'nine arch': 'ella-nine-arch',
  yala: 'yala-national-park',
  colombo: 'colombo-galle-face',
  nuwara: 'nuwara-eliya-lake',
  'nuwara eliya': 'nuwara-eliya-lake',
  bentota: 'bentota-beach',
  unawatuna: 'unawatuna-beach',
  polonnaruwa: 'polonnaruwa-ruins',
  anuradhapura: 'anuradhapura-sacred-city',
  horton: 'horton-plains',
  udawalawe: 'udawalawe-park',
  trincomalee: 'trincomalee-beach',
  jaffna: 'jaffna-fort',
  arugam: 'arugam-bay',
  pasikuda: 'pasikuda-beach',
  pinnawala: 'pinnawala',
  sinharaja: 'sinharaja',
  ritigala: 'ritigala',
  meemure: 'meemure',
};

export type ConciergeSection = {
  key: string;
  title: string;
  body: string;
  icon: 'map-outline' | 'calendar-outline' | 'bed-outline' | 'car-sport-outline' | 'restaurant-outline' | 'shield-checkmark-outline' | 'receipt-outline';
};

const SECTION_ICONS: Record<string, ConciergeSection['icon']> = {
  'best route': 'map-outline',
  'day-by-day outline': 'calendar-outline',
  'hotel style': 'bed-outline',
  'chauffeur/vehicle': 'car-sport-outline',
  'dining & travel notes': 'restaurant-outline',
  'halal/family notes': 'restaurant-outline',
  'safety/weather notes': 'shield-checkmark-outline',
  'quote summary': 'receipt-outline',
  'meilleur itinéraire': 'map-outline',
  'meilleur itineraire': 'map-outline',
  'programme jour par jour': 'calendar-outline',
  'itinéraire jour par jour': 'calendar-outline',
  'style d’hôtels': 'bed-outline',
  "style d'hôtels": 'bed-outline',
  'style d hotels': 'bed-outline',
  'chauffeur / véhicule': 'car-sport-outline',
  'chauffeur/véhicule': 'car-sport-outline',
  'notes gastronomie et voyage': 'restaurant-outline',
  'notes sécurité et météo': 'shield-checkmark-outline',
  'résumé du devis': 'receipt-outline',
  'resume devis': 'receipt-outline',
  'أفضل مسار': 'map-outline',
  'خطة الأيام': 'calendar-outline',
  'الفنادق': 'bed-outline',
  'السيارة والسائق': 'car-sport-outline',
  'ملاحظات حلال': 'restaurant-outline',
  'ملاحظات الأمان': 'shield-checkmark-outline',
  'ملخص طلب السعر': 'receipt-outline',
};

const KNOWN_HEADING_SPLIT_PATTERN =
  /(?<!\n)\s+(?=(?:\*\*|###\s*)?(?:Best route|Day-by-day outline|Hotel style|Chauffeur\/vehicle|Dining & travel notes|Halal\/family notes|Safety\/weather notes|Quote summary|Meilleur itin[ée]raire|Programme jour par jour|Itin[ée]raire jour par jour|Style d['’ ]h[ôo]tels|Chauffeur\s*\/\s*v[ée]hicule|Notes gastronomie et voyage|Notes s[ée]curit[ée] et m[ée]t[ée]o|R[ée]sum[ée] du devis)\s*\*{0,2}\s*:)/gi;

const DAY_INLINE_SPLIT_PATTERN = /(?<![\n•])\s+(?=(?:•\s*)?(?:Day|Jour)\s+\d+\s*[:—-])/gi;
const DAY_LINE_PATTERN = /^(?:•\s*)?(?:Day|Jour)\s+\d+\s*[:—-]/i;

function cleanMarkdown(value: string) {
  return value
    .replace(/\*\*/g, '')
    .replace(/__/g, '')
    .replace(/^#{1,4}\s*/g, '')
    .trim();
}

export function parseAssistantSections(text: string, t?: ConciergeTranslator): ConciergeSection[] {
  // Normalize inline headings and inline "Day 1: ... Day 2: ..." into separate lines
  const preSplit = text
    .replace(/\r\n/g, '\n')
    .replace(KNOWN_HEADING_SPLIT_PATTERN, '\n')
    .replace(DAY_INLINE_SPLIT_PATTERN, '\n');

  const lines = preSplit
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && line !== '•' && line !== '-' && line !== '*');
  const sections: ConciergeSection[] = [];

  for (const rawLine of lines) {
    const cleanedLine = cleanMarkdown(rawLine).replace(/^[-*]\s+/, '');
    if (!cleanedLine) continue;

    // Keep "Day 1: ..." / "Jour 1: ..." inside the current section on its own clean bullet line
    if (DAY_LINE_PATTERN.test(cleanedLine) && sections.length > 0) {
      const bulletLine = cleanedLine.startsWith('•') ? cleanedLine : `• ${cleanedLine}`;
      sections[sections.length - 1].body = sections[sections.length - 1].body
        ? `${sections[sections.length - 1].body}\n${bulletLine}`
        : bulletLine;
      continue;
    }

    const colonIndex = cleanedLine.indexOf(':');
    const candidateHeading = colonIndex > 0 ? cleanedLine.slice(0, colonIndex).replace(/^\d+\.\s*/, '').trim() : '';
    const isLikelyHeading =
      colonIndex > 0 &&
      colonIndex <= 48 &&
      !candidateHeading.includes('.') &&
      candidateHeading.split(/\s+/).length <= 6;

    if (!isLikelyHeading) {
      if (sections.length) {
        const sep = cleanedLine.startsWith('•') ? '\n' : ' ';
        sections[sections.length - 1].body = sections[sections.length - 1].body
          ? `${sections[sections.length - 1].body}${sep}${cleanedLine}`
          : cleanedLine;
      } else {
        sections.push({
          key: 'note',
          title: t ? t('concierge.section.note') : 'Royal note',
          body: cleanedLine,
          icon: 'receipt-outline',
        });
      }
      continue;
    }

    const heading = candidateHeading;
    const body = cleanedLine.slice(colonIndex + 1).trim();
    const normalized = heading.toLowerCase();
    sections.push({
      key: `${normalized}-${sections.length}`,
      title: (t && conciergeSectionTitle(t, normalized)) || (t && conciergeSectionTitle(t, heading)) || heading,
      body,
      icon: SECTION_ICONS[normalized] || SECTION_ICONS[heading] || 'receipt-outline',
    });
  }

  return sections.filter((section) => section.body.length > 0 || section.title.length > 0);
}

export function buildSavedPlanFromReply(reply: string, language: MobileLanguage): GeneratedItinerary {
  const t = createConciergeTranslator(language);
  const sections = parseAssistantSections(reply, t);
  const route = sections.find((s) => s.key.includes('route'))?.body;
  const hotels = sections.find((s) => s.key.includes('hotel'))?.body;
  const vehicle = sections.find((s) => s.key.includes('chauffeur') || s.key.includes('vehicle') || s.key.includes('السيارة'))?.body;
  const quote = sections.find((s) => s.key.includes('quote') || s.key.includes('السعر'))?.body;
  const dayOutline = sections.find((s) => s.key.includes('day-by-day') || s.key.includes('الأيام'))?.body;

  return {
    title: t('concierge.plan.title'),
    summary: route || reply.slice(0, 220),
    estimatedStyle: t('concierge.plan.style'),
    suggestedPois: extractSuggestedPois(reply),
    disclaimer: t('concierge.plan.disclaimer'),
    days: [
      {
        day: 1,
        title: t('concierge.plan.summaryTitle'),
        morning: route || sections[0]?.body || reply,
        afternoon: dayOutline || hotels || t('concierge.plan.refineAfternoon'),
        evening: quote || t('concierge.plan.quoteEvening'),
        hotelSuggestion: hotels,
        chauffeurNote: vehicle,
      },
    ],
  };
}

export function extractSuggestedPois(text: string): string[] {
  const lower = text.toLowerCase();
  return pois
    .filter((poi) => lower.includes(poi.name.toLowerCase()) || lower.includes(poi.area.toLowerCase()))
    .slice(0, 6)
    .map((poi) => poi.name);
}

export function matchPoiIdFromText(text: string): string | null {
  const lower = text.toLowerCase();

  const aliasHit = Object.entries(POI_ALIASES)
    .sort((a, b) => b[0].length - a[0].length)
    .find(([alias]) => lower.includes(alias));
  if (aliasHit) return aliasHit[1];

  const direct = pois.find((poi) => lower.includes(poi.name.toLowerCase()));
  if (direct) return direct.id;

  const tokenMatch = pois.find((poi) => {
    const tokens = poi.name.toLowerCase().split(/[^a-z0-9]+/).filter((token) => token.length > 3);
    return tokens.some((token) => lower.includes(token));
  });
  if (tokenMatch) return tokenMatch.id;

  const byArea = pois
    .filter((poi) => poi.area.length > 3 && lower.includes(poi.area.toLowerCase()))
    .sort((a, b) => b.area.length - a.area.length);
  return byArea[0]?.id ?? null;
}

export function resolveDestinationItemId(poiId: string): string {
  return normalizeRegistryKey(poiId);
}
