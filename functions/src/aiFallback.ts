export type FallbackItineraryRequest = {
  language?: string;
  days?: number;
  travelers?: number;
  budgetLevel?: string;
  interests?: string[];
  startLocation?: string;
  halalFriendly?: boolean;
  familyFriendly?: boolean;
};

export type FallbackConciergeRequest = {
  messages?: Array<{ role?: "user" | "assistant"; content?: string }>;
  message?: string;
  language?: string;
  savedPlaces?: string[];
  travelStyle?: string;
};

export type FallbackItineraryDay = {
  day: number;
  title: string;
  morning: string;
  afternoon: string;
  evening: string;
  hotelSuggestion: string;
  chauffeurNote: string;
};

export type FallbackItinerary = {
  title: string;
  summary: string;
  days: FallbackItineraryDay[];
  suggestedPois: string[];
  estimatedStyle: string;
  disclaimer: string;
};

type RouteTheme = "safari" | "beach" | "hills" | "heritage" | "halal_family" | "honeymoon" | "classic";

function detectLatestUserText(request: FallbackConciergeRequest): string {
  if (request.message?.trim()) return request.message.trim();
  const userMsgs = (request.messages || []).filter((m) => (m.role || "user") === "user" && m.content?.trim());
  return userMsgs[userMsgs.length - 1]?.content?.trim() || "Plan a luxury Sri Lanka trip";
}

function extractRequestedDays(text: string, fallbackDays = 5): number {
  const m = text.match(/\b(\d{1,2})\s*(?:-|\s)?(?:day|days|night|nights|يوم|أيام|jour|jours|tag|tage)\b/i);
  if (m) {
    const n = Number(m[1]);
    if (Number.isFinite(n) && n >= 1 && n <= 14) return n;
  }
  return fallbackDays;
}

function detectTheme(text: string, interests: string[] = [], halal?: boolean, family?: boolean): RouteTheme {
  const lower = `${text} ${interests.join(" ")}`.toLowerCase();
  if (halal || /halal|حلال|muslim|عائل|family|kids|children/.test(lower)) return "halal_family";
  if (/honeymoon|romantic|couple|villa|anniversary|شهر عسل/.test(lower)) return "honeymoon";
  if (/safari|yala|udawalawe|wilpattu|leopard|elephant|wildlife|سفاري/.test(lower)) return "safari";
  if (/beach|galle|mirissa|bentota|trinco|surf|whale|coast|شاطئ|بحر/.test(lower)) return "beach";
  if (/ella|nuwara|kandy|tea|train|hill|mountain|waterfall|شاي|جبال/.test(lower)) return "hills";
  if (/sigiriya|dambulla|anuradhapura|polonnaruwa|temple|heritage|culture|history/.test(lower)) return "heritage";
  return "classic";
}

function pickHotelStyle(budgetLevel: string | undefined, location: string): string {
  const b = (budgetLevel || "luxury").toLowerCase();
  const isUltra = b.includes("ultra");
  const isPremium = b.includes("premium") || b.includes("comfort");

  const map: Record<string, [string, string, string]> = {
    colombo: ["Shangri-La Colombo / Galle Face Hotel", "Cinnamon Grand Colombo", "Amari Colombo / Marino Beach"],
    sigiriya: ["Water Garden Sigiriya / Jetwing Vil Uyana", "Aliya Resort & Spa", "Hotel Sigiriya"],
    kandy: ["Kings Pavilion / Santani Wellness", "Earl's Regency Kandy", "Cinnamon Citadel Kandy"],
    nuwara: ["Ceylon Tea Trails (Relais & Châteaux)", "Heritance Tea Factory", "The Grand Hotel Nuwara Eliya"],
    ella: ["Nine Skies Ella / 98 Acres Resort & Spa", "EKHO Ella", "Mountain Heavens Ella"],
    yala: ["Wild Coast Tented Lodge / Chena Huts", "Jetwing Yala", "Cinnamon Wild Yala"],
    galle: ["Amangalla / Cape Weligama", "Jetwing Lighthouse Galle", "Le Grand Galle"],
    bentota: ["Taj Bentota Resort & Spa / Saman Villas", "Cinnamon Bentota Beach", "Avani Bentota"],
  };

  const tier = isUltra ? 0 : isPremium ? 2 : 1;
  return (map[location] || map.colombo)[tier];
}

