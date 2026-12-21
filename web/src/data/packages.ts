import type { BuilderVehicleId, VibeId } from "./destinations";

export interface VibeItem {
  id: VibeId;
  title: string;
  subtitle: string;
  sampleSpots: string;
  iconName: "beach" | "mountain" | "paw" | "users";
}

export type SpecialBadgeKey =
  | "bestSeller"
  | "trainScenic"
  | "safariIncluded"
  | "eastSeasonDeal"
  | "familySafari"
  | "surfSpecial"
  | "groupSavings";

export interface TravelPackage {
  id: string;
  title: string;
  vibe: VibeId;
  durationLabel: string;
  nights: number;
  vehicleLabel: string;
  recommendedVehicle: BuilderVehicleId;
  stayLabel: string;
  stayTier: "budget" | "mid" | "luxury";
  guideLabel: string;
  startingLkr: number;
  stops: string[];
  presetId: string;
  summary: string;
  featured?: boolean;
  isSpecialOffer?: boolean;
  specialBadgeKey?: SpecialBadgeKey;
}

export const VIBES: VibeItem[] = [
  {
    id: "beach",
    title: "Beach Chill",
    subtitle: "Mirissa • Arugam Bay",
    sampleSpots: "Surf, whale watching & coastal stays",
    iconName: "beach",
  },
  {
    id: "hill",
    title: "Hill Country",
    subtitle: "Ella • Nuwara Eliya",
    sampleSpots: "Tea estates, misty peaks & scenic rail",
    iconName: "mountain",
  },
  {
    id: "wildlife",
    title: "Wildlife & Safari",
    subtitle: "Yala • Udawalawe",
    sampleSpots: "4x4 jeep safaris & national parks",
    iconName: "paw",
  },
  {
    id: "family",
    title: "Culture & Heritage",
    subtitle: "Sigiriya • Anuradhapura • Kandy",
    sampleSpots: "Ancient kingdoms, sacred temples & family journeys",
    iconName: "users",
  },
];

