export type RentalVehicleType = "scooter" | "tuk";

export interface BookedWindow {
  start: string; // YYYY-MM-DD
  end: string;   // YYYY-MM-DD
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
  },
  {
    id: "bajaj-re-tuk",
    name: "Bajaj RE Tuk-Tuk",
    type: "tuk",
    dailyRateLkr: 5500,
    specs: ["Self-Drive", "Permit Help", "Insurance"],
    locations: ["Colombo", "Galle", "Mirissa", "Ella"],
    bookedWindows: [{ start: "2026-12-20", end: "2026-12-23" }],
  },
  {
    id: "yamaha-nmax",
    name: "Yamaha NMAX 155cc",
    type: "scooter",
    dailyRateLkr: 5200,
    specs: ["Self-Drive", "2 Helmets", "ABS Brakes"],
    locations: ["Colombo", "Galle", "Mirissa"],
    bookedWindows: [{ start: "2026-12-14", end: "2026-12-20" }],
  },
  {
    id: "tvs-ntorq",
    name: "TVS NTorq 125cc",
    type: "scooter",
    dailyRateLkr: 4000,
    specs: ["Self-Drive", "2 Helmets", "Phone Mount"],
    locations: ["Colombo", "Galle", "Mirissa", "Ella", "Kandy"],
    bookedWindows: [{ start: "2026-12-26", end: "2026-12-30" }],
  },
  {
    id: "piaggio-ape",
    name: "Piaggio Ape Tuk-Tuk",
    type: "tuk",
    dailyRateLkr: 6200,
    specs: ["Self-Drive", "Roof Rack", "Insurance"],
    locations: ["Colombo", "Galle", "Mirissa"],
    bookedWindows: [{ start: "2026-12-22", end: "2026-12-26" }],
  },
  {
    id: "honda-pcx",
    name: "Honda PCX 160cc",
    type: "scooter",
    dailyRateLkr: 6000,
    specs: ["Self-Drive", "2 Helmets", "USB Charger"],
    locations: ["Colombo", "Kandy", "Ella"],
    bookedWindows: [{ start: "2026-12-12", end: "2026-12-18" }],
  },
];

export function isVehicleAvailable(
  vehicle: RentalVehicle,
  pickupDate: string,
  returnDate: string,
  location: string
): { available: boolean; reason?: string } {
  if (!vehicle.locations.includes(location)) {
    return { available: false, reason: `Not stationed in ${location}` };
  }
  const hasOverlap = vehicle.bookedWindows.some(
    (w) => pickupDate <= w.end && returnDate >= w.start
  );
  if (hasOverlap) {
    return { available: false, reason: "Booked for these dates" };
  }
  return { available: true };
}