function pickChauffeurNote(travelers: number, leg: string): string {
  const vehicle =
    travelers >= 6
      ? "Private luxury Toyota KDH High-Roof Van with licensed English-speaking chauffeur-guide"
      : travelers >= 4
        ? "Private luxury SUV / spacious KDH van with cold water, Wi-Fi, and flexible photo stops"
        : "Private luxury sedan or Mercedes/SUV with dedicated English-speaking chauffeur-guide";
  return `${vehicle} (${leg}).`;
}

const DAY_LIBRARY: Record<string, Omit<FallbackItineraryDay, "day" | "hotelSuggestion" | "chauffeurNote"> & { loc: string; leg: string; poi: string }> = {
  colombo: {
    loc: "colombo",
    leg: "BIA Airport → Colombo (45 min via Expressway)",
    poi: "Colombo Lotus Tower & Galle Face",
    title: "Colombo Royal Arrival & Coastal Promenade",
    morning: "VIP airport meet-and-greet at Bandaranaike International Airport with chilled king coconut welcome and expressway transfer to Colombo.",
    afternoon: "Private city discovery covering Gangaramaya Temple, Independence Square, and boutique shopping at One Galle Face or Dutch Hospital Precinct.",
    evening: "Sunset walk along Galle Face Green followed by fine Sri Lankan seafood or curated halal dining overlooking the Indian Ocean.",
  },
  sigiriya: {
    loc: "sigiriya",
    leg: "Colombo → Cultural Triangle / Sigiriya (3.5–4 hrs)",
    poi: "Sigiriya Lion Rock Fortress",
    title: "Sigiriya Lion Rock & Cultural Triangle",
    morning: "Scenic drive into the Cultural Triangle with a stop at the UNESCO Dambulla Royal Cave Temple.",
    afternoon: "Guided afternoon ascent of Sigiriya Lion Rock Fortress (or Pidurangala Rock for panoramic sunset views over the jungle canopy).",
    evening: "Relax at your nature resort with a traditional Ayurvedic spa treatment and candlelit dinner.",
  },
  kandy: {
    loc: "kandy",
    leg: "Cultural Triangle / Colombo → Kandy (2.5–3 hrs)",
    poi: "Temple of the Sacred Tooth Relic (Kandy)",
    title: "Kandy Royal Heritage & Botanical Gardens",
    morning: "Visit the Royal Botanical Gardens of Peradeniya and stroll past giant bamboo groves and the orchid conservatory.",
    afternoon: "Explore Kandy Lake, gem museum heritage showcase, and the UNESCO Temple of the Sacred Tooth Relic.",
    evening: "Private front-row seats for a Kandyan cultural dance performance followed by hill-view dining.",
  },
  nuwara: {
    loc: "nuwara",
    leg: "Kandy → Nuwara Eliya Tea Country (2.5 hrs)",
    poi: "Nuwara Eliya Tea Estates & Gregory Lake",
    title: "Nuwara Eliya Colonial Tea Highlands",
    morning: "Ascend into misty emerald tea plantations with a private estate tour and single-origin Ceylon tea tasting.",
    afternoon: "Enjoy high tea at a heritage colonial bungalow and a relaxed boat ride or lakeside walk at Gregory Lake.",
    evening: "Fireside dinner in cool mountain air at your luxury tea-country retreat.",
  },
  ella: {
    loc: "ella",
    leg: "Nanu Oya → Ella Scenic Train + Chauffeur luggage transfer",
    poi: "Nine Arch Bridge & Little Adam's Peak (Ella)",
    title: "Scenic Hill-Country Train & Nine Arch Bridge",
    morning: "Board the iconic hill-country scenic train to Ella while your chauffeur transfers your luggage directly to your resort.",
    afternoon: "Walk through lush tea trails to the Nine Arch Bridge and enjoy an easy golden-hour hike up Little Adam's Peak.",
    evening: "Unwind with panoramic Ella Gap valley views and signature highland cuisine.",
  },
  yala: {
    loc: "yala",
    leg: "Ella → Yala National Park (2.5 hrs via Ravana Falls)",
    poi: "Yala National Park Leopard Safari",
    title: "Yala National Park Private 4x4 Leopard Safari",
    morning: "Depart Ella past Ravana Falls toward Sri Lanka's premier wildlife sanctuary on the southeastern coast.",
    afternoon: "Private 4x4 tracker-guided safari in Yala National Park searching for Sri Lankan leopards, elephants, and sloth bears.",
    evening: "Luxury safari camp dinner under the stars with curated bush-dining hospitality.",
  },
  galle: {
    loc: "galle",
    leg: "Yala / South Coast → Galle Fort (2–2.5 hrs)",
    poi: "Galle Dutch Fort (UNESCO)",
    title: "Galle Dutch Fort & Southern Coast",
    morning: "Coastal drive along palm-fringed bays with an optional whale-watching excursion in Mirissa (Nov–Apr) or stilt fishermen photo stop.",
    afternoon: "Guided heritage walk inside UNESCO Galle Dutch Fort — ramparts, lighthouse, boutique galleries, and artisanal gelato.",
    evening: "Sunset cocktails or mocktails on the fort ramparts followed by coastal fine dining.",
  },
  bentota: {
    loc: "bentota",
    leg: "Galle → Bentota / Airport Expressway (1.5–2 hrs)",
    poi: "Bentota Golden Beach & Madu River Safari",
    title: "Bentota Beachfront Leisure & Departure",
    morning: "Private mangrove boat safari on the Madu River with cinnamon island visit and tranquil beachfront relaxation.",
    afternoon: "Leisurely poolside lunch, spa unwind, or curated souvenir shopping before your expressway transfer.",
    evening: "Smooth private expressway transfer to Bandaranaike International Airport (or extended beachfront stay).",
  },
};

