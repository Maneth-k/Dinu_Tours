"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getPublicSupabaseClient } from "@/lib/supabase";
import {
  CURRENCY_RATES,
  DESTINATIONS,
  ROUTE_PRESETS,
  type BuilderVehicleId,
  type CurrencyCode,
  type DestinationStop,
  type FleetCategoryId,
  type RoutePreset,
} from "@/data/destinations";
import { PACKAGES, type TravelPackage } from "@/data/packages";
import {
  ADVENTURE_PICKUP_HUBS,
  ADVENTURE_SEASON_MATRIX,
  ADVENTURES,
  type AdventureExperience,
  type SeasonRegionRow,
} from "@/data/adventures";
import {
  BUILDER_ADDONS,
  BUILDER_VEHICLES,
  FLEET_VEHICLES,
  PARTNER_HOTELS,
  type BuilderAddon,
  type BuilderVehicleOption,
  type FleetVehicleSpec,
  type PartnerHotel,
} from "@/data/fleet";
import {
  RENTAL_INVENTORY,
  RENTAL_LOCATIONS,
  type RentalVehicle,
} from "@/data/rentals";

export interface LiveBusinessSettings {
  brandName: string;
  brandSubtitle: string;
  whatsappNumber: string;
  telegramHandle: string;
  phoneDisplay: string;
  email: string;
  officeAddress: string;
  officeHours: string;
  currencyRates: Record<CurrencyCode, number>;
  stayTierRates: {
    budget: number;
    mid: number;
    luxury: number;
  };
  rentalLocations: string[];
  adventurePickupHubs: string[];
  trustStats: {
    supportLabel: string;
    trustedTravelers: string;
  };
}

export const DEFAULT_BUSINESS_SETTINGS: LiveBusinessSettings = {
  brandName: "TrueWay Lanka",
  brandSubtitle: "Private Journeys",
  whatsappNumber: "94771234567",
  telegramHandle: "TrueWayLanka",
  phoneDisplay: "+94 77 123 4567",
  email: "hello@truewaylanka.lk",
  officeAddress: "Colombo 03, Western Province, Sri Lanka",
  officeHours: "Daily 08:00 – 22:00 IST · 24/7 Active Trip Support",
  currencyRates: { ...CURRENCY_RATES },
  stayTierRates: {
    budget: 12000,
    mid: 18000,
    luxury: 35000,
  },
  rentalLocations: [...RENTAL_LOCATIONS],
  adventurePickupHubs: [...ADVENTURE_PICKUP_HUBS],
  trustStats: {
    supportLabel: "24/7",
    trustedTravelers: "500+",
  },
};

export interface LiveCatalogState {
  source: "static" | "supabase";
  settings: LiveBusinessSettings;
  destinations: DestinationStop[];
  routePresets: RoutePreset[];
  packages: TravelPackage[];
  adventures: AdventureExperience[];
  adventureSeasons: SeasonRegionRow[];
  fleetVehicles: Record<FleetCategoryId, FleetVehicleSpec>;
  builderVehicles: BuilderVehicleOption[];
  rentalInventory: RentalVehicle[];
  rentalLocations: string[];
  adventurePickupHubs: string[];
  partnerHotels: PartnerHotel[];
  builderAddons: BuilderAddon[];
  getPackagesForDestination: (stopId: string) => TravelPackage[];
}

const DEFAULT_STATE: Omit<LiveCatalogState, "getPackagesForDestination"> = {
  source: "static",
  settings: DEFAULT_BUSINESS_SETTINGS,
  destinations: DESTINATIONS,
  routePresets: ROUTE_PRESETS,
  packages: PACKAGES,
  adventures: ADVENTURES,
  adventureSeasons: ADVENTURE_SEASON_MATRIX,
  fleetVehicles: FLEET_VEHICLES,
  builderVehicles: BUILDER_VEHICLES,
  rentalInventory: RENTAL_INVENTORY,
  rentalLocations: [...RENTAL_LOCATIONS],
  adventurePickupHubs: [...ADVENTURE_PICKUP_HUBS],
  partnerHotels: PARTNER_HOTELS,
  builderAddons: BUILDER_ADDONS,
};

