"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PACKAGES } from "@/data/packages";
import type { VibeId } from "@/data/destinations";
import { ArrowRightIcon, SlidersIcon } from "@/components/ui/Icons";

interface VibeScene {
  id: string;
  label: string;
  caption: string;
  img: string;
  alt: string;
  /** Optional focal crop class while additional dedicated scene photos are being added */
  imgClass?: string;
}

interface VibeExperience {
  id: VibeId;
  num: string;
  moodBadge: string;
  pace: string;
  title: string;
  story: string;
  scenes: VibeScene[];
}

/**
 * Multi-image showcase data for each travel vibe.
 * To add dedicated photography for individual scenes, drop images into
 * `web/public/imgs/` and update each scene's `img` path below.
 */
const VIBE_EXPERIENCES: VibeExperience[] = [
  {
    id: "beach",
    num: "01",
    moodBadge: "Salt Air & Sunsets",
    pace: "Slow · Sun-Soaked",
    title: "Beach Chill",
    story:
      "Barefoot mornings, warm turquoise swells, and unhurried golden-hour drives along palm-fringed coves.",
    scenes: [
      {
        id: "beach-headland",
        label: "Palm Headlands",
        caption: "Red-earth cliffs & swaying coconut groves above rolling Indian Ocean surf",
        img: "/imgs/sebastian-latorre-VqPOeYqzK-M-unsplash.jpg",
        alt: "Coconut palms overlooking turquoise ocean surf on Sri Lanka's southern coast",
        imgClass: "object-center",
      },
      {
        id: "beach-bays",
        label: "Golden Bays",
        caption: "Sunlit turquoise coves from Mirissa to Galle's Dutch-colonial ramparts",
        img: "/imgs/sarmat-batagov-cuZbrYoimv8-unsplash.jpg",
        alt: "Aerial golden-hour view of Mirissa bay and southern Sri Lanka coastline",
        imgClass: "object-center",
      },
      {
        id: "beach-horizon",
        label: "Ocean Horizons",
        caption: "Dawn whale cruises, surf-town cafes, and barefoot sunset dinners",
        img: "/imgs/sebastian-latorre-VqPOeYqzK-M-unsplash.jpg",
        alt: "Warm coastal horizon and palm silhouettes at dusk in southern Sri Lanka",
        imgClass: "object-top scale-110",
      },
    ],
  },
  {
    id: "hill",
    num: "02",
    moodBadge: "Cloud Forests & Tea",
    pace: "Cool · Restorative",
    title: "Hill Country",
    story:
      "Crisp mountain mist, open-door highland train rides, and fresh Ceylon tea overlooking emerald valleys.",
    scenes: [
      {
        id: "hill-rail",
        label: "Scenic Rail Rides",
        caption: "Iconic blue highland trains gliding across stone arches in Ella",
        img: "/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg",
        alt: "Blue highland train gliding over the Nine Arch Bridge in lush Sri Lankan hills",
        imgClass: "object-center",
      },
      {
        id: "hill-ridges",
        label: "Misty Ridges",
        caption: "Sunrise hikes above cloud-draped peaks and cool mountain air",
        img: "/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg",
        alt: "Misty emerald ridges and forest canopies in Sri Lanka's central highlands",
        imgClass: "object-top scale-110",
      },
      {
        id: "hill-tea",
        label: "Ceylon Tea Trails",
        caption: "Winding estate roads, colonial tea bungalows, and cascading waterfalls",
        img: "/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg",
        alt: "Lush green highland valleys and tea country foliage in Ella",
        imgClass: "object-bottom scale-110",
      },
    ],
  },
  {
    id: "wildlife",
    num: "03",
    moodBadge: "Untamed & Wild",
    pace: "Raw · Adventurous",
    title: "Wildlife & Safari",
    story:
      "First-light 4x4 tracks through dry-zone jungles, river-bathing elephant herds, and golden dusk safaris.",
    scenes: [
      {
        id: "wildlife-herds",
        label: "River Elephants",
        caption: "Wild Asian elephant herds gathering along sunlit riverbanks",
        img: "/imgs/hlk-photography-elephants-6498609_1920.jpg",
        alt: "Wild Asian elephants wading together in a sunlit Sri Lankan river",
        imgClass: "object-center",
      },
      {
        id: "wildlife-jeep",
        label: "Private 4x4 Drives",
        caption: "Early-morning tracker drives into Yala and Udawalawe wilderness",
        img: "/imgs/hlk-photography-elephants-6498609_1920.jpg",
        alt: "Elephants crossing rocky river waters in Sri Lanka wildlife sanctuary",
        imgClass: "object-left scale-110",
      },
      {
        id: "wildlife-dusk",
        label: "Bush Sunsets",
        caption: "Quiet golden-hour wildlife encounters away from crowded trails",
        img: "/imgs/hlk-photography-elephants-6498609_1920.jpg",
        alt: "Herd of elephants bathed in warm afternoon sunlight along river rocks",
        imgClass: "object-right scale-110",
      },
    ],
  },
  {
    id: "family",
    num: "04",
    moodBadge: "Living History",
    pace: "Soulful · Timeless",
    title: "Culture & Heritage",
    story:
      "Sunrise climbs up ancient rock fortresses, lotus-lined temple courtyards, and 2,500-year-old kingdoms.",
    scenes: [
      {
        id: "culture-stupas",
        label: "Sacred Stupas",
        caption: "Towering whitewashed dagobas glowing in quiet morning light",
        img: "/imgs/ishan-kahapola-arachchi-fQe-2x2YflU-unsplash.jpg",
        alt: "Ancient whitewashed stupa rising above palms in warm sunrise light in Sri Lanka",
        imgClass: "object-center",
      },
      {
        id: "culture-kingdoms",
        label: "Ancient Kingdoms",
        caption: "Royal rock citadels, carved stone reservoirs, and UNESCO heritage trails",
        img: "/imgs/ishan-kahapola-arachchi-fQe-2x2YflU-unsplash.jpg",
        alt: "Historic monument skyline and palm silhouettes in Anuradhapura",
        imgClass: "object-top scale-110",
      },
      {
        id: "culture-stories",
        label: "Local Storytelling",
        caption: "Unrushed temple walks and authentic village kitchens with local hosts",
        img: "/imgs/ishan-kahapola-arachchi-fQe-2x2YflU-unsplash.jpg",
        alt: "Sacred courtyard greenery surrounding ancient Sri Lankan stupa",
        imgClass: "object-bottom scale-110",
      },
    ],
  },
];