function selectDaySequence(theme: RouteTheme, daysCount: number, startLocation?: string): string[] {
  const sequences: Record<RouteTheme, string[]> = {
    safari: ["colombo", "ella", "yala", "galle", "bentota", "kandy", "sigiriya", "nuwara"],
    beach: ["colombo", "bentota", "galle", "yala", "ella", "kandy", "nuwara", "sigiriya"],
    hills: ["colombo", "kandy", "nuwara", "ella", "galle", "bentota", "sigiriya", "yala"],
    heritage: ["colombo", "sigiriya", "kandy", "nuwara", "ella", "galle", "yala", "bentota"],
    halal_family: ["colombo", "kandy", "nuwara", "ella", "bentota", "galle", "yala", "sigiriya"],
    honeymoon: ["colombo", "sigiriya", "nuwara", "ella", "yala", "galle", "bentota", "kandy"],
    classic: ["colombo", "sigiriya", "kandy", "nuwara", "ella", "yala", "galle", "bentota"],
  };

  let seq = [...(sequences[theme] || sequences.classic)];
  const start = (startLocation || "").toLowerCase();
  if (start.includes("kandy")) seq = ["kandy", ...seq.filter((k) => k !== "kandy")];
  else if (start.includes("galle")) seq = ["galle", ...seq.filter((k) => k !== "galle")];
  else if (start.includes("ella")) seq = ["ella", ...seq.filter((k) => k !== "ella")];
  else if (start.includes("sigiriya")) seq = ["sigiriya", ...seq.filter((k) => k !== "sigiriya")];

  const out: string[] = [];
  for (let i = 0; i < daysCount; i++) {
    out.push(seq[i % seq.length]);
  }
  return out;
}

