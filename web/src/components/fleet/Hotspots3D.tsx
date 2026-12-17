"use client";

import React from "react";
import { Html } from "@react-three/drei";
import type { Model3DHotspotAnchor } from "@/data/fleet";

export interface Hotspot3DItem {
  id: string;
  number: number;
  label: string;
  anchor: Model3DHotspotAnchor;
}

interface Hotspots3DProps {
  items: Hotspot3DItem[];
  activeId: string;
  visible: boolean;
  onSelect: (hotspotId: string, anchor: Model3DHotspotAnchor) => void;
}

export function Hotspots3D({ items, activeId, visible, onSelect }: Hotspots3DProps) {
  if (!visible) return null;

  return (
    <group>
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <Html
            key={item.id}
            position={item.anchor.position}
            center
            zIndexRange={[10, 0]}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(item.id, item.anchor);
              }}
              aria-label={`${item.number}. ${item.label}`}
              aria-pressed={active}
              className={`group inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-xs font-medium whitespace-nowrap shadow-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-evergreen ${
                active
                  ? "border-evergreen bg-evergreen text-brand-white"
                  : "border-evergreen/25 bg-brand-white/95 text-evergreen hover:border-evergreen"
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full text-[10px] font-semibold inline-flex items-center justify-center shrink-0 ${
                  active
                    ? "bg-brand-white text-evergreen"
                    : "bg-wf-surface text-evergreen border border-evergreen/20"
                }`}
              >
                {item.number}
              </span>
              <span className={active ? "inline pr-1" : "hidden sm:inline pr-1"}>
                {item.label}
              </span>
            </button>
          </Html>
        );
      })}
    </group>
  );
}
