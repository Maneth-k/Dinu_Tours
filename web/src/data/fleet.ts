import type { BuilderVehicleId, FleetCategoryId } from "./destinations";

export type CameraPresetId = "hero" | "side" | "front" | "rear" | "top";

export interface Model3DCameraPreset {
  id: CameraPresetId;
  position: [number, number, number];
  target: [number, number, number];
}

export interface Model3DHotspotAnchor {
  hotspotId: string;
  position: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
}

export interface FleetModel3DConfig {
  desktopUrl: string;
  mobileUrl: string;
  targetLength: number;
  initialRotationY?: number;
  cameraPresets: Model3DCameraPreset[];
  hotspotAnchors: Model3DHotspotAnchor[];
  attribution: {
    title: string;
    author: string;
    license: string;
    sourceUrl: string;
  };
}

export interface HotspotInfo {
  id: string;
  number: number;
  label: string;
  description: string;
  top: string;
  left: string;
}

export interface FleetVehicleSpec {
  id: FleetCategoryId;
  tabLabel: string;
  modelName: string;
  seats: string;
  bags: string;
  mode: "Self-Drive" | "With Driver";
  bestFor: string;
  dailyRateLkr: number;
  builderVehicleId?: BuilderVehicleId;
  rentalFilterType?: "scooter" | "tuk";
  model3d?: FleetModel3DConfig;
  hotspots: HotspotInfo[];
  fallback2dNotes: string[];
}