export function buildItineraryFallback(request: FallbackItineraryRequest): FallbackItinerary {
  const daysCount = Math.max(1, Math.min(14, Number(request.days) || 5));
  const travelers = Math.max(1, Number(request.travelers) || 2);
  const budget = request.budgetLevel || "luxury";
  const interests = Array.isArray(request.interests) ? request.interests : [];
  const theme = detectTheme("", interests, request.halalFriendly, request.familyFriendly);
  const seq = selectDaySequence(theme, daysCount, request.startLocation);
  const lang = (request.language || "en").toLowerCase().trim();

  const days: FallbackItineraryDay[] = seq.map((key, idx) => {
    const tpl = DAY_LIBRARY[key] || DAY_LIBRARY.colombo;
    const halalNote = request.halalFriendly ? " Halal-certified and family-friendly dining stops arranged along the route." : "";
    return {
      day: idx + 1,
      title: tpl.title,
      morning: tpl.morning,
      afternoon: tpl.afternoon,
      evening: `${tpl.evening}${halalNote}`,
      hotelSuggestion: pickHotelStyle(budget, tpl.loc),
      chauffeurNote: pickChauffeurNote(travelers, tpl.leg),
    };
  });

  const suggestedPois = Array.from(new Set(seq.map((key) => (DAY_LIBRARY[key] || DAY_LIBRARY.colombo).poi)));

  if (lang === "ar") {
    return {
      title: `برنامج سريلانكا الملكي لمدة ${daysCount} أيام`,
      summary: `مسار فاخر مصمم لـ ${travelers} مسافرين انطلاقاً من ${request.startLocation || "كولومبو"} مع سائق خاص وفنادق منتقاة بعناية.`,
      days,
      suggestedPois,
      estimatedStyle: `${budget} · سائق خاص · ${request.halalFriendly ? "مناسب للعائلات وحلال" : "تجربة فاخرة"}`,
      disclaimer: "يرجى التأكيد مع فريق الحجز للتحقق من توفر الفنادق والسيارات والأسعار النهائية.",
    };
  }

  if (lang === "fr") {
    return {
      title: `Itinéraire Royal au Sri Lanka (${daysCount} jours)`,
      summary: `Parcours sur mesure pour ${travelers} voyageurs au départ de ${request.startLocation || "Colombo"}, avec chauffeur privé et hôtels sélectionnés.`,
      days,
      suggestedPois,
      estimatedStyle: `${budget} · Chauffeur privé`,
      disclaimer: "L'équipe de réservation doit confirmer la disponibilité finale des hôtels, véhicules et tarifs.",
    };
  }

  return {
    title: `${daysCount}-Day Royal Sri Lanka Journey`,
    summary: `Tailored ${budget} itinerary for ${travelers} traveler${travelers > 1 ? "s" : ""} starting from ${request.startLocation || "Colombo"}, balancing iconic highlights, boutique stays, and private chauffeur comfort.`,
    days,
    suggestedPois,
    estimatedStyle: `${budget} · Private Chauffeur${request.halalFriendly ? " · Halal & Family Friendly" : ""}`,
    disclaimer: "Final hotel availability, private chauffeur vehicles, tickets, and pricing must be verified by our Ceylon Royal booking team.",
  };
}

