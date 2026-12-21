"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { IslandExplorerMap } from "@/components/map/IslandExplorerMap";
import { MAP_CATEGORIES, type MapCategoryId } from "@/data/destinations";

export function MapPageClient() {
  const searchParams = useSearchParams();
  const stopParam = searchParams.get("stop") ?? undefined;
  const catParam = searchParams.get("category");
  const validCategory: MapCategoryId | "all" =
    catParam && MAP_CATEGORIES.some((c) => c.id === catParam)
      ? (catParam as MapCategoryId)
      : "all";

  return (
    <IslandExplorerMap
      variant="page"
      initialStopId={stopParam}
      initialCategory={validCategory}
      showHeader
    />
  );
}
