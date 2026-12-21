"use client";

import React from "react";
import { DESTINATIONS } from "@/data/destinations";

interface RouteMiniMapProps {
  stops: string[];
  titleLabel: string;
  distanceLabel: string;
  kmText: string;
  emptyText: string;
}

export function RouteMiniMap({
  stops,
  titleLabel,
  distanceLabel,
  kmText,
  emptyText,
}: RouteMiniMapProps) {
  const resolvedStops = stops
    .map((id) => DESTINATIONS.find((d) => d.id === id))
    .filter((d): d is (typeof DESTINATIONS)[number] => Boolean(d));

  const polylinePoints = resolvedStops.map((d) => `${d.mapX},${d.mapY}`).join(" ");

  return (
    <div className="rounded-2xl bg-[#0D261C] text-[#F7F1E5] border border-[#EFE6D5]/12 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4 min-w-0">
        {/* Schematic Sri Lanka SVG Map */}
        <div className="w-20 h-24 rounded-xl bg-[#15382A] border border-[#EFE6D5]/12 flex items-center justify-center shrink-0 p-1.5">
          <svg
            viewBox="0 0 260 360"
            className="w-full h-full"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M124 22C136 22 148 34 150 50C152 66 164 88 176 112C190 140 202 172 198 208C194 244 176 286 150 314C132 334 106 338 90 326C72 312 66 280 62 248C58 214 54 182 64 150C74 118 82 88 92 60C100 38 112 22 124 22Z"
              fill="#0D261C"
              stroke="#C79940"
              strokeWidth="4"
              strokeOpacity="0.65"
            />
            {resolvedStops.length > 1 && (
              <polyline
                fill="none"
                stroke="#E09F3E"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="12 10"
                points={polylinePoints}
              />
            )}
            {resolvedStops.map((stop, idx) => {
              const isEndpoint = idx === 0 || idx === resolvedStops.length - 1;
              return (
                <g key={`${stop.id}-${idx}`}>
                  <circle
                    cx={stop.mapX}
                    cy={stop.mapY}
                    r={isEndpoint ? 11 : 8}
                    fill={isEndpoint ? "#D4A017" : "#F7F1E5"}
                    stroke="#0D261C"
                    strokeWidth="4"
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Route Sequence */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <span className="text-[11px] font-semibold text-[#E09F3E]">
            {titleLabel}
          </span>
          {resolvedStops.length > 0 ? (
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs sm:text-sm font-medium text-[#F7F1E5]">
              {resolvedStops.map((stop, idx) => (
                <React.Fragment key={`trail-${stop.id}-${idx}`}>
                  <span className="inline-flex items-center gap-1">
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        idx === 0 || idx === resolvedStops.length - 1
                          ? "bg-[#E09F3E]"
                          : "bg-[#F7F1E5]/55"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{stop.name}</span>
                  </span>
                  {idx < resolvedStops.length - 1 && (
                    <span className="text-[#E09F3E]/70" aria-hidden="true">
                      →
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          ) : (
            <span className="text-xs text-[#C8D3CD]">{emptyText}</span>
          )}
        </div>
      </div>

      {/* Right Distance Readout */}
      <div className="sm:pl-4 sm:border-l sm:border-[#EFE6D5]/12 flex sm:flex-col items-baseline sm:items-end justify-between gap-1 shrink-0">
        <span className="text-[11px] font-medium text-[#C8D3CD]">
          {distanceLabel}
        </span>
        <span className="font-display text-xl sm:text-2xl font-extrabold text-[#E09F3E] tabular-nums">
          {kmText}
        </span>
      </div>
    </div>
  );
}