export function VibeSection() {
  const [activeVibeId, setActiveVibeId] = useState<VibeId>("beach");
  const [sceneIndexByVibe, setSceneIndexByVibe] = useState<Record<VibeId, number>>({
    beach: 0,
    hill: 0,
    wildlife: 0,
    family: 0,
  });

  const activeVibe =
    VIBE_EXPERIENCES.find((v) => v.id === activeVibeId) ?? VIBE_EXPERIENCES[0];
  const activeMobileSceneIdx = sceneIndexByVibe[activeVibe.id] ?? 0;
  const activeMobileScene = activeVibe.scenes[activeMobileSceneIdx] ?? activeVibe.scenes[0];
  const activeMobileRouteCount = PACKAGES.filter((pkg) => pkg.vibe === activeVibe.id).length;

  const setVibeScene = (vibeId: VibeId, idx: number) => {
    const vibe = VIBE_EXPERIENCES.find((v) => v.id === vibeId);
    if (!vibe) return;
    const normalized = (idx + vibe.scenes.length) % vibe.scenes.length;
    setSceneIndexByVibe((prev) => ({ ...prev, [vibeId]: normalized }));
  };

  return (
    <section
      aria-labelledby="vibe-section-heading"
      className="w-full max-w-[1280px] mx-auto px-4 md:px-6 pt-12 pb-14 md:pt-16 md:pb-20"
    >
      {/* Editorial Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8 md:mb-10">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="w-6 h-[2px] rounded-full bg-[#D4A017]" aria-hidden="true" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A0762A]">
              Travel by Feeling
            </span>
          </div>
          <h2
            id="vibe-section-heading"
            className="font-display text-3xl sm:text-4xl md:text-[42px] font-extrabold tracking-tight text-[#0D261C] leading-[1.08]"
          >
            Start with a Vibe
          </h2>
          <p className="text-sm sm:text-base text-[#465C50] mt-2.5 leading-relaxed text-pretty">
            Choose the rhythm you&apos;re craving and preview the moments inside each journey—we&apos;ll
            shape the routes, chauffeur, and stays around how you want to feel.
          </p>
        </div>

        <Link
          href="/packages"
          className="group self-start md:self-end inline-flex items-center gap-2.5 rounded-full border border-[#D4C4A8] bg-[#FFFDFC] hover:border-[#0D261C] hover:bg-[#0D261C] hover:text-[#F7F1E5] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0D261C] transition-all duration-300 whitespace-nowrap shadow-xs"
        >
          <span>Explore All Routes</span>
          <ArrowRightIcon className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </Link>
      </div>

      {/* ================================================================= */}
      {/* DESKTOP (lg+): EXPANDING 4-PANEL ACCORDION + 3-PHOTO FILMSTRIP    */}
      {/* ================================================================= */}
      <div className="hidden lg:flex items-stretch gap-3.5 h-[560px] w-full">
        {VIBE_EXPERIENCES.map((vibe) => {
          const isExpanded = vibe.id === activeVibeId;
          const sceneIdx = sceneIndexByVibe[vibe.id] ?? 0;
          const currentScene = vibe.scenes[sceneIdx] ?? vibe.scenes[0];
          const routeCount = PACKAGES.filter((pkg) => pkg.vibe === vibe.id).length;

          return (
            <div
              key={vibe.id}
              className={`group relative overflow-hidden rounded-[28px] bg-[#0D261C] border transition-[flex-grow,border-color,box-shadow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isExpanded
                  ? "flex-[2.85] border-[#D4A017]/75 shadow-[0_28px_64px_rgba(13,38,28,0.28)]"
                  : "flex-[0.82] border-[#0D261C]/15 shadow-[0_14px_34px_rgba(13,38,28,0.12)] hover:border-[#D4A017]/45"
              }`}
            >
              {/* Full-Bleed Crossfading Scene Backdrop */}
              <div className="absolute inset-0 z-0">
                {vibe.scenes.map((scene, idx) => {
                  const isCurrentScene = idx === sceneIdx;
                  return (
                    <div
                      key={scene.id}
                      aria-hidden={!isCurrentScene}
                      className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                        isCurrentScene ? "opacity-100" : "opacity-0 pointer-events-none"
                      }`}
                    >
                      <Image
                        src={scene.img}
                        alt={scene.alt}
                        fill
                        sizes={isExpanded ? "55vw" : "20vw"}
                        className={`object-cover ${scene.imgClass ?? "object-center"} transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isExpanded
                            ? isCurrentScene
                              ? "scale-100"
                              : "scale-105"
                            : "scale-105 group-hover:scale-110"
                        }`}
                      />
                    </div>
                  );
                })}

                {/* Deep Forest Green Atmospheric Scrim */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 transition-opacity duration-500"
                  style={{
                    background: isExpanded
                      ? "linear-gradient(180deg, rgba(13, 38, 28, 0.45) 0%, rgba(13, 38, 28, 0.12) 34%, rgba(13, 38, 28, 0.62) 64%, rgba(13, 38, 28, 0.96) 100%)"
                      : "linear-gradient(180deg, rgba(13, 38, 28, 0.48) 0%, rgba(13, 38, 28, 0.30) 45%, rgba(13, 38, 28, 0.88) 100%)",
                  }}
                />
              </div>

              {isExpanded ? (
                /* EXPANDED PANEL CONTENT */
                <div className="relative z-10 h-full p-6 xl:p-7 flex flex-col justify-between">
                  {/* Top Bar: Mood Badge + Live Scene Caption + Photo Counter */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0D261C]/75 backdrop-blur-md border border-[#EFE6D5]/20 text-[11px] font-medium tracking-wide text-[#F7F1E5] shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E09F3E]" aria-hidden="true" />
                        <span>{vibe.moodBadge}</span>
                      </span>
                      <span
                        key={currentScene.id}
                        className="hero-text-rise hidden xl:inline-flex items-center px-3 py-1.5 rounded-full bg-[#F7F1E5]/12 backdrop-blur-md border border-[#EFE6D5]/15 text-[11px] font-medium text-[#EFE6D5] truncate"
                      >
                        {currentScene.caption}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0D261C]/65 backdrop-blur-md border border-[#EFE6D5]/15 text-xs font-semibold text-[#F7F1E5] tabular-nums shrink-0">
                      <span className="text-[#E09F3E]">0{sceneIdx + 1}</span>
                      <span className="text-[#C8D3CD]/70">/ 0{vibe.scenes.length}</span>
                    </div>
                  </div>

                  {/* Bottom Editorial Story + Interactive 3-Photo Filmstrip + CTA */}
                  <div className="flex flex-col gap-4">
                    <div key={`story-${vibe.id}`} className="hero-text-rise max-w-lg">
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E09F3E] mb-1.5">
                        {vibe.num} · {vibe.pace}
                      </span>
                      <h3 className="font-display text-3xl xl:text-4xl font-extrabold tracking-tight text-[#F7F1E5] leading-[1.05]">
                        {vibe.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#EFE6D5]/90 leading-relaxed text-pretty">
                        {vibe.story}
                      </p>
                    </div>

                    {/* Interactive 3-Thumbnail Photo Filmstrip */}
                    <div
                      role="group"
                      aria-label={`${vibe.title} photo gallery`}
                      className="grid grid-cols-3 gap-2.5 pt-1"
                    >
                      {vibe.scenes.map((scene, idx) => {
                        const isSelected = idx === sceneIdx;
                        return (
                          <button
                            key={scene.id}
                            type="button"
                            onClick={() => setVibeScene(vibe.id, idx)}
                            onMouseEnter={() => setVibeScene(vibe.id, idx)}
                            aria-pressed={isSelected}
                            className={`group/thumb relative h-[78px] xl:h-[86px] rounded-xl overflow-hidden text-left transition-all duration-300 cursor-pointer ${
                              isSelected
                                ? "ring-2 ring-[#D4A017] ring-offset-2 ring-offset-[#0D261C] shadow-lg"
                                : "border border-[#EFE6D5]/25 opacity-75 hover:opacity-100 hover:border-[#EFE6D5]/60"
                            }`}
                          >
                            <Image
                              src={scene.img}
                              alt={scene.label}
                              fill
                              sizes="180px"
                              className={`object-cover ${scene.imgClass ?? "object-center"} transition-transform duration-500 group-hover/thumb:scale-105`}
                            />
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-gradient-to-t from-[#0D261C]/90 via-[#0D261C]/20 to-transparent"
                            />
                            <span className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between gap-1">
                              <span className="text-[11px] font-semibold text-[#F7F1E5] truncate">
                                {scene.label}
                              </span>
                              <span
                                className={`w-1.5 h-1.5 rounded-full shrink-0 transition-colors ${
                                  isSelected ? "bg-[#E09F3E]" : "bg-[#F7F1E5]/40"
                                }`}
                              />
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Expanded Card Footer: Route Count + Gold Primary CTA */}
                    <div className="pt-3.5 border-t border-[#EFE6D5]/15 flex items-center justify-between gap-4">
                      <span className="text-xs font-medium text-[#C8D3CD]">
                        {routeCount} curated {routeCount === 1 ? "journey" : "journeys"} ready to
                        customize
                      </span>
                      <Link
                        href={`/packages?vibe=${vibe.id}`}
                        className="group/cta inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] text-xs xl:text-sm font-bold shadow-lg transition-colors whitespace-nowrap"
                      >
                        <span>Explore {vibe.title}</span>
                        <span className="w-7 h-7 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center">
                          <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-300 group-hover/cta:translate-x-0.5" />
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                /* COLLAPSED COMPANION PANEL BUTTON */
                <button
                  type="button"
                  onClick={() => setActiveVibeId(vibe.id)}
                  aria-expanded={false}
                  aria-label={`Expand ${vibe.title} experience`}
                  className="relative z-10 w-full h-full p-5 flex flex-col justify-between text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A017]"
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="font-display text-xs font-bold tracking-widest text-[#F7F1E5] tabular-nums px-2.5 py-1 rounded-full bg-[#0D261C]/65 backdrop-blur-md border border-[#EFE6D5]/20">
                      {vibe.num}
                    </span>
                    <span className="w-8 h-8 rounded-full bg-[#F7F1E5]/10 border border-[#EFE6D5]/20 text-[#F7F1E5] group-hover:bg-[#D4A017] group-hover:border-[#D4A017] group-hover:text-[#0D261C] flex items-center justify-center transition-all duration-300">
                      <ArrowRightIcon className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E09F3E]">
                      {vibe.moodBadge}
                    </span>
                    <h3 className="font-display text-xl font-extrabold tracking-tight text-[#F7F1E5] leading-snug">
                      {vibe.title}
                    </h3>
                    <span className="text-[11px] font-medium text-[#C8D3CD]/90 mt-0.5">
                      {vibe.scenes.length} moments · Click to preview
                    </span>
                  </div>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* MOBILE & TABLET (< lg): 4-VIBE SELECTOR + EXPANDED PHOTO GALLERY  */}
      {/* ================================================================= */}
      <div className="lg:hidden flex flex-col gap-3.5">
        {/* Compact 4-Vibe Selector (2x2 on phones, 4-across on tablets — zero overflow) */}
        <div
          role="tablist"
          aria-label="Choose a Sri Lanka travel vibe"
          className="grid grid-cols-2 sm:grid-cols-4 gap-2"
        >
          {VIBE_EXPERIENCES.map((vibe) => {
            const isSelected = vibe.id === activeVibe.id;
            return (
              <button
                key={vibe.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveVibeId(vibe.id)}
                className={`relative rounded-2xl px-3.5 py-2.5 text-left border transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? "bg-[#0D261C] text-[#F7F1E5] border-[#D4A017] shadow-md"
                    : "bg-[#FFFDFC] text-[#15382A] border-[#D4C4A8]/80 hover:border-[#0D261C]/40"
                }`}
              >
                <span
                  className={`block text-[10px] font-bold uppercase tracking-widest tabular-nums ${
                    isSelected ? "text-[#E09F3E]" : "text-[#A0762A]"
                  }`}
                >
                  {vibe.num}
                </span>
                <span className="block font-display text-xs sm:text-sm font-bold leading-snug truncate mt-0.5">
                  {vibe.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Mobile Showcase Card */}
        <div className="rounded-[26px] overflow-hidden bg-[#0D261C] text-[#F7F1E5] border border-[#D4A017]/40 shadow-[0_20px_48px_rgba(13,38,28,0.22)]">
          {/* Lead Full-Bleed Image Stage */}
          <div className="relative h-[300px] sm:h-[380px] w-full overflow-hidden">
            {activeVibe.scenes.map((scene, idx) => {
              const isCurrent = idx === activeMobileSceneIdx;
              return (
                <div
                  key={scene.id}
                  aria-hidden={!isCurrent}
                  className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                    isCurrent ? "opacity-100" : "opacity-0 pointer-events-none"
                  }`}
                >
                  <Image
                    src={scene.img}
                    alt={scene.alt}
                    fill
                    sizes="100vw"
                    className={`object-cover ${scene.imgClass ?? "object-center"}`}
                  />
                </div>
              );
            })}

            {/* Atmospheric Scrim */}
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(13, 38, 28, 0.42) 0%, rgba(13, 38, 28, 0.08) 42%, rgba(13, 38, 28, 0.92) 100%)",
              }}
            />

            {/* Top Bar: Mood Pill + Counter */}
            <div className="relative z-10 p-4 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0D261C]/75 backdrop-blur-md border border-[#EFE6D5]/20 text-[11px] font-medium text-[#F7F1E5]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E09F3E]" aria-hidden="true" />
                <span>{activeVibe.moodBadge}</span>
              </span>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0D261C]/70 backdrop-blur-md border border-[#EFE6D5]/15 text-[11px] font-semibold tabular-nums">
                <span className="text-[#E09F3E]">0{activeMobileSceneIdx + 1}</span>
                <span className="text-[#C8D3CD]/75">/ 0{activeVibe.scenes.length}</span>
              </span>
            </div>

            {/* Bottom Overlay inside Stage: Scene Caption + Prev/Next Scene Arrows */}
            <div className="absolute inset-x-0 bottom-0 z-10 p-4 flex items-end justify-between gap-3">
              <div key={activeMobileScene.id} className="hero-text-rise min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E09F3E]">
                  {activeMobileScene.label}
                </span>
                <p className="text-xs sm:text-sm text-[#F7F1E5]/95 leading-snug mt-0.5 text-pretty">
                  {activeMobileScene.caption}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setVibeScene(activeVibe.id, activeMobileSceneIdx - 1)}
                  aria-label="Previous experience photo"
                  className="w-8 h-8 rounded-full bg-[#0D261C]/80 border border-[#EFE6D5]/25 text-[#F7F1E5] flex items-center justify-center cursor-pointer"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setVibeScene(activeVibe.id, activeMobileSceneIdx + 1)}
                  aria-label="Next experience photo"
                  className="w-8 h-8 rounded-full bg-[#D4A017] text-[#0D261C] flex items-center justify-center cursor-pointer"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Mobile 3-Photo Interactive Filmstrip + Story + CTA */}
          <div className="p-4 sm:p-5 flex flex-col gap-4">
            <div
              role="group"
              aria-label={`${activeVibe.title} photo thumbnails`}
              className="grid grid-cols-3 gap-2"
            >
              {activeVibe.scenes.map((scene, idx) => {
                const isSelected = idx === activeMobileSceneIdx;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => setVibeScene(activeVibe.id, idx)}
                    aria-pressed={isSelected}
                    className={`relative aspect-[16/10] rounded-xl overflow-hidden text-left transition-all duration-300 cursor-pointer ${
                      isSelected
                        ? "ring-2 ring-[#D4A017] ring-offset-2 ring-offset-[#0D261C]"
                        : "border border-[#EFE6D5]/20 opacity-70"
                    }`}
                  >
                    <Image
                      src={scene.img}
                      alt={scene.label}
                      fill
                      sizes="33vw"
                      className={`object-cover ${scene.imgClass ?? "object-center"}`}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0D261C]/90 via-transparent to-transparent"
                    />
                    <span className="absolute bottom-1 left-1.5 right-1.5 text-[10px] font-semibold text-[#F7F1E5] truncate">
                      {scene.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E09F3E]">
                {activeVibe.pace}
              </span>
              <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#F7F1E5]">
                {activeVibe.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#EFE6D5]/88 leading-relaxed text-pretty">
                {activeVibe.story}
              </p>
            </div>

            <div className="pt-3 border-t border-[#EFE6D5]/15 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#C8D3CD]">
                {activeMobileRouteCount} curated{" "}
                {activeMobileRouteCount === 1 ? "journey" : "journeys"}
              </span>
              <Link
                href={`/packages?vibe=${activeVibe.id}`}
                className="inline-flex items-center gap-2.5 pl-5 pr-2 py-2 rounded-full bg-[#D4A017] hover:bg-[#E09F3E] text-[#0D261C] text-xs sm:text-sm font-bold shadow-md transition-colors whitespace-nowrap"
              >
                <span>Explore {activeVibe.title}</span>
                <span className="w-7 h-7 rounded-full bg-[#0D261C] text-[#E09F3E] flex items-center justify-center">
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Blend-Your-Own Invitation */}
      <div className="mt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl bg-[#FFFDFC] border border-[#D4C4A8]/70 px-5 py-4">
        <p className="text-xs sm:text-sm text-[#465C50]">
          <span className="font-semibold text-[#0D261C]">Can&apos;t pick just one?</span> Blend
          beaches, misty tea hills, wildlife &amp; ancient cities into a single private route.
        </p>
        <Link
          href="/build-your-trip"
          className="group inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0D261C] hover:text-[#A0762A] transition-colors whitespace-nowrap shrink-0"
        >
          <SlidersIcon className="w-4 h-4 text-[#D4A017]" />
          <span>Mix Your Own Vibe</span>
          <ArrowRightIcon className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
}
