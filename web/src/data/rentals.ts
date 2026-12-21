export type RentalVehicleType = "scooter" | "tuk";

export interface BookedWindow {
  start: string; // YYYY-MM-DD
  end: string; // YYYY-MM-DD
  location?: string;
}

export interface RentalVehicle {
  id: string;
  name: string;
  type: RentalVehicleType;
  dailyRateLkr: number;
  specs: string[];
  locations: string[];
  bookedWindows: BookedWindow[];
  image: string;
  imageAlt: string;
  imageClass?: string;
  engine: string;
  transmission: string;
  bestFor: string;
}

export const RENTAL_LOCATIONS = ["Colombo", "Galle", "Mirissa", "Ella", "Kandy"];

export const RENTAL_INVENTORY: RentalVehicle[] = [
  {
    id: "honda-dio",
    name: "Honda Dio 110cc",
    type: "scooter",
    dailyRateLkr: 3500,
    specs: ["Self-Drive", "2 Helmets", "Insurance"],
    locations: ["Colombo", "Galle", "Mirissa", "Ella", "Kandy"],
    bookedWindows: [{ start: "2026-12-24", end: "2026-12-28" }],
    image: "/imgs/sebastian-latorre-VqPOeYqzK-M-unsplash.jpg",
    imageAlt: "Palm-lined coastal road overlooking turquoise ocean surf in southern Sri Lanka",
    imageClass: "object-center",
    engine: "110cc · ~45 km/L",
    transmission: "Automatic CVT",
    bestFor: "Coastal hops & town riding",
  },
  {
    id: "bajaj-re-tuk",
    name: "Bajaj RE Tuk-Tuk",
    type: "tuk",
    dailyRateLkr: 5500,
    specs: ["Self-Drive", "Permit Help", "Insurance"],
    locations: ["Colombo", "Galle", "Mirissa", "Ella"],
    bookedWindows: [{ start: "2026-12-20", end: "2026-12-23" }],
    image: "/imgs/sarmat-batagov-cuZbrYoimv8-unsplash.jpg",
    imageAlt: "Golden-hour aerial coastline of Mirissa Bay in Sri Lanka",
    imageClass: "object-center",
    engine: "205cc · 3 Seats",
    transmission: "4-Speed Manual",
    bestFor: "Iconic coastal & hill loops",
  },
  {
    id: "yamaha-nmax",
    name: "Yamaha NMAX 155cc",
    type: "scooter",
    dailyRateLkr: 5200,
    specs: ["Self-Drive", "2 Helmets", "ABS Brakes"],
    locations: ["Colombo", "Galle", "Mirissa"],
    bookedWindows: [{ start: "2026-12-14", end: "2026-12-20" }],
    image: "/imgs/sebastian-latorre-VqPOeYqzK-M-unsplash.jpg",
    imageAlt: "Turquoise Indian Ocean waves along coconut palm cliffs in Sri Lanka",
    imageClass: "object-left",
    engine: "155cc · Dual ABS",
    transmission: "Automatic CVT",
    bestFor: "Longer highway & duo rides",
  },
  {
    id: "tvs-ntorq",
    name: "TVS NTorq 125cc",
    type: "scooter",
    dailyRateLkr: 4000,
    specs: ["Self-Drive", "2 Helmets", "Phone Mount"],
    locations: ["Colombo", "Galle", "Mirissa", "Ella", "Kandy"],
    bookedWindows: [{ start: "2026-12-26", end: "2026-12-30" }],
    image: "/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg",
    imageAlt: "Lush emerald hills and Nine Arch Bridge landscape in Ella, Sri Lanka",
    imageClass: "object-center",
    engine: "125cc · Sport",
    transmission: "Automatic CVT",
    bestFor: "Hill climbs & scenic curves",
  },
  {
    id: "piaggio-ape",
    name: "Piaggio Ape Tuk-Tuk",
    type: "tuk",
    dailyRateLkr: 6200,
    specs: ["Self-Drive", "Roof Rack", "Insurance"],
    locations: ["Colombo", "Galle", "Mirissa"],
    bookedWindows: [{ start: "2026-12-22", end: "2026-12-26" }],
    image: "/imgs/sarmat-batagov-cuZbrYoimv8-unsplash.jpg",
    imageAlt: "Palm-fringed bays and sunlit coastal headland in southern Sri Lanka",
    imageClass: "object-right",
    engine: "230cc · Heavy-Duty",
    transmission: "4-Speed Manual",
    bestFor: "Surfboards & extra luggage",
  },
  {
    id: "honda-pcx",
    name: "Honda PCX 160cc",
    type: "scooter",
    dailyRateLkr: 6000,
    specs: ["Self-Drive", "2 Helmets", "USB Charger"],
    locations: ["Colombo", "Kandy", "Ella"],
    bookedWindows: [{ start: "2026-12-12", end: "2026-12-18" }],
    image: "/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg",
    imageAlt: "Misty mountain ridges and lush tea country valleys in central Sri Lanka",
    imageClass: "object-top",
    engine: "160cc · Maxi",
    transmission: "Automatic CVT",
    bestFor: "Two-up touring comfort",
  },
];

export interface AvailabilityResult {
  available: boolean;
  reasonCode?: "notInHub" | "booked";
  reason?: string;
}

export function isVehicleAvailable(
  vehicle: RentalVehicle,
  pickupDate: string,
  returnDate: string,
  location: string,
): AvailabilityResult {
  if (!vehicle.locations.includes(location)) {
    return {
      available: false,
      reasonCode: "notInHub",
      reason: `Not stationed in ${location}`,
    };
  }
  const hasOverlap = vehicle.bookedWindows.some(
    (w) => pickupDate <= w.end && returnDate >= w.start,
  );
  if (hasOverlap) {
    return {
      available: false,
      reasonCode: "booked",
      reason: "Booked for these dates",
    };
  }
  return { available: true };
}
