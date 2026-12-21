"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  MAP_CATEGORIES,
  MAP_CATEGORY_BY_ID,
  type DestinationStop,
  type MapCategoryId,
} from "@/data/destinations";

export type BasemapId = "vibrant" | "satellite" | "topo";

interface TileConfig {
  url: string;
  attribution: string;
  maxZoom: number;
}

const TILE_LAYERS: Record<BasemapId, TileConfig> = {
  vibrant: {
    url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
    attribution: "&copy; OpenStreetMap &copy; CARTO",
    maxZoom: 18,
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri, Maxar, Earthstar Geographics",
    maxZoom: 18,
  },
  topo: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri, Garmin, USGS",
    maxZoom: 18,
  },
};

const SRI_LANKA_BOUNDS: L.LatLngBoundsExpression = [
  [5.82, 79.48],
  [9.88, 81.96],
];

const SRI_LANKA_MAX_BOUNDS: L.LatLngBoundsExpression = [
  [4.5, 77.6],
  [11.2, 83.8],
];

export interface SriLankaLeafletMapProps {
  destinations: DestinationStop[];
  allDestinations: DestinationStop[];
  selectedId: string;
  onSelectDestination: (id: string) => void;
  basemap: BasemapId;
  onChangeBasemap: (mode: BasemapId) => void;
  activeCategory: MapCategoryId | "all";
  onToggleCategory: (category: MapCategoryId) => void;
  activeRouteStops: string[] | null;
  activeRouteTitle: string | null;
  onClearRoute: () => void;
  routeFitVersion: number;
  flyVersion: number;
  allowScrollZoom?: boolean;
  labels: {
    vibrant: string;
    vibrantShort: string;
    satellite: string;
    satelliteShort: string;
    topo: string;
    topoShort: string;
    resetIsland: string;
    fitVisible: string;
    zoomIn: string;
    zoomOut: string;
    specialDeal: string;
    showingRoute: string;
    clearRoute: string;
    categories: Record<MapCategoryId, string>;
    destinationNames: Record<string, string>;
  };
}

