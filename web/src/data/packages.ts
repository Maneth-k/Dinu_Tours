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

export type PaceLevel = "relaxed" | "balanced" | "active";

export interface PackageDayPlan {
  day: string;
  title: string;
  detail: string;
}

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
  image: string;
  imageAlt: string;
  imageClass?: string;
  paxRange: string;
  pace: PaceLevel;
  bestMonths: string;
  highlights: string[];
  inclusions: string[];
  dayPlan: PackageDayPlan[];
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
      "Explore Anuradhapura stupas, Sigiriya Lion Rock, Dambulla caves, and Kandy's sacred temple with a private chauffeur.",
    image: "/imgs/ishan-kahapola-arachchi-fQe-2x2YflU-unsplash.jpg",
    imageAlt: "Whitewashed ancient stupa rising above coconut palms in Anuradhapura",
    imageClass: "object-center",
    paxRange: "2–6 pax",
    pace: "balanced",
    bestMonths: "Jan – Apr · Jul – Sep",
    highlights: [
      "Sunrise climb up UNESCO Sigiriya Lion Rock Fortress",
      "Sacred stupas & Bodhi tree tour in Anuradhapura",
      "Evening ceremony at Kandy's Temple of the Tooth",
    ],
    inclusions: [
      "Private A/C vehicle & SLTDA-licensed chauffeur",
      "All highway tolls, fuel & driver accommodation",
      "Curated boutique hotels or bring-your-own stay",
      "24/7 Colombo WhatsApp & Telegram support",
    ],
    dayPlan: [
      {
        day: "Day 1",
        title: "Colombo to Anuradhapura & Sigiriya",
        detail:
          "Morning airport or hotel pickup, scenic drive to Anuradhapura's sacred white stupas, and sunset check-in near Sigiriya.",
      },
      {
        day: "Day 2",
        title: "Lion Rock Fortress, Dambulla & Kandy",
        detail:
          "Beat the midday sun on Sigiriya Rock, explore Dambulla's gilded cave temples, and wind south into lakeside Kandy.",
      },
      {
        day: "Day 3",
        title: "Temple of the Tooth & Return",
        detail:
          "Stroll Peradeniya Royal Botanical Gardens and spice gardens before a comfortable transfer back to Colombo or BIA.",
      },
    ],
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
      "Tea plantations, waterfalls, and Ella Ridge views - bring your own hotel or pick curated stays along the scenic train route.",
    image: "/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg",
    imageAlt: "Iconic blue highland train crossing the Nine Arch Bridge in Ella",
    imageClass: "object-center",
    paxRange: "2–9 pax",
    pace: "relaxed",
    bestMonths: "Jan – May",
    highlights: [
      "Iconic highland blue train leg from Nanu Oya to Ella",
      "Private Ceylon tea estate tasting in Nuwara Eliya",
      "Nine Arch Bridge & Little Adam's Peak ridge views",
    ],
    inclusions: [
      "High-roof Toyota KDH van with panoramic windows",
      "Chauffeur luggage transfer while you ride the scenic train",
      "Flexible hotel choice (curated estates or BYO)",
      "Airport or Colombo pickup & drop-off",
    ],
    dayPlan: [
      {
        day: "Day 1",
        title: "Colombo into Royal Kandy",
        detail:
          "Ascend into the central hills with stops at royal gardens, Kandy Lake promenade, and an evening cultural performance.",
      },
      {
        day: "Day 2",
        title: "Tea Country & Nuwara Eliya",
        detail:
          "Wind past Ramboda Falls into emerald tea plantations with a guided tasting at a working heritage Ceylon tea factory.",
      },
      {
        day: "Day 3",
        title: "Scenic Highland Train to Ella",
        detail:
          "Board the famous blue mountain train while your driver carries your luggage ahead to meet you at Ella Station.",
      },
      {
        day: "Day 4",
        title: "Nine Arch Bridge & Descent",
        detail:
          "Golden-hour walk to Nine Arch Bridge and Ravana Falls before heading back to Colombo or connecting south.",
      },
    ],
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
      "Combine UNESCO Galle Fort, Mirissa beaches, and an early-morning Yala 4x4 leopard & elephant wildlife drive.",
    image: "/imgs/hlk-photography-elephants-6498609_1920.jpg",
    imageAlt: "Wild Asian elephants wading through a sunlit Sri Lankan river",
    imageClass: "object-center",
    paxRange: "2–9 pax",
    pace: "balanced",
    bestMonths: "Nov – Apr",
    highlights: [
      "Private dawn 4x4 safari jeep inside Yala National Park",
      "Whale watching & Coconut Tree Hill sunset in Mirissa",
      "Sunset rampart walk inside UNESCO Galle Dutch Fort",
    ],
    inclusions: [
      "Private A/C car or KDH van + licensed chauffeur",
      "Coordinated 4x4 tracker jeep for Yala game drive",
      "Coastal boutique stays or bring-your-own villas",
      "Expressway tolls, fuel & 24/7 Colombo concierge",
    ],
    dayPlan: [
      {
        day: "Day 1",
        title: "Southern Expressway to Galle Fort",
        detail:
          "Smooth coastal drive to 17th-century Galle Dutch Fort for boutique cafés, ocean ramparts, and lighthouse sunset views.",
      },
      {
        day: "Day 2",
        title: "Mirissa Bays & Coconut Tree Hill",
        detail:
          "Optional dawn blue whale cruise, calm turquoise swimming coves, and barefoot seafood dining by the surf.",
      },
      {
        day: "Day 3",
        title: "Coastal Drive East to Yala Wilderness",
        detail:
          "Unwind at a safari lodge bordering Yala's dry-zone jungle with an optional evening bush sundowner.",
      },
      {
        day: "Day 4",
        title: "Dawn 4x4 Leopard & Elephant Safari",
        detail:
          "Enter the park at first light with an experienced local tracker searching for leopards, sloth bears, and elephant herds.",
      },
      {
        day: "Day 5",
        title: "Relaxed Morning & Airport Transfer",
        detail:
          "Unrushed breakfast and scenic highway transfer back to Colombo or Bandaranaike International Airport.",
      },
    ],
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
      "Pair sunrise at Sigiriya with Nilaveli white sands, Koneswaram cliff temple, and Pigeon Island coral snorkeling.",
    image: "/imgs/sebastian-latorre-VqPOeYqzK-M-unsplash.jpg",
    imageAlt: "Palm-lined coastal headland overlooking turquoise Indian Ocean waves",
    imageClass: "object-center",
    paxRange: "2–6 pax",
    pace: "relaxed",
    bestMonths: "May – Sep",
    highlights: [
      "Pigeon Island Marine Park coral reef snorkeling boat",
      "Morning climb at UNESCO Sigiriya Lion Rock Fortress",
      "Clifftop Koneswaram Temple & Nilaveli white sand beach",
    ],
    inclusions: [
      "Private A/C vehicle & chauffeur-guide throughout",
      "Coordinated Pigeon Island snorkel boat transfer",
      "Beachfront resort tier or BYO hotel flexibility",
      "All road fuel, parking & driver expenses covered",
    ],
    dayPlan: [
      {
        day: "Day 1",
        title: "Colombo to Sigiriya Sanctuary",
        detail:
          "Travel northeast into the lush Cultural Triangle with an optional Pidurangala rock sunset lookout.",
      },
      {
        day: "Day 2",
        title: "Lion Rock Sunrise to Trincomalee Coast",
        detail:
          "Climb Sigiriya early, then continue to the calm turquoise bays of Nilaveli and Uppuveli on the East Coast.",
      },
      {
        day: "Day 3",
        title: "Pigeon Island Reef & Koneswaram Cliff",
        detail:
          "Boat out to Pigeon Island to snorkel beside reef sharks and turtles, followed by clifftop temple panoramas.",
      },
      {
        day: "Day 4",
        title: "Beach Morning & Return Transfer",
        detail:
          "Final ocean swim before your private chauffeur returns you smoothly to Colombo or the airport.",
      },
    ],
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
      "Scenic highland train corridor down to guaranteed elephant sightings in Udawalawe and golden Mirissa sunsets.",
    image: "/imgs/hlk-photography-elephants-6498609_1920.jpg",
    imageAlt: "Herd of wild Asian elephants bathing along sunlit river rocks in Sri Lanka",
    imageClass: "object-right",
    paxRange: "2–9 pax",
    pace: "active",
    bestMonths: "Year-round",
    highlights: [
      "Year-round wild elephant sightings in Udawalawe Park",
      "Ella's Nine Arch Bridge & misty mountain ridge walks",
      "Finish with warm Indian Ocean swims in Mirissa",
    ],
    inclusions: [
      "Private Toyota KDH van with full A/C & luggage bay",
      "Private 4x4 safari jeep & local park naturalist",
      "Eco-lodge stays or bring-your-own bookings",
      "24/7 local Colombo trip desk coordination",
    ],
    dayPlan: [
      {
        day: "Day 1",
        title: "Colombo to Misty Ella Highlands",
        detail:
          "Scenic drive climbing into cool mountain air with cafe views across Ella Gap.",
      },
      {
        day: "Day 2",
        title: "Nine Arch Bridge & Descend to Udawalawe",
        detail:
          "Morning walk along the rail arches and Ravana Falls before descending to Udawalawe's open savannah.",
      },
      {
        day: "Day 3",
        title: "Udawalawe 4x4 Elephant Safari to Mirissa",
        detail:
          "Sunrise jeep safari among wild herds and the Elephant Transit Home, then continue to the southern beaches.",
      },
      {
        day: "Day 4",
        title: "Mirissa Beach & Expressway Return",
        detail:
          "Relaxed coastal breakfast and expressway return to Colombo or onward beach drop-off.",
      },
    ],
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
      "Relaxed coastal getaway via Southern Expressway with sunset walks in Galle Fort and barefoot Mirissa mornings.",
    image: "/imgs/sarmat-batagov-cuZbrYoimv8-unsplash.jpg",
    imageAlt: "Golden-hour aerial view of Mirissa bay and palm-lined southern coastline",
    imageClass: "object-center",
    paxRange: "1–3 pax",
    pace: "relaxed",
    bestMonths: "Nov – Apr",
    highlights: [
      "Fast Southern Expressway transfer in a private A/C sedan",
      "Cobblestone sunset walk through UNESCO Galle Fort",
      "Coconut Tree Hill, Secret Beach & Weligama surf coves",
    ],
    inclusions: [
      "Private Toyota Axio/Prius sedan with chauffeur",
      "Expressway tolls, fuel & flexible photo stops",
      "Ideal for BYO boutique villas or curated stays",
      "Zero upfront card deposit required",
    ],
    dayPlan: [
      {
        day: "Day 1",
        title: "Colombo to UNESCO Galle Dutch Fort",
        detail:
          "2-hour expressway glide south, afternoon exploring heritage ramparts, artisan shops, and oceanfront dining.",
      },
      {
        day: "Day 2",
        title: "Mirissa Coves & Coconut Tree Hill",
        detail:
          "Unhurried beach day between Mirissa bay, Secret Beach, and optional beginner surf session in Weligama.",
      },
      {
        day: "Day 3",
        title: "Slow Coastal Morning & Transfer Back",
        detail:
          "Fresh tropical breakfast and smooth door-to-door return to Colombo or airport departures.",
      },
    ],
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
      "Cross-island adventure through misty Ella mountain passes to Sri Lanka's laid-back east coast surf capital.",
    image: "/imgs/sebastian-latorre-VqPOeYqzK-M-unsplash.jpg",
    imageAlt: "Turquoise surf waves rolling past coconut palm groves on Sri Lanka's coast",
    imageClass: "object-left",
    paxRange: "2–8 pax",
    pace: "active",
    bestMonths: "May – Oct",
    highlights: [
      "Board-friendly Toyota KDH van with roof/rear rack space",
      "World-class right-hand point breaks in Arugam Bay",
      "Pottuvil mangrove lagoon boat safari & Elephant Rock sunset",
    ],
    inclusions: [
      "Spacious KDH van ready for surfboards & gear",
      "Experienced highland + east-coast chauffeur-guide",
      "Beach cabana stays or BYO surf lodge flexibility",
      "24/7 Colombo desk & local surf transfer tips",
    ],
    dayPlan: [
      {
        day: "Day 1",
        title: "Colombo to Ella Mountain Stopover",
        detail:
          "Break up the cross-island drive with cool mountain views, waterfall stops, and an overnight stay in Ella.",
      },
      {
        day: "Day 2",
        title: "Ella Pass to Arugam Bay Surf Coast",
        detail:
          "Descend through wild eastern plains to Arugam Bay in time for an afternoon Main Point or Baby Point paddle-out.",
      },
      {
        day: "Day 3",
        title: "Dawn Surf & Pottuvil Lagoon Safari",
        detail:
          "Early-morning swell session followed by a tranquil evening canoe safari spotting crocodiles, birds, and wild elephants.",
      },
      {
        day: "Day 4",
        title: "Peanut Farm Cove & Elephant Rock Sunset",
        detail:
          "Explore quiet southern surf coves and climb Elephant Rock for golden panoramas over the Indian Ocean.",
      },
      {
        day: "Day 5",
        title: "Final Morning Wave & Scenic Return",
        detail:
          "Pack boards into your private van for a comfortable return transfer to Colombo or onward south.",
      },
    ],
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
      "Complete coast-to-highlands island circuit designed for extended families and private groups up to 25 travelers.",
    image: "/imgs/sarmat-batagov-cuZbrYoimv8-unsplash.jpg",
    imageAlt: "Panoramic aerial view of Sri Lanka's golden southern coastline and palm bay",
    imageClass: "object-right",
    paxRange: "8–25 pax",
    pace: "balanced",
    bestMonths: "Dec – Apr",
    highlights: [
      "Complete 6-stop loop: Sigiriya, Kandy, tea hills, Ella & Galle",
      "25-seat Mitsubishi Rosa coach with driver + assistant",
      "Dedicated English, German, or Russian speaking tour guide",
    ],
    inclusions: [
      "Private 25-seat A/C coach with under-floor luggage bay",
      "Licensed tour guide + driver + onboard coolbox",
      "Family-friendly resorts or custom hotel pairing",
      "Seamless airport meet-and-greet for the whole group",
    ],
    dayPlan: [
      {
        day: "Day 1–2",
        title: "Colombo to Sigiriya & Cultural Triangle",
        detail:
          "Group airport welcome, transfer to Sigiriya resort, morning Lion Rock climb, and authentic village lunch.",
      },
      {
        day: "Day 3",
        title: "Dambulla Caves & Royal Kandy",
        detail:
          "Explore Dambulla's ancient rock temples, arrive in Kandy for lakeside walks and the Temple of the Tooth.",
      },
      {
        day: "Day 4–5",
        title: "Nuwara Eliya Tea Estates & Ella Train",
        detail:
          "Tour lush Ceylon tea factories, ride the iconic blue highland train to Ella, and visit Nine Arch Bridge.",
      },
      {
        day: "Day 6",
        title: "South Coast Beaches & Galle Dutch Fort",
        detail:
          "Descend to the Indian Ocean for warm beach relaxation and a guided sunset walk through Galle Fort.",
      },
      {
        day: "Day 7",
        title: "Expressway Return to Colombo / BIA",
        detail:
          "Relaxed farewell brunch and coordinated group airport drop-off via the Southern Expressway.",
      },
    ],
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