export const PACKAGES: TravelPackage[] = [
  {
    id: "sigiriya-cultural",
    title: "Sigiriya & Cultural Triangle",
    vibe: "family",
    durationLabel: "3 Days / 2 Nights",
    nights: 2,
    vehicleLabel: "Sedan / KDH",
    recommendedVehicle: "sedan",
    stayLabel: "Curated Stay",
    stayTier: "mid",
    guideLabel: "Guide Optional",
    startingLkr: 68500,
    stops: ["colombo", "anuradhapura", "sigiriya", "kandy"],
    presetId: "cultural-triangle",
    summary:
      "Explore Anuradhapura stupas, Sigiriya Lion Rock, Dambulla caves, and Kandy's sacred temple with private driver.",
    featured: true,
    isSpecialOffer: true,
    specialBadgeKey: "bestSeller",
  },
  {
    id: "misty-ella-highlands",
    title: "Misty Ella & Highlands",
    vibe: "hill",
    durationLabel: "4 Days / 3 Nights",
    nights: 3,
    vehicleLabel: "KDH Van",
    recommendedVehicle: "kdh",
    stayLabel: "BYO / Curated",
    stayTier: "mid",
    guideLabel: "Driver Guide",
    startingLkr: 94000,
    stops: ["colombo", "kandy", "nuwara-eliya", "ella"],
    presetId: "misty-ella",
    summary:
      "Tea plantations, waterfalls, and Ella Ridge views — bring your own hotel or pick curated stays.",
    featured: true,
    isSpecialOffer: true,
    specialBadgeKey: "trainScenic",
  },
  {
    id: "south-coast-yala",
    title: "South Coast & Yala Safari",
    vibe: "wildlife",
    durationLabel: "5 Days / 4 Nights",
    nights: 4,
    vehicleLabel: "Car / Van",
    recommendedVehicle: "kdh",
    stayLabel: "Beach Resorts",
    stayTier: "mid",
    guideLabel: "Safari Jeep",
    startingLkr: 118500,
    stops: ["colombo", "galle", "mirissa", "yala"],
    presetId: "south-coast-yala",
    summary:
      "Combine UNESCO Galle Fort, Mirissa beaches, and an early-morning Yala wildlife drive.",
    featured: true,
    isSpecialOffer: true,
    specialBadgeKey: "safariIncluded",
  },
  {
    id: "trincomalee-east-reef",
    title: "Trincomalee Reef & Lion Rock Escape",
    vibe: "beach",
    durationLabel: "4 Days / 3 Nights",
    nights: 3,
    vehicleLabel: "Sedan / KDH",
    recommendedVehicle: "sedan",
    stayLabel: "Beachfront Stay",
    stayTier: "mid",
    guideLabel: "Snorkel Boat",
    startingLkr: 98000,
    stops: ["colombo", "sigiriya", "trincomalee"],
    presetId: "trincomalee-east",
    summary:
      "Pair sunrise at Sigiriya with Nilaveli white sands, Koneswaram cliff temple, and Pigeon Island snorkeling.",
    isSpecialOffer: true,
    specialBadgeKey: "eastSeasonDeal",
  },
  {
    id: "udawalawe-elephant-loop",
    title: "Ella Hills & Udawalawe Elephant Safari",
    vibe: "wildlife",
    durationLabel: "4 Days / 3 Nights",
    nights: 3,
    vehicleLabel: "KDH Van",
    recommendedVehicle: "kdh",
    stayLabel: "Eco Lodges",
    stayTier: "mid",
    guideLabel: "4x4 Safari Jeep",
    startingLkr: 96500,
    stops: ["colombo", "ella", "udawalawe", "mirissa"],
    presetId: "udawalawe-safari",
    summary:
      "Scenic highland train corridor down to guaranteed elephant sightings in Udawalawe and Mirissa sunsets.",
    isSpecialOffer: true,
    specialBadgeKey: "familySafari",
  },
  {
    id: "mirissa-galle-chill",
    title: "Southern Beach & Fort Escape",
    vibe: "beach",
    durationLabel: "3 Days / 2 Nights",
    nights: 2,
    vehicleLabel: "Sedan Car",
    recommendedVehicle: "sedan",
    stayLabel: "BYO / Boutique",
    stayTier: "budget",
    guideLabel: "Self-Paced",
    startingLkr: 56000,
    stops: ["colombo", "galle", "mirissa"],
    presetId: "south-coast-yala",
    summary:
      "Relaxed coastal transfer via Southern Expressway with sunset stops in Galle Fort.",
  },
  {
    id: "arugam-east-surf",
    title: "Arugam Bay Surf & Lagoon Loop",
    vibe: "beach",
    durationLabel: "5 Days / 4 Nights",
    nights: 4,
    vehicleLabel: "KDH Van",
    recommendedVehicle: "kdh",
    stayLabel: "Surf Cabanas",
    stayTier: "budget",
    guideLabel: "Driver Guide",
    startingLkr: 124000,
    stops: ["colombo", "ella", "arugam-bay"],
    presetId: "east-beach-escape",
    summary:
      "Cross-island trip through Ella to Sri Lanka's laid-back east coast surf capital.",
    isSpecialOffer: true,
    specialBadgeKey: "surfSpecial",
  },
  {
    id: "grand-family-rosa",
    title: "Grand Island Family Tour",
    vibe: "family",
    durationLabel: "7 Days / 6 Nights",
    nights: 6,
    vehicleLabel: "Rosa Bus",
    recommendedVehicle: "rosa",
    stayLabel: "Family Resorts",
    stayTier: "luxury",
    guideLabel: "Dedicated Guide",
    startingLkr: 285000,
    stops: ["colombo", "sigiriya", "kandy", "nuwara-eliya", "ella", "galle"],
    presetId: "misty-ella",
    summary:
      "Full-island itinerary sized for extended families and corporate retreats up to 25 pax.",
    isSpecialOffer: true,
    specialBadgeKey: "groupSavings",
  },
];

/** Return curated & special packages passing through a destination pin, with special offers prioritized. */
export function getPackagesForDestination(stopId: string): TravelPackage[] {
  return PACKAGES.filter((pkg) => pkg.stops.includes(stopId)).sort((a, b) => {
    const scoreA = (a.isSpecialOffer ? 2 : 0) + (a.featured ? 1 : 0);
    const scoreB = (b.isSpecialOffer ? 2 : 0) + (b.featured ? 1 : 0);
    return scoreB - scoreA;
  });
}