function buildPinHtml(
  dest: DestinationStop,
  isSelected: boolean,
  routeOrder: number | null
): string {
  const cat = MAP_CATEGORY_BY_ID[dest.category];
  const halo = isSelected
    ? `<span class="tw-pin-halo" style="background:${cat.ringColor};"></span>`
    : "";
  const dealBadge = dest.hasSpecialOffer
    ? `<span class="tw-pin-deal-badge" aria-hidden="true">
         <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor">
           <polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/>
         </svg>
       </span>`
    : "";
  const orderBadge =
    routeOrder !== null
      ? `<span class="tw-pin-route-order">${routeOrder}</span>`
      : "";

  const pinSvg = `<svg width="${isSelected ? 17 : 14}" height="${
    isSelected ? 17 : 14
  }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z"/>
    <circle cx="12" cy="10" r="2.2"/>
  </svg>`;

  const classes = [
    "tw-pin-hit",
    isSelected ? "is-selected" : "",
    routeOrder !== null ? "is-route-stop" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return `<div class="${classes}">
    ${halo}
    <span class="tw-pin-circle" style="background:${cat.color};">${pinSvg}</span>
    ${dealBadge}
    ${orderBadge}
  </div>`;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function SriLankaLeafletMap({
  destinations,
  allDestinations,
  selectedId,
  onSelectDestination,
  basemap,
  onChangeBasemap,
  activeCategory,
  onToggleCategory,
  activeRouteStops,
  activeRouteTitle,
  onClearRoute,
  routeFitVersion,
  flyVersion,
  allowScrollZoom = true,
  labels,
}: SriLankaLeafletMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelectDestination);
  const hasMountedFlyRef = useRef(false);

  useEffect(() => {
    onSelectRef.current = onSelectDestination;
  }, [onSelectDestination]);

  // 1. Initialize Leaflet map instance once
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [7.8731, 80.72],
      zoom: 7,
      minZoom: 6,
      maxZoom: 16,
      zoomControl: false,
      scrollWheelZoom: allowScrollZoom,
      maxBounds: SRI_LANKA_MAX_BOUNDS,
      maxBoundsViscosity: 0.85,
      attributionControl: true,
    });

    map.fitBounds(SRI_LANKA_BOUNDS, { padding: [26, 26] });

    const routeGroup = L.layerGroup().addTo(map);
    const markersGroup = L.layerGroup().addTo(map);

    mapRef.current = map;
    routeLayerRef.current = routeGroup;
    markersLayerRef.current = markersGroup;

    // Ensure Leaflet recalculates size cleanly on layout transitions
    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    const handleResize = () => map.invalidateSize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", handleResize);
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      routeLayerRef.current = null;
    };
  }, [allowScrollZoom]);

  // 2. Switch basemap tile layer cleanly
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    const cfg = TILE_LAYERS[basemap];
    const nextLayer = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    }).addTo(map);

    tileLayerRef.current = nextLayer;
  }, [basemap]);

  // 3. Render category-coded pins & active tooltip
  useEffect(() => {
    const group = markersLayerRef.current;
    if (!group) return;

    group.clearLayers();

    // Ensure route stops are visible even if filtered when a route is previewed
    const visibleMap = new Map<string, DestinationStop>();
    for (const d of destinations) visibleMap.set(d.id, d);
    if (activeRouteStops) {
      for (const stopId of activeRouteStops) {
        if (!visibleMap.has(stopId)) {
          const found = allDestinations.find((d) => d.id === stopId);
          if (found) visibleMap.set(found.id, found);
        }
      }
    }

    const pinsToRender = Array.from(visibleMap.values());

    pinsToRender.forEach((dest) => {
      const isSelected = dest.id === selectedId;
      const routeIdx = activeRouteStops ? activeRouteStops.indexOf(dest.id) : -1;
      const routeOrder = routeIdx >= 0 ? routeIdx + 1 : null;
      const cat = MAP_CATEGORY_BY_ID[dest.category];
      const localizedName = labels.destinationNames[dest.id] || dest.name;

      const icon = L.divIcon({
        className: "tw-pin-divicon",
        html: buildPinHtml(dest, isSelected, routeOrder),
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });

      const marker = L.marker([dest.lat, dest.lng], {
        icon,
        zIndexOffset: isSelected ? 1000 : routeOrder !== null ? 600 : dest.hasSpecialOffer ? 200 : 0,
        alt: localizedName,
      });

      const tooltipHtml = `<span class="tw-pin-tooltip-inner"><span class="tw-pin-tooltip-dot" style="background:${cat.color};"></span><span>${escapeHtml(
        localizedName
      )}</span></span>`;

      marker.bindTooltip(tooltipHtml, {
        direction: "top",
        offset: [0, isSelected ? -22 : -18],
        permanent: isSelected,
        className: "tw-pin-tooltip",
        opacity: 1,
      });

      marker.on("click", () => {
        onSelectRef.current(dest.id);
      });

      marker.addTo(group);
    });
  }, [destinations, allDestinations, selectedId, activeRouteStops, labels.destinationNames]);

  // 4. Render multi-stop golden route polyline when a package is previewed
  useEffect(() => {
    const routeGroup = routeLayerRef.current;
    if (!routeGroup) return;

    routeGroup.clearLayers();
    if (!activeRouteStops || activeRouteStops.length < 2) return;

    const coords: L.LatLngExpression[] = activeRouteStops
      .map((id) => allDestinations.find((d) => d.id === id))
      .filter((d): d is DestinationStop => Boolean(d))
      .map((d) => [d.lat, d.lng]);

    if (coords.length < 2) return;

    // Dark evergreen casing underneath for high contrast on both Topo and Satellite
    L.polyline(coords, {
      color: "#0D261C",
      weight: 6,
      opacity: 0.72,
      lineCap: "round",
      lineJoin: "round",
    }).addTo(routeGroup);

    // Golden dashed route line on top
    L.polyline(coords, {
      color: "#E09F3E",
      weight: 3.2,
      opacity: 0.98,
      dashArray: "8 8",
      lineCap: "round",
      lineJoin: "round",
    }).addTo(routeGroup);
  }, [activeRouteStops, allDestinations]);

  // 5. Fly smoothly to selected destination on explicit user selection
  useEffect(() => {
    if (!hasMountedFlyRef.current) {
      hasMountedFlyRef.current = true;
      return;
    }
    const map = mapRef.current;
    if (!map) return;
    const target = allDestinations.find((d) => d.id === selectedId);
    if (!target) return;

    map.flyTo([target.lat, target.lng], 9, {
      duration: 0.75,
      easeLinearity: 0.25,
    });
  }, [selectedId, flyVersion, allDestinations]);

  // 6. Fit route bounds when a user explicitly taps "Show Route on Map"
  useEffect(() => {
    if (routeFitVersion === 0) return;
    const map = mapRef.current;
    if (!map || !activeRouteStops || activeRouteStops.length < 2) return;

    const points = activeRouteStops
      .map((id) => allDestinations.find((d) => d.id === id))
      .filter((d): d is DestinationStop => Boolean(d))
      .map((d) => L.latLng(d.lat, d.lng));

    if (points.length >= 2) {
      map.fitBounds(L.latLngBounds(points), {
        padding: [56, 56],
        maxZoom: 9,
        animate: true,
        duration: 0.7,
      });
    }
  }, [routeFitVersion, activeRouteStops, allDestinations]);

  const handleResetIsland = () => {
    const map = mapRef.current;
    if (!map) return;
    map.fitBounds(SRI_LANKA_BOUNDS, { padding: [26, 26], animate: true });
  };

  const handleFitVisible = () => {
    const map = mapRef.current;
    if (!map) return;
    if (destinations.length === 0) {
      handleResetIsland();
      return;
    }
    if (destinations.length === 1) {
      const only = destinations[0];
      map.flyTo([only.lat, only.lng], 10, { duration: 0.7 });
      return;
    }
    const bounds = L.latLngBounds(destinations.map((d) => L.latLng(d.lat, d.lng)));
    map.fitBounds(bounds, { padding: [46, 46], maxZoom: 10, animate: true });
  };

  const handleZoom = (delta: number) => {
    const map = mapRef.current;
    if (!map) return;
    map.setZoom(map.getZoom() + delta);
  };

  return (
    <div className="relative w-full h-full min-h-[340px] rounded-[24px] overflow-hidden border border-[#D4C4A8]/80 shadow-[0_20px_50px_rgba(13,38,28,0.18)] bg-[#0B2430]">
      {/* Leaflet Canvas Mount */}
      <div
        ref={containerRef}
        className="tw-leaflet-map w-full h-full z-0"
        role="region"
        aria-label="Interactive Sri Lanka Destinations Map"
      />

      {/* TOP-LEFT: Basemap Layer Switcher */}
      <div className="pointer-events-none absolute top-3 left-3 right-24 sm:right-auto z-[400] flex items-center">
        <div
          role="group"
          aria-label="Map style"
          className="pointer-events-auto inline-flex items-center gap-0.5 rounded-full bg-[#FFFDFC]/95 backdrop-blur-md p-1 border border-[#D4C4A8]/80 shadow-[0_8px_24px_rgba(13,38,28,0.22)]"
        >
          {(
            [
              { id: "vibrant" as const, full: labels.vibrant, short: labels.vibrantShort },
              { id: "satellite" as const, full: labels.satellite, short: labels.satelliteShort },
              { id: "topo" as const, full: labels.topo, short: labels.topoShort },
            ] as const
          ).map((layer) => {
            const active = basemap === layer.id;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => onChangeBasemap(layer.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-[#0D261C] text-[#F7F1E5] shadow-xs"
                    : "text-[#15382A] hover:bg-[#EFE6D5]"
                }`}
              >
                {layer.id === "vibrant" && (
                  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                    <line x1="9" y1="3" x2="9" y2="18" />
                    <line x1="15" y1="6" x2="15" y2="21" />
                  </svg>
                )}
                {layer.id === "satellite" && (
                  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M3.6 9h16.8M3.6 15h16.8M12 3a13 13 0 0 0 0 18M12 3a13 13 0 0 1 0 18" />
                  </svg>
                )}
                {layer.id === "topo" && (
                  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 19l6-11 4 7 3-4 5 8H3z" />
                  </svg>
                )}
                <span className="hidden sm:inline">{layer.full}</span>
                <span className="sm:hidden">{layer.short}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TOP-RIGHT: Camera Controls (Reset Island / Fit Visible) */}
      <div className="pointer-events-none absolute top-3 right-3 z-[400] flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleResetIsland}
          title={labels.resetIsland}
          aria-label={labels.resetIsland}
          className="pointer-events-auto inline-flex items-center justify-center gap-1.5 h-9 px-2.5 sm:px-3.5 rounded-full bg-[#FFFDFC]/95 hover:bg-white backdrop-blur-md border border-[#D4C4A8]/80 text-[#0D261C] text-xs font-semibold shadow-[0_8px_24px_rgba(13,38,28,0.22)] transition-colors cursor-pointer"
        >
          <svg className="w-3.5 h-3.5 text-[#A0762A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          <span className="hidden sm:inline">{labels.resetIsland}</span>
        </button>

        <button
          type="button"
          onClick={handleFitVisible}
          title={labels.fitVisible}
          aria-label={labels.fitVisible}
          className="pointer-events-auto inline-flex items-center justify-center gap-1.5 h-9 px-2.5 sm:px-3.5 rounded-full bg-[#FFFDFC]/95 hover:bg-white backdrop-blur-md border border-[#D4C4A8]/80 text-[#0D261C] text-xs font-semibold shadow-[0_8px_24px_rgba(13,38,28,0.22)] transition-colors cursor-pointer"
        >
          <svg className="w-3.5 h-3.5 text-[#A0762A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="15 3 21 3 21 9" />
            <polyline points="9 21 3 21 3 15" />
            <line x1="21" y1="3" x2="14" y2="10" />
            <line x1="3" y1="21" x2="10" y2="14" />
          </svg>
          <span className="hidden sm:inline">{labels.fitVisible}</span>
        </button>
      </div>

      {/* ACTIVE ROUTE BANNER (Shown whenever a multi-stop package route is previewed) */}
      {activeRouteTitle && (
        <div className="pointer-events-none absolute top-14 sm:top-16 inset-x-3 z-[400] flex justify-center">
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-[#0D261C]/92 backdrop-blur-md border border-[#D4A017]/65 px-3.5 py-1.5 text-xs text-[#F7F1E5] shadow-lg max-w-full">
            <span className="w-2 h-2 rounded-full bg-[#E09F3E] shrink-0" aria-hidden="true" />
            <span className="truncate font-semibold">
              {labels.showingRoute}: <span className="text-[#E09F3E]">{activeRouteTitle}</span>
            </span>
            <button
              type="button"
              onClick={onClearRoute}
              aria-label={labels.clearRoute}
              className="ml-1 rounded-full bg-[#F7F1E5]/15 hover:bg-[#D4A017] hover:text-[#0D261C] px-2 py-0.5 text-[10px] font-bold transition-colors cursor-pointer shrink-0"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* BOTTOM-LEFT: Interactive Category Legend (Desktop/Tablet sm+ only so mobile coastline stays clear) */}
      <div className="pointer-events-none hidden sm:flex absolute bottom-7 left-3 z-[400] max-w-[calc(100%-90px)]">
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-2xl bg-[#FFFDFC]/95 backdrop-blur-md px-2.5 py-2 border border-[#D4C4A8]/80 shadow-[0_10px_28px_rgba(13,38,28,0.22)]">
          {MAP_CATEGORIES.map((cat) => {
            const selected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onToggleCategory(cat.id)}
                aria-pressed={selected}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                  selected
                    ? "bg-[#0D261C] text-[#F7F1E5] shadow-xs"
                    : "text-[#15382A] hover:bg-[#EFE6D5]"
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: cat.color }}
                  aria-hidden="true"
                />
                <span>{labels.categories[cat.id]}</span>
              </button>
            );
          })}
          <span
            className="hidden md:inline-flex items-center gap-1 pl-2 ml-0.5 border-l border-[#D4C4A8]/80 text-[11px] font-semibold text-[#A0762A]"
            title={labels.specialDeal}
          >
            <svg className="w-3 h-3 text-[#D4A017]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2" />
            </svg>
            <span>{labels.specialDeal}</span>
          </span>
        </div>
      </div>

      {/* BOTTOM-RIGHT: Custom Branded Zoom Controls */}
      <div className="pointer-events-none absolute bottom-7 right-3 z-[400] flex flex-col gap-1">
        <div className="pointer-events-auto flex flex-col rounded-xl overflow-hidden bg-[#FFFDFC]/95 backdrop-blur-md border border-[#D4C4A8]/80 shadow-[0_10px_24px_rgba(13,38,28,0.24)]">
          <button
            type="button"
            onClick={() => handleZoom(1)}
            aria-label={labels.zoomIn}
            className="w-9 h-9 flex items-center justify-center text-[#0D261C] hover:bg-[#EFE6D5] transition-colors cursor-pointer text-lg font-bold leading-none border-b border-[#D4C4A8]/60"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => handleZoom(-1)}
            aria-label={labels.zoomOut}
            className="w-9 h-9 flex items-center justify-center text-[#0D261C] hover:bg-[#EFE6D5] transition-colors cursor-pointer text-lg font-bold leading-none"
          >
            −
          </button>
        </div>
      </div>
    </div>
  );
}
