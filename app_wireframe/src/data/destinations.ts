export type CurrencyCode = "LKR" | "USD" | "EUR";
export type LanguageCode = "en" | "si";

export interface DestinationStop {
  id: string;
  name: string;
  landmark: string;
  region: string;
  /** Schematic coordinates on the 260x360 Sri Lanka SVG map */
  mapX: number;
  mapY: number;
  /** Approximate road distance from Colombo in km */
  kmFromColombo: number;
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

export function formatMoney(amountLkr: number, currency: CurrencyCode): string {
  if (currency === "LKR") {
    return `LKR ${Math.round(amountLkr).toLocaleString("en-US")}`;
  }
  const converted = Math.round(amountLkr * CURRENCY_RATES[currency]);
  return `${currency} ${converted.toLocaleString("en-US")}`;
}

export const DESTINATIONS: DestinationStop[] = [
  { id: "colombo", name: "Colombo", landmark: "Galle Face & Airport Hub", region: "West Coast", mapX: 74, mapY: 222, kmFromColombo: 0 },
  { id: "sigiriya", name: "Sigiriya", landmark: "Sigiriya Rock Fortress", region: "Cultural Triangle", mapX: 138, mapY: 122, kmFromColombo: 175 },
  { id: "kandy", name: "Kandy", landmark: "Temple of the Tooth", region: "Central Hills", mapX: 128, mapY: 184, kmFromColombo: 116 },
  { id: "nuwara-eliya", name: "Nuwara Eliya", landmark: "Tea Estates & Horton Plains", region: "Highlands", mapX: 138, mapY: 214, kmFromColombo: 168 },
  { id: "ella", name: "Ella", landmark: "Nine Arch Bridge", region: "Uva Highlands", mapX: 158, mapY: 226, kmFromColombo: 205 },
  { id: "yala", name: "Yala", landmark: "Yala National Park", region: "Southeast", mapX: 184, mapY: 278, kmFromColombo: 270 },
  { id: "arugam-bay", name: "Arugam Bay", landmark: "East Coast Surf Point", region: "East Coast", mapX: 202, mapY: 236, kmFromColombo: 318 },
  { id: "mirissa", name: "Mirissa", landmark: "Mirissa Beach & Whales", region: "South Coast", mapX: 122, mapY: 318, kmFromColombo: 150 },
  { id: "galle", name: "Galle", landmark: "Galle Dutch Fort", region: "Southwest Coast", mapX: 96, mapY: 306, kmFromColombo: 126 },
];

export const HERO_PINS: Record<
  "ella" | "sigiriya" | "kandy" | "mirissa",
  { id: "ella" | "sigiriya" | "kandy" | "mirissa"; label: string; presetId: string; title: string; meta: string; top: string; left: string }
> = {
  sigiriya: {
    id: "sigiriya",
    label: "Sigiriya",
    presetId: "cultural-triangle",
    title: "Colombo → Dambulla → Sigiriya",
    meta: "Cultural Route • 178 km • 3 Days / 2 Nights",
    top: "28%",
    left: "48%",
  },
  kandy: {
    id: "kandy",
    label: "Kandy",
    presetId: "heritage-kandy",
    title: "Colombo → Pinnawala → Kandy",
    meta: "Heritage Route • 122 km • 2 Days / 1 Night",
    top: "47%",
    left: "41%",
  },
  ella: {
    id: "ella",
    label: "Ella",
    presetId: "misty-ella",
    title: "Colombo → Kandy → Ella",
    meta: "Sample Route • 225 km • 4 Days / 3 Nights",
    top: "61%",
    left: "56%",
  },
  mirissa: {
    id: "mirissa",
    label: "Mirissa",
    presetId: "south-coast-yala",
    title: "Colombo → Galle → Mirissa",
    meta: "Coastal Route • 154 km • 3 Days / 2 Nights",
    top: "83%",
    left: "39%",
  },
};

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
    stops: ["colombo", "sigiriya", "kandy"],
    nights: 2,
    distanceKm: 290,
    recommendedVehicle: "sedan",
    summary: "Ancient rock fortress, cave temples, and Kandy heritage",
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
