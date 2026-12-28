export type CurrencyCode = "LKR" | "USD" | "EUR";
export type LanguageCode = "en" | "de" | "ru" | "si";

export type MapCategoryId = "heritage" | "wildlife" | "beaches" | "highlands" | "city";
export type RegionGroupId =
  | "cultural-triangle"
  | "central-highlands"
  | "east-coast"
  | "south-coast"
  | "southeast"
  | "west-coast";

export interface MapCategoryMeta {
  id: MapCategoryId;
  color: string;
  softBg: string;
  ringColor: string;
}

export const MAP_CATEGORIES: MapCategoryMeta[] = [
  { id: "heritage", color: "#D96B27", softBg: "#FDF1E8", ringColor: "rgba(217, 107, 39, 0.34)" },
  { id: "wildlife", color: "#168A5B", softBg: "#E8F6F0", ringColor: "rgba(22, 138, 91, 0.34)" },
  { id: "beaches", color: "#0E86B4", softBg: "#E7F5FA", ringColor: "rgba(14, 134, 180, 0.34)" },
  { id: "highlands", color: "#2E9E47", softBg: "#EAF7ED", ringColor: "rgba(46, 158, 71, 0.34)" },
  { id: "city", color: "#5B5BD6", softBg: "#EEEEFF", ringColor: "rgba(91, 91, 214, 0.34)" },
];

export const MAP_CATEGORY_BY_ID: Record<MapCategoryId, MapCategoryMeta> = Object.fromEntries(
  MAP_CATEGORIES.map((c) => [c.id, c])
) as Record<MapCategoryId, MapCategoryMeta>;

export const REGION_GROUPS: RegionGroupId[] = [
  "cultural-triangle",
  "central-highlands",
  "east-coast",
  "south-coast",
  "southeast",
  "west-coast",
];

export interface DestinationStop {
  id: string;
  name: string;
  landmark: string;
  region: string;
  regionGroup: RegionGroupId;
  category: MapCategoryId;
  /** Real WGS84 geographic coordinates for Leaflet map */
  lat: number;
  lng: number;
  /** Schematic coordinates on the 260x360 Sri Lanka SVG map */
  mapX: number;
  mapY: number;
  /** Approximate road distance from Colombo in km */
  kmFromColombo: number;
  /** Local image path in public/imgs/ */
  image: string;
  /** Best travel months label */
  bestSeason: string;
  /** Shows a golden special-offer star badge on the pin */
  hasSpecialOffer?: boolean;
  /** Search keywords across languages/themes */
  keywords: string[];
}

export interface RoutePreset {
  id: string;
  title: string;
  vibe: VibeId;
  stops: string[];
  nights: number;
  distanceKm: number;
  recommendedVehicle: BuilderVehicleId;
  summary: string;
}

export type VibeId = "beach" | "hill" | "wildlife" | "family";
export type BuilderVehicleId = "sedan" | "kdh" | "rosa";
export type FleetCategoryId = "scooter" | "tuk" | "car" | "kdh" | "bus";

export const CURRENCY_RATES: Record<CurrencyCode, number> = {
  LKR: 1,
  USD: 0.0033,
  EUR: 0.0031,
};