const CatalogContext = createContext<LiveCatalogState>({
  ...DEFAULT_STATE,
  getPackagesForDestination: (stopId) =>
    PACKAGES.filter((pkg) => pkg.stops.includes(stopId)),
});

interface AdminFleetRow {
  id: string;
  tabLabel: string;
  modelName: string;
  seats: string;
  bags: string;
  mode: "Self-Drive" | "With Driver";
  bestFor: string;
  dailyRateLkr: number;
  builderVehicleId?: string;
  maxPax?: number;
  paxLabel?: string;
  rentalFilterType?: string;
  hotspots?: FleetVehicleSpec["hotspots"];
  fallback2dNotes?: string[];
}

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState(DEFAULT_STATE);

  useEffect(() => {
    const supabase = getPublicSupabaseClient();
    if (!supabase) return;

    let cancelled = false;

    async function loadFromSupabase() {
      if (!supabase) return;
      try {
        const [
          settingsRes,
          destRes,
          presetRes,
          pkgRes,
          advRes,
          seasonRes,
          fleetRes,
          rentalRes,
          hotelRes,
          addonRes,
        ] = await Promise.all([
          supabase.from("settings").select("value").eq("key", "business").maybeSingle(),
          supabase
            .from("destinations")
            .select("data")
            .eq("active", true)
            .order("sort_order", { ascending: true }),
          supabase
            .from("route_presets")
            .select("data")
            .eq("active", true)
            .order("sort_order", { ascending: true }),
          supabase
            .from("packages")
            .select("data")
            .eq("active", true)
            .order("sort_order", { ascending: true }),
          supabase
            .from("adventures")
            .select("data")
            .eq("active", true)
            .order("sort_order", { ascending: true }),
          supabase
            .from("adventure_seasons")
            .select("data")
            .order("sort_order", { ascending: true }),
          supabase
            .from("fleet_vehicles")
            .select("data")
            .eq("active", true)
            .order("sort_order", { ascending: true }),
          supabase
            .from("rental_vehicles")
            .select("data")
            .neq("status", "retired")
            .order("sort_order", { ascending: true }),
          supabase
            .from("partner_hotels")
            .select("data")
            .eq("active", true)
            .order("sort_order", { ascending: true }),
          supabase
            .from("builder_addons")
            .select("data")
            .eq("active", true)
            .order("sort_order", { ascending: true }),
        ]);

        if (cancelled) return;

        const nextSettings: LiveBusinessSettings = settingsRes.data?.value
          ? {
              ...DEFAULT_BUSINESS_SETTINGS,
              ...(settingsRes.data.value as Partial<LiveBusinessSettings>),
              currencyRates: {
                ...DEFAULT_BUSINESS_SETTINGS.currencyRates,
                ...((settingsRes.data.value as Partial<LiveBusinessSettings>).currencyRates ?? {}),
              },
              stayTierRates: {
                ...DEFAULT_BUSINESS_SETTINGS.stayTierRates,
                ...((settingsRes.data.value as Partial<LiveBusinessSettings>).stayTierRates ?? {}),
              },
              trustStats: {
                ...DEFAULT_BUSINESS_SETTINGS.trustStats,
                ...((settingsRes.data.value as Partial<LiveBusinessSettings>).trustStats ?? {}),
              },
            }
          : DEFAULT_BUSINESS_SETTINGS;

        const nextDestinations =
          destRes.data && destRes.data.length > 0
            ? (destRes.data.map((r) => r.data) as DestinationStop[])
            : DESTINATIONS;

        const nextPresets =
          presetRes.data && presetRes.data.length > 0
            ? (presetRes.data.map((r) => r.data) as RoutePreset[])
            : ROUTE_PRESETS;

        const nextPackages =
          pkgRes.data && pkgRes.data.length > 0
            ? (pkgRes.data.map((r) => r.data) as TravelPackage[])
            : PACKAGES;

        const nextAdventures =
          advRes.data && advRes.data.length > 0
            ? (advRes.data.map((r) => r.data) as AdventureExperience[])
            : ADVENTURES;

        const nextSeasons =
          seasonRes.data && seasonRes.data.length > 0
            ? (seasonRes.data.map((r) => r.data) as SeasonRegionRow[])
            : ADVENTURE_SEASON_MATRIX;

        const nextFleet: Record<FleetCategoryId, FleetVehicleSpec> = { ...FLEET_VEHICLES };
        const nextBuilderVehicles: BuilderVehicleOption[] = [...BUILDER_VEHICLES];

        if (fleetRes.data && fleetRes.data.length > 0) {
          const rows = fleetRes.data.map((r) => r.data as AdminFleetRow);
          for (const row of rows) {
            const cat = row.id as FleetCategoryId;
            if (cat in nextFleet) {
              nextFleet[cat] = {
                ...nextFleet[cat],
                tabLabel: row.tabLabel || nextFleet[cat].tabLabel,
                modelName: row.modelName || nextFleet[cat].modelName,
                seats: row.seats || nextFleet[cat].seats,
                bags: row.bags || nextFleet[cat].bags,
                mode: row.mode || nextFleet[cat].mode,
                bestFor: row.bestFor || nextFleet[cat].bestFor,
                dailyRateLkr: Number(row.dailyRateLkr) || nextFleet[cat].dailyRateLkr,
                hotspots:
                  Array.isArray(row.hotspots) && row.hotspots.length > 0
                    ? row.hotspots
                    : nextFleet[cat].hotspots,
                fallback2dNotes:
                  Array.isArray(row.fallback2dNotes) && row.fallback2dNotes.length > 0
                    ? row.fallback2dNotes
                    : nextFleet[cat].fallback2dNotes,
              };
            }
            if (row.builderVehicleId) {
              const bvIdx = nextBuilderVehicles.findIndex(
                (v) => v.id === (row.builderVehicleId as BuilderVehicleId),
              );
              if (bvIdx >= 0) {
                nextBuilderVehicles[bvIdx] = {
                  ...nextBuilderVehicles[bvIdx],
                  dailyRateLkr: Number(row.dailyRateLkr) || nextBuilderVehicles[bvIdx].dailyRateLkr,
                  maxPax: Number(row.maxPax) || nextBuilderVehicles[bvIdx].maxPax,
                };
              }
            }
          }
        }

        const nextRentals =
          rentalRes.data && rentalRes.data.length > 0
            ? (rentalRes.data.map((r) => r.data) as RentalVehicle[])
            : RENTAL_INVENTORY;

        const nextHotels =
          hotelRes.data && hotelRes.data.length > 0
            ? (hotelRes.data.map((r) => r.data) as PartnerHotel[])
            : PARTNER_HOTELS;

        const nextAddons =
          addonRes.data && addonRes.data.length > 0
            ? (addonRes.data.map((r) => r.data) as BuilderAddon[])
            : BUILDER_ADDONS;

        setState({
          source: "supabase",
          settings: nextSettings,
          destinations: nextDestinations,
          routePresets: nextPresets,
          packages: nextPackages,
          adventures: nextAdventures,
          adventureSeasons: nextSeasons,
          fleetVehicles: nextFleet,
          builderVehicles: nextBuilderVehicles,
          rentalInventory: nextRentals,
          rentalLocations:
            nextSettings.rentalLocations.length > 0
              ? nextSettings.rentalLocations
              : [...RENTAL_LOCATIONS],
          adventurePickupHubs:
            nextSettings.adventurePickupHubs.length > 0
              ? nextSettings.adventurePickupHubs
              : [...ADVENTURE_PICKUP_HUBS],
          partnerHotels: nextHotels,
          builderAddons: nextAddons,
        });
      } catch {
        // Silently keep static defaults if network/Supabase is unreachable
      }
    }

    void loadFromSupabase();
    return () => {
      cancelled = true;
    };
  }, []);

  const value: LiveCatalogState = useMemo(
    () => ({
      ...state,
      getPackagesForDestination: (stopId: string) =>
        state.packages
          .filter((pkg) => pkg.stops.includes(stopId))
          .sort((a, b) => {
            const scoreA = (a.isSpecialOffer ? 2 : 0) + (a.featured ? 1 : 0);
            const scoreB = (b.isSpecialOffer ? 2 : 0) + (b.featured ? 1 : 0);
            return scoreB - scoreA;
          }),
    }),
    [state],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): LiveCatalogState {
  return useContext(CatalogContext);
}