export const FLEET_VEHICLES: Record<FleetCategoryId, FleetVehicleSpec> = {
  scooter: {
    id: "scooter",
    tabLabel: "Scooter",
    modelName: "Honda Dio 110cc",
    seats: "2 Pax",
    bags: "1 Helmet Bay",
    mode: "Self-Drive",
    bestFor: "Solo & Couples",
    dailyRateLkr: 3500,
    rentalFilterType: "scooter",
    hotspots: [
      {
        id: "seating",
        number: 1,
        label: "2-Up Seating",
        description: "Comfortable dual-rider seat suited for coastal hops and short hill-town trips.",
        top: "38%",
        left: "44%",
      },
      {
        id: "storage",
        number: 2,
        label: "Under-Seat & Helmets",
        description: "Includes 2 DOT-certified helmets plus 18L under-seat daypack storage.",
        top: "52%",
        left: "30%",
      },
      {
        id: "economy",
        number: 3,
        label: "Fuel & Insurance",
        description: "Automatic CVT transmission (~45 km/L) with third-party local insurance.",
        top: "64%",
        left: "58%",
      },
    ],
    fallback2dNotes: ["Side Profile Schematic", "Pickup hubs: Colombo, Galle, Mirissa, Ella", "Requires valid bike license / IDP"],
  },
  tuk: {
    id: "tuk",
    tabLabel: "Tuk-Tuk",
    modelName: "Bajaj RE Tuk-Tuk",
    seats: "3 Pax",
    bags: "2 Backpacks",
    mode: "Self-Drive",
    bestFor: "Coastal Loops",
    dailyRateLkr: 5500,
    rentalFilterType: "tuk",
    hotspots: [
      {
        id: "cabin",
        number: 1,
        label: "Open-Air Cabin",
        description: "Seats driver + 2 passengers in the rear bench with roll-up weather curtains.",
        top: "40%",
        left: "46%",
      },
      {
        id: "luggage",
        number: 2,
        label: "Rear Cargo Shelf",
        description: "Fits 2 travel backpacks or surf-rack strap mounts behind the rear bench.",
        top: "48%",
        left: "24%",
      },
      {
        id: "briefing",
        number: 3,
        label: "Driving Briefing",
        description: "Includes 30-min manual clutch briefing & local driving permit assistance.",
        top: "58%",
        left: "64%",
      },
    ],
    fallback2dNotes: ["3-Wheel Canopy Schematic", "Rain side-curtains & phone mount", "24/7 roadside WhatsApp support"],
  },
  car: {
    id: "car",
    tabLabel: "Car",
    modelName: "Toyota Axio / Prius Sedan",
    seats: "3 Pax",
    bags: "2 Large",
    mode: "With Driver",
    bestFor: "Couples & City",
    dailyRateLkr: 14500,
    builderVehicleId: "sedan",
    hotspots: [
      {
        id: "seating",
        number: 1,
        label: "Seating Capacity",
        description: "Up to 3 adult passengers with generous rear legroom and chauffeur included.",
        top: "36%",
        left: "45%",
      },
      {
        id: "luggage",
        number: 2,
        label: "Trunk Space",
        description: "Dedicated enclosed trunk holds 2 large check-in suitcases + 2 carry-ons.",
        top: "48%",
        left: "21%",
      },
      {
        id: "ac",
        number: 3,
        label: "AC & Comfort",
        description: "Full climate control AC, highway expressway pass, and English-speaking driver.",
        top: "40%",
        left: "64%",
      },
    ],
    fallback2dNotes: ["Sedan Side Schematic", "Max 3 passengers + driver", "Includes fuel & driver meals"],
  },
  kdh: {
    id: "kdh",
    tabLabel: "KDH Van",
    modelName: "Toyota KDH High-Roof Van",
    seats: "9 Pax",
    bags: "6 Large",
    mode: "With Driver",
    bestFor: "Group Trips",
    dailyRateLkr: 22000,
    builderVehicleId: "kdh",
    model3d: {
      desktopUrl: "/3dmodels/toyota_hiace_passenger_van_l2h3_glx_2020.glb",
      mobileUrl: "/3dmodels/toyota_hiace_passenger_van_l2h3_glx_2020%20_low_quality.glb",
      targetLength: 4.6,
      initialRotationY: 0,
      cameraPresets: [
        { id: "hero", position: [4.25, 2.0, 4.35], target: [0, 0.88, 0] },
        { id: "side", position: [6.0, 1.55, 0.05], target: [0, 0.88, 0] },
        { id: "front", position: [0.02, 1.55, 5.95], target: [0, 0.9, 0] },
        { id: "rear", position: [-1.4, 1.85, -5.65], target: [0, 0.9, -0.25] },
        { id: "top", position: [0.05, 5.75, 2.65], target: [0, 0.65, 0] },
      ],
      hotspotAnchors: [
        {
          hotspotId: "seating",
          position: [1.02, 1.18, 0.15],
          cameraPosition: [4.55, 1.85, 2.05],
          cameraTarget: [0, 0.95, 0.1],
        },
        {
          hotspotId: "luggage",
          position: [-0.08, 1.08, -2.32],
          cameraPosition: [-2.1, 1.8, -5.15],
          cameraTarget: [0, 0.9, -0.55],
        },
        {
          hotspotId: "ac",
          position: [0.68, 1.86, 0.78],
          cameraPosition: [3.65, 2.55, 3.85],
          cameraTarget: [0, 1.1, 0.35],
        },
      ],
      attribution: {
        title: "Toyota Hiace Passenger Van L2H3 GLX 2020",
        author: "Aeroux Games 3D",
        license: "CC-BY-4.0",
        sourceUrl:
          "https://sketchfab.com/3d-models/toyota-hiace-passenger-van-l2h3-glx-2020-cddcf39773b84b62ac5f247d18eadda2",
      },
    },
    hotspots: [
      {
        id: "seating",
        number: 1,
        label: "Seating Capacity",
        description: "9 reclining captain seats with individual armrests and 3-point seatbelts.",
        top: "26%",
        left: "40%",
      },
      {
        id: "luggage",
        number: 2,
        label: "Luggage Space",
        description: "Dedicated rear cargo bay fits 6 large suitcases plus carry-on backpacks.",
        top: "52%",
        left: "20%",
      },
      {
        id: "ac",
        number: 3,
        label: "AC & Comfort",
        description: "Dual-zone overhead AC vents, USB charging ports, and panoramic windows.",
        top: "36%",
        left: "66%",
      },
    ],
    fallback2dNotes: ["High-Roof Van Schematic", "Best seller for 4–9 pax groups", "Highland hill-climb capable"],
  },
  bus: {
    id: "bus",
    tabLabel: "Bus",
    modelName: "Mitsubishi Rosa Coach",
    seats: "25 Pax",
    bags: "18 Large",
    mode: "With Driver",
    bestFor: "Large Tours",
    dailyRateLkr: 38000,
    builderVehicleId: "rosa",
    hotspots: [
      {
        id: "seating",
        number: 1,
        label: "25 Coach Seats",
        description: "High-back reclining seats with center aisle and dedicated tour guide jump seat.",
        top: "30%",
        left: "44%",
      },
      {
        id: "luggage",
        number: 2,
        label: "Under-Floor Bay",
        description: "Large lockable luggage compartment fits 18 suitcases + overhead daypacks.",
        top: "64%",
        left: "30%",
      },
      {
        id: "ac",
        number: 3,
        label: "PA & Coolbox",
        description: "Full-cabin coach AC, tour guide microphone, and onboard chilled water cooler.",
        top: "36%",
        left: "68%",
      },
    ],
    fallback2dNotes: ["25-Seater Coach Schematic", "Driver + Assistant included", "Ideal for family reunions & retreats"],
  },
};