export function formatMoney(
  amountLkr: number,
  currency: CurrencyCode,
  locale: LanguageCode = "en",
  customRates?: Record<CurrencyCode, number>,
): string {
  const intlLocale =
    locale === "de"
      ? "de-DE"
      : locale === "ru"
        ? "ru-RU"
        : locale === "si"
          ? "si-LK"
          : "en-US";
  if (currency === "LKR") {
    return `LKR ${Math.round(amountLkr).toLocaleString(intlLocale)}`;
  }
  const rate = (customRates ?? CURRENCY_RATES)[currency];
  const converted = Math.round(amountLkr * rate);
  try {
    return new Intl.NumberFormat(intlLocale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(converted);
  } catch {
    return `${currency} ${converted.toLocaleString("en-US")}`;
  }
}

export const DESTINATIONS: DestinationStop[] = [
  {
    id: "sigiriya",
    name: "Sigiriya",
    landmark: "Sigiriya Rock Fortress",
    region: "Cultural Triangle",
    regionGroup: "cultural-triangle",
    category: "heritage",
    lat: 7.957,
    lng: 80.7603,
    mapX: 138,
    mapY: 122,
    kmFromColombo: 175,
    image: "/imgs/ishan-kahapola-arachchi-fQe-2x2YflU-unsplash.jpg",
    bestSeason: "Jan – Apr · Jul – Sep",
    hasSpecialOffer: true,
    keywords: ["lion rock", "unesco", "pidurangala", "dambulla", "ancient", "heritage", "cultural"],
  },
  {
    id: "trincomalee",
    name: "Trincomalee",
    landmark: "Nilaveli & Pigeon Island",
    region: "East Coast",
    regionGroup: "east-coast",
    category: "beaches",
    lat: 8.5874,
    lng: 81.2152,
    mapX: 168,
    mapY: 96,
    kmFromColombo: 265,
    image: "/imgs/sebastian-latorre-VqPOeYqzK-M-unsplash.jpg",
    bestSeason: "May – Sep",
    hasSpecialOffer: true,
    keywords: ["pigeon island", "nilaveli", "koneswaram", "snorkeling", "reef", "beach", "whales"],
  },
  {
    id: "anuradhapura",
    name: "Anuradhapura",
    landmark: "Sacred Stupas & Jaya Sri Maha Bodhi",
    region: "Cultural Triangle",
    regionGroup: "cultural-triangle",
    category: "heritage",
    lat: 8.3114,
    lng: 80.4037,
    mapX: 118,
    mapY: 102,
    kmFromColombo: 205,
    image: "/imgs/ishan-kahapola-arachchi-fQe-2x2YflU-unsplash.jpg",
    bestSeason: "Jan – Apr · Jul – Sep",
    keywords: ["stupa", "ruwanwelisaya", "bodhi", "ancient kingdom", "temple", "heritage"],
  },
  {
    id: "kandy",
    name: "Kandy",
    landmark: "Temple of the Tooth",
    region: "Central Highlands",
    regionGroup: "central-highlands",
    category: "heritage",
    lat: 7.2906,
    lng: 80.6337,
    mapX: 128,
    mapY: 184,
    kmFromColombo: 116,
    image: "/imgs/ishan-kahapola-arachchi-fQe-2x2YflU-unsplash.jpg",
    bestSeason: "Dec – Apr",
    hasSpecialOffer: true,
    keywords: ["temple of the tooth", "peradeniya", "lake", "culture", "royal", "train"],
  },
  {
    id: "nuwara-eliya",
    name: "Nuwara Eliya",
    landmark: "Tea Estates & Horton Plains",
    region: "Central Highlands",
    regionGroup: "central-highlands",
    category: "highlands",
    lat: 6.9497,
    lng: 80.7891,
    mapX: 138,
    mapY: 214,
    kmFromColombo: 168,
    image: "/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg",
    bestSeason: "Feb – May",
    keywords: ["tea", "horton plains", "little england", "gregory lake", "hills", "cool"],
  },
  {
    id: "ella",
    name: "Ella",
    landmark: "Nine Arch Bridge",
    region: "Central Highlands",
    regionGroup: "central-highlands",
    category: "highlands",
    lat: 6.8667,
    lng: 81.0466,
    mapX: 158,
    mapY: 226,
    kmFromColombo: 205,
    image: "/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg",
    bestSeason: "Jan – May",
    hasSpecialOffer: true,
    keywords: ["nine arch", "train", "little adams peak", "ella rock", "ravana", "tea", "hills"],
  },
  {
    id: "udawalawe",
    name: "Udawalawe",
    landmark: "Udawalawe Elephant Park",
    region: "Southeast",
    regionGroup: "southeast",
    category: "wildlife",
    lat: 6.4746,
    lng: 80.8987,
    mapX: 148,
    mapY: 274,
    kmFromColombo: 175,
    image: "/imgs/hlk-photography-elephants-6498609_1920.jpg",
    bestSeason: "Year-round",
    hasSpecialOffer: true,
    keywords: ["elephants", "safari", "jeep", "national park", "wildlife", "transit home"],
  },
  {
    id: "yala",
    name: "Yala",
    landmark: "Yala National Park",
    region: "Southeast",
    regionGroup: "southeast",
    category: "wildlife",
    lat: 6.3728,
    lng: 81.5185,
    mapX: 184,
    mapY: 278,
    kmFromColombo: 270,
    image: "/imgs/hlk-photography-elephants-6498609_1920.jpg",
    bestSeason: "Feb – Jul",
    hasSpecialOffer: true,
    keywords: ["leopard", "safari", "wildlife", "jeep", "sloth bear", "national park"],
  },
  {
    id: "arugam-bay",
    name: "Arugam Bay",
    landmark: "East Coast Surf Point",
    region: "East Coast",
    regionGroup: "east-coast",
    category: "beaches",
    lat: 6.8404,
    lng: 81.8368,
    mapX: 202,
    mapY: 236,
    kmFromColombo: 318,
    image: "/imgs/sebastian-latorre-VqPOeYqzK-M-unsplash.jpg",
    bestSeason: "May – Oct",
    hasSpecialOffer: true,
    keywords: ["surf", "lagoon", "kumana", "beach", "waves", "east coast"],
  },
  {
    id: "mirissa",
    name: "Mirissa",
    landmark: "Mirissa Beach & Whales",
    region: "South Coast",
    regionGroup: "south-coast",
    category: "beaches",
    lat: 5.9483,
    lng: 80.4716,
    mapX: 122,
    mapY: 318,
    kmFromColombo: 150,
    image: "/imgs/sarmat-batagov-cuZbrYoimv8-unsplash.jpg",
    bestSeason: "Nov – Apr",
    hasSpecialOffer: true,
    keywords: ["whale watching", "coconut tree hill", "beach", "weligama", "surf", "south"],
  },
  {
    id: "galle",
    name: "Galle",
    landmark: "Galle Dutch Fort",
    region: "South Coast",
    regionGroup: "south-coast",
    category: "heritage",
    lat: 6.0535,
    lng: 80.221,
    mapX: 96,
    mapY: 306,
    kmFromColombo: 126,
    image: "/imgs/sarmat-batagov-cuZbrYoimv8-unsplash.jpg",
    bestSeason: "Nov – Apr",
    keywords: ["dutch fort", "unesco", "lighthouse", "boutique", "unawatuna", "south coast"],
  },
  {
    id: "colombo",
    name: "Colombo",
    landmark: "Galle Face & Airport Hub",
    region: "West Coast",
    regionGroup: "west-coast",
    category: "city",
    lat: 6.9271,
    lng: 79.8612,
    mapX: 74,
    mapY: 222,
    kmFromColombo: 0,
    image: "/imgs/sarmat-batagov-cuZbrYoimv8-unsplash.jpg",
    bestSeason: "Year-round",
    keywords: ["airport", "bia", "galle face", "lotus tower", "city tour", "transfer"],
  },
];

export const ROUTE_PRESETS: RoutePreset[] = [
  {
    id: "misty-ella",
    title: "Misty Ella & Highlands",
    vibe: "hill",
    stops: ["colombo", "kandy", "nuwara-eliya", "ella"],
    nights: 3,
    distanceKm: 245,
    recommendedVehicle: "kdh",
    summary: "Scenic tea country loop with train-route viewpoints",
  },
  {
    id: "cultural-triangle",
    title: "Sigiriya & Cultural Triangle",
    vibe: "family",
    stops: ["colombo", "anuradhapura", "sigiriya", "kandy"],
    nights: 2,
    distanceKm: 340,
    recommendedVehicle: "sedan",
    summary: "Ancient stupas, Lion Rock fortress, cave temples, and Kandy heritage",
  },
  {
    id: "south-coast-yala",
    title: "South Coast & Yala Safari",
    vibe: "wildlife",
    stops: ["colombo", "galle", "mirissa", "yala"],
    nights: 4,
    distanceKm: 395,
    recommendedVehicle: "kdh",
    summary: "Dutch Fort, whale-watching coast, and leopard safari",
  },
  {
    id: "trincomalee-east",
    title: "Trincomalee Reef & Sigiriya",
    vibe: "beach",
    stops: ["colombo", "sigiriya", "trincomalee"],
    nights: 3,
    distanceKm: 325,
    recommendedVehicle: "sedan",
    summary: "Ancient Lion Rock paired with Pigeon Island snorkeling & Nilaveli beaches",
  },
  {
    id: "udawalawe-safari",
    title: "Ella Highlands & Udawalawe Safari",
    vibe: "wildlife",
    stops: ["colombo", "ella", "udawalawe", "mirissa"],
    nights: 3,
    distanceKm: 365,
    recommendedVehicle: "kdh",
    summary: "Nine Arch views, wild elephant 4x4 safari, and southern coast chill",
  },
  {
    id: "heritage-kandy",
    title: "Quick Kandy Express",
    vibe: "family",
    stops: ["colombo", "kandy"],
    nights: 1,
    distanceKm: 122,
    recommendedVehicle: "sedan",
    summary: "Short weekend hill-capital getaway from Colombo",
  },
  {
    id: "east-beach-escape",
    title: "Arugam Bay & East Coast Chill",
    vibe: "beach",
    stops: ["colombo", "ella", "arugam-bay"],
    nights: 4,
    distanceKm: 410,
    recommendedVehicle: "kdh",
    summary: "Laid-back surf coast paired with mountain passes",
  },
];

/** Compute approximate multi-stop itinerary distance in km from ordered stop IDs. */
export function calculateRouteDistanceKm(stopIds: string[]): number {
  if (stopIds.length === 0) return 0;
  if (stopIds.length === 1) {
    const single = DESTINATIONS.find((d) => d.id === stopIds[0]);
    return single ? Math.max(45, single.kmFromColombo) : 45;
  }
  let total = 0;
  for (let i = 0; i < stopIds.length - 1; i++) {
    const a = DESTINATIONS.find((d) => d.id === stopIds[i]);
    const b = DESTINATIONS.find((d) => d.id === stopIds[i + 1]);
    if (!a || !b) continue;
    const dx = a.mapX - b.mapX;
    const dy = a.mapY - b.mapY;
    const euclideanKm = Math.round(Math.hypot(dx, dy) * 2.35);
    total += Math.max(35, euclideanKm);
  }
  return total;
}