export function buildConciergeFallback(request: FallbackConciergeRequest): {
  message: string;
  suggestions: string[];
} {
  const userText = detectLatestUserText(request);
  const lang = (request.language || "en").toLowerCase().trim();
  const days = extractRequestedDays(userText, 5);
  const theme = detectTheme(userText);
  const seq = selectDaySequence(theme, Math.min(days, 5));

  const routeNames: Record<string, string> = {
    colombo: "Colombo",
    sigiriya: "Sigiriya",
    kandy: "Kandy",
    nuwara: "Nuwara Eliya",
    ella: "Ella",
    yala: "Yala",
    galle: "Galle Fort",
    bentota: "Bentota",
  };
  const routeStr = Array.from(new Set(seq.map((k) => routeNames[k] || "Colombo"))).join(" → ");

  if (lang === "ar") {
    const outlines = seq
      .map((k, i) => `• اليوم ${i + 1}: ${(DAY_LIBRARY[k] || DAY_LIBRARY.colombo).title}`)
      .join("\n");
    return {
      message: [
        `أفضل مسار: ${routeStr}`,
        `البرنامج اليومي:\n${outlines}`,
        `الفنادق المقترحة: Shangri-La Colombo، Heritance Tea Factory، وTaj Bentota أو Amangalla Galle.`,
        `السائق والسيارة: سيارة خاصة فاخرة (SUV أو فان KDH للعائلات) مع سائق مرخص يتحدث الإنجليزية.`,
        `الطعام وملاحظات السفر: تتوفر مطاعم حلال وخيارات مناسبة للعائلات في كولومبو وكاندي ونوارا إليا وبنتوتا.`,
        `السلامة والطقس: احجز تذاكر القطار والسفاري مبكراً، واحتفظ بسترة خفيفة لأجواء الجبال الباردة.`,
        `ملخص العرض: يقوم فريق الحجز في Ceylon Royal بتأكيد توفر الفنادق والسيارة والأسعار النهائية.`,
      ].join("\n"),
      suggestions: ["إنشاء برنامج 7 أيام", "فنادق عائلية حلال", "طلب عرض سائق خاص"],
    };
  }

  if (lang === "fr") {
    const outlines = seq
      .map((k, i) => `• Jour ${i + 1} : ${(DAY_LIBRARY[k] || DAY_LIBRARY.colombo).title}`)
      .join("\n");
    return {
      message: [
        `Meilleur itinéraire : ${routeStr}`,
        `Programme jour par jour :\n${outlines}`,
        `Style d'hôtels : Shangri-La Colombo, Ceylon Tea Trails / 98 Acres Ella, et Amangalla ou Jetwing Lighthouse à Galle.`,
        `Chauffeur et véhicule : Berline de luxe ou van KDH spacieux avec chauffeur-guide privé anglophone.`,
        `Gastronomie et conseils : Cuisine sri-lankaise raffinée, fruits de mer frais sur la côte sud et options halal ou familiales sur demande.`,
        `Sécurité et météo : Réservez le train panoramique d'Ella à l'avance et prévoyez un vêtement léger pour les montagnes.`,
        `Résumé du devis : Notre équipe de réservation vérifie les hôtels, véhicules et tarifs définitifs avant confirmation.`,
      ].join("\n"),
      suggestions: ["Créer un itinéraire de 7 jours", "Hôtels de luxe à Galle", "Demander un chauffeur privé"],
    };
  }

  const outlines = seq
    .map((k, i) => `• Day ${i + 1}: ${(DAY_LIBRARY[k] || DAY_LIBRARY.colombo).title}`)
    .join("\n");

  const diningNote =
    theme === "halal_family"
      ? "Halal-friendly dining is widely available across Colombo, Kandy, Nuwara Eliya, and Bentota, with short family-paced driving legs."
      : "Enjoy curated Sri Lankan fine dining, fresh south-coast seafood, and high tea in the hills (halal, vegetarian, and family options available on request).";

  const safetyNote =
    theme === "safari"
      ? "Book licensed Yala 4x4 safari jeeps in advance for early-morning leopard sightings and carry sun protection."
      : "South/West coast (Galle, Bentota) shines Nov–Apr, while East coast shines May–Sep; pack a light layer for cool hill-country evenings.";

  return {
    message: [
      `Best route: ${routeStr}`,
      `Day-by-day outline:\n${outlines}`,
      `Hotel style: ${pickHotelStyle(request.travelStyle, seq[0])}, ${pickHotelStyle(request.travelStyle, seq[Math.min(2, seq.length - 1)])}, and ${pickHotelStyle(request.travelStyle, seq[seq.length - 1])}.`,
      `Chauffeur/vehicle: Private air-conditioned luxury sedan, SUV, or KDH high-roof van with dedicated English-speaking chauffeur-guide.`,
      `Dining & travel notes: ${diningNote}`,
      `Safety/weather notes: ${safetyNote}`,
      `Quote summary: Our Ceylon Royal booking team will verify live hotel availability, private chauffeur timing, tickets, and final pricing.`,
    ].join("\n"),
    suggestions: ["Generate 7-day itinerary", "Best luxury hotels in Galle", "Request private chauffeur quote"],
  };
}