export interface BuilderVehicleOption {
  id: BuilderVehicleId;
  fleetCategoryId: FleetCategoryId;
  name: string;
  paxLabel: string;
  maxPax: number;
  seatsLabel: string;
  bagsLabel: string;
  dailyRateLkr: number;
}

export const BUILDER_VEHICLES: BuilderVehicleOption[] = [
  {
    id: "sedan",
    fleetCategoryId: "car",
    name: "Sedan Car",
    paxLabel: "1–3 pax",
    maxPax: 3,
    seatsLabel: "3 Seats",
    bagsLabel: "2 Bags",
    dailyRateLkr: 14500,
  },
  {
    id: "kdh",
    fleetCategoryId: "kdh",
    name: "KDH Van",
    paxLabel: "4–9 pax",
    maxPax: 9,
    seatsLabel: "9 Seats",
    bagsLabel: "6 Bags",
    dailyRateLkr: 22000,
  },
  {
    id: "rosa",
    fleetCategoryId: "bus",
    name: "Rosa Bus",
    paxLabel: "10–25 pax",
    maxPax: 25,
    seatsLabel: "25 Seats",
    bagsLabel: "18 Bags",
    dailyRateLkr: 38000,
  },
];

export interface PartnerHotel {
  id: string;
  name: string;
  location: string;
  nightlyLkr: number;
}

export const PARTNER_HOTELS: PartnerHotel[] = [
  { id: "98-acres", name: "98 Acres Resort & Spa — Ella", location: "Ella", nightlyLkr: 24000 },
  { id: "heritance-kandalama", name: "Heritance Kandalama — Dambulla", location: "Sigiriya", nightlyLkr: 28500 },
  { id: "jetwing-lighthouse", name: "Jetwing Lighthouse — Galle", location: "Galle", nightlyLkr: 26000 },
  { id: "cinnamon-grand", name: "Cinnamon Citadel — Kandy", location: "Kandy", nightlyLkr: 19500 },
];

export interface BuilderAddon {
  id: string;
  label: string;
  priceLkr: number;
  defaultChecked: boolean;
}

export const BUILDER_ADDONS: BuilderAddon[] = [
  { id: "guide", label: "Tour Guide", priceLkr: 15000, defaultChecked: true },
  { id: "meals", label: "Meals Included", priceLkr: 12000, defaultChecked: false },
  { id: "safari", label: "Safari / Activity Tickets", priceLkr: 18000, defaultChecked: false },
  { id: "airport", label: "Airport Pickup", priceLkr: 10000, defaultChecked: true },
  { id: "photographer", label: "Photographer", priceLkr: 20000, defaultChecked: false },
];
