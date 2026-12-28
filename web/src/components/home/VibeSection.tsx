"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PACKAGES } from "@/data/packages";

type VibeCardId =
  | "beach"
  | "hill"
  | "hiking"
  | "adventure"
  | "wildlife"
  | "family";

interface VibeCardConfig {
  id: VibeCardId;
  num: string;
  img: string;
  alt: string;
  href: string;
  imgClass?: string;
  baseScaleClass?: string;
  hoverScaleClass?: string;
  routeCount: number;
  countMode: "curated" | "custom";
}

function getVibeConfigs(): VibeCardConfig[] {
  const beachCount = PACKAGES.filter((pkg) => pkg.vibe === "beach").length;
  const hillCount = PACKAGES.filter((pkg) => pkg.vibe === "hill").length;
  const wildlifeCount = PACKAGES.filter((pkg) => pkg.vibe === "wildlife").length;
  const familyCount = PACKAGES.filter((pkg) => pkg.vibe === "family").length;
  const ellaStopCount = PACKAGES.filter((pkg) => pkg.stops.includes("ella")).length;
  const activeCount = PACKAGES.filter((pkg) => pkg.pace === "active").length;

  return [
    {
      id: "beach",
      num: "01",
      img: "/imgs/sebastian-latorre-VqPOeYqzK-M-unsplash.jpg",
      alt: "Coconut palms overlooking turquoise ocean surf on Sri Lanka's southern coast",
      href: "/packages?vibe=beach",
      imgClass: "object-center",
      routeCount: beachCount,
      countMode: "curated",
    },
    {
      id: "hill",
      num: "02",
      img: "/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg",
      alt: "Blue highland train gliding over the Nine Arch Bridge in lush Sri Lankan hills",
      href: "/packages?vibe=hill",
      imgClass: "object-center",
      routeCount: hillCount,
      countMode: "curated",
    },
    {
      id: "hiking",
      num: "03",
      img: "/imgs/hiking.jpg",
      alt: "Hiker overlooking a towering misty waterfall framed by dark cliffs and forest canopy",
      href: "/adventure?category=hiking",
      imgClass: "object-[32%_45%]",
      routeCount: ellaStopCount,
      countMode: "curated",
    },
    {
      id: "adventure",
      num: "04",
      img: "/imgs/white-water-rafting-in-kitulgala.jpg",
      alt: "Group of rafters paddling through white-water rapids surrounded by river boulders",
      href: "/adventure",
      imgClass: "object-center",
      baseScaleClass: "scale-[1.16]",
      hoverScaleClass: "group-hover:scale-[1.22]",
      routeCount: activeCount,
      countMode: "custom",
    },
    {
      id: "wildlife",
      num: "05",
      img: "/imgs/hlk-photography-elephants-6498609_1920.jpg",
      alt: "Wild Asian elephants wading together in a sunlit Sri Lankan river",
      href: "/packages?vibe=wildlife",
      imgClass: "object-center",
      routeCount: wildlifeCount,
      countMode: "curated",
    },
    {
      id: "family",
      num: "06",
      img: "/imgs/ishan-kahapola-arachchi-fQe-2x2YflU-unsplash.jpg",
      alt: "Ancient whitewashed stupa rising above palms in warm sunrise light in Sri Lanka",
      href: "/packages?vibe=family",
      imgClass: "object-center",
      routeCount: familyCount,
      countMode: "curated",
    },
  ];
}

function mod(value: number, modulus: number): number {
  if (modulus <= 0) return 0;
  return ((value % modulus) + modulus) % modulus;
}

function shortestModularDelta(from: number, to: number, period: number): number {
  let delta = mod(to - from, period);
  if (delta > period / 2) {
    delta -= period;
  }
  return delta;
}

function getLeadInset(viewportWidth: number): number {
  if (viewportWidth >= 1024) {
    return 0;
  }
  return viewportWidth >= 768 ? 24 : 16;
}

function ChevronLeftIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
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
  );
}

function ChevronRightIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

function PauseIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  );
}

function PlayIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14Z" />
    </svg>
  );
}

const LOOP_COPIES = [0, 1, 2] as const;

export function VibeSection() {
  const t = useTranslations("vibes");
  const vibes = useMemo(() => getVibeConfigs(), []);

  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const firstSetRef = useRef<HTMLDivElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isDraggingUI, setIsDraggingUI] = useState(false);

  // Animation state kept in refs for zero-re-render 60/120fps motion
  const setWidthRef = useRef(0);
  const leadInsetRef = useRef(16);
  const offsetRef = useRef(0);
  const hasInitializedOffsetRef = useRef(false);
  const cruiseVelRef = useRef(0);
  const inertiaVelRef = useRef(0);
  const resumeAtRef = useRef(0);

  const inViewRef = useRef(false);
  const autoPlayRef = useRef(true);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const lastActiveIdxRef = useRef(0);

  const glideRef = useRef<{
    active: boolean;
    startOffset: number;
    delta: number;
    startTime: number;
    duration: number;
  }>({
    active: false,
    startOffset: 0,
    delta: 0,
    startTime: 0,
    duration: 620,
  });

  const dragRef = useRef<{
    active: boolean;
    mode: "mouse" | "touch" | null;
    axis: "x" | "y" | null;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    moved: boolean;
    velX: number;
  }>({
    active: false,
    mode: null,
    axis: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    moved: false,
    velX: 0,
  });

  const syncActiveFromOffset = useCallback(() => {
    const setWidth = setWidthRef.current;
    if (setWidth <= 0) return;
    const stride = setWidth / vibes.length;
    const leadingPos = mod(offsetRef.current + leadInsetRef.current + stride * 0.35, setWidth);
    const idx = Math.floor(leadingPos / stride) % vibes.length;
    if (idx !== lastActiveIdxRef.current) {
      lastActiveIdxRef.current = idx;
      setActiveIndex(idx);
    }
  }, [vibes.length]);

  const applyTransform = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    track.style.transform = `translate3d(${-offsetRef.current}px, 0, 0)`;
  }, []);

  // Measure set width & lead inset responsively via ResizeObserver
  useEffect(() => {
    const firstSet = firstSetRef.current;
    const viewport = viewportRef.current;
    if (!firstSet || !viewport) return;

    const measure = () => {
      const nextSetWidth = firstSet.getBoundingClientRect().width;
      const vpWidth = viewport.getBoundingClientRect().width;
      const nextLeadInset = getLeadInset(vpWidth);
      const prevSetWidth = setWidthRef.current;

      leadInsetRef.current = nextLeadInset;

      if (nextSetWidth > 0) {
        if (!hasInitializedOffsetRef.current) {
          // Align Card 01 cleanly with the page header left inset while Card 06 peeks softly on the left
          offsetRef.current = mod(-nextLeadInset, nextSetWidth);
          hasInitializedOffsetRef.current = true;
        } else if (prevSetWidth > 0 && Math.abs(prevSetWidth - nextSetWidth) > 1) {
          const ratio = offsetRef.current / prevSetWidth;
          offsetRef.current = mod(ratio * nextSetWidth, nextSetWidth);
        }
        setWidthRef.current = nextSetWidth;
        applyTransform();
        syncActiveFromOffset();
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(firstSet);
    ro.observe(viewport);
    return () => ro.disconnect();
  }, [applyTransform, syncActiveFromOffset]);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reducedMotionRef.current = mq.matches;
      if (mq.matches) {
        cruiseVelRef.current = 0;
        inertiaVelRef.current = 0;
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Track viewport visibility so off-screen animation uses zero CPU
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        inViewRef.current = visible;
        if (visible) {
          setInView(true);
        }
      },
      { threshold: 0.08 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Main endless 60/120fps rAF loop
  useEffect(() => {
    let rafId = 0;
    let lastNow = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(Math.max((now - lastNow) / 1000, 0), 0.05);
      lastNow = now;

      const setWidth = setWidthRef.current;
      if (setWidth > 0) {
        const drag = dragRef.current;
        const glide = glideRef.current;

        if (drag.active && drag.axis === "x") {
          // Offset is directly driven by pointer/touch move handlers
          applyTransform();
          syncActiveFromOffset();
        } else if (glide.active) {
          const elapsed = now - glide.startTime;
          const progress = Math.min(1, elapsed / glide.duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          offsetRef.current = mod(glide.startOffset + glide.delta * eased, setWidth);
          applyTransform();
          syncActiveFromOffset();

          if (progress >= 1) {
            glide.active = false;
            cruiseVelRef.current = 0;
            resumeAtRef.current = now + 1500;
          }
        } else {
          // Post-drag momentum coast
          if (Math.abs(inertiaVelRef.current) > 2) {
            offsetRef.current = mod(offsetRef.current + inertiaVelRef.current * dt, setWidth);
            inertiaVelRef.current *= Math.exp(-5.2 * dt);
            if (Math.abs(inertiaVelRef.current) <= 2) {
              inertiaVelRef.current = 0;
              resumeAtRef.current = Math.max(resumeAtRef.current, now + 900);
            }
          }

          // Smooth endless auto-scroll with graceful deceleration on hover/pause
          const isMobile = window.innerWidth < 768;
          const baseSpeed = isMobile ? 38 : 48;
          const shouldCruise =
            autoPlayRef.current &&
            inViewRef.current &&
            !hoveredRef.current &&
            !focusedRef.current &&
            !reducedMotionRef.current &&
            Math.abs(inertiaVelRef.current) < 4 &&
            now >= resumeAtRef.current;

          const targetCruise = shouldCruise ? baseSpeed : 0;
          cruiseVelRef.current += (targetCruise - cruiseVelRef.current) * (1 - Math.exp(-7 * dt));
          if (targetCruise === 0 && Math.abs(cruiseVelRef.current) < 0.08) {
            cruiseVelRef.current = 0;
          }

          if (cruiseVelRef.current !== 0 || Math.abs(inertiaVelRef.current) > 0) {
            offsetRef.current = mod(offsetRef.current + cruiseVelRef.current * dt, setWidth);
            applyTransform();
            syncActiveFromOffset();
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      if (!document.hidden) {
        lastNow = performance.now();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [applyTransform, syncActiveFromOffset]);

  // Smoothly glide to any card index or relative step across the endless seam
  const glideToDelta = useCallback(
    (deltaPx: number) => {
      const setWidth = setWidthRef.current;
      if (setWidth <= 0) return;
      inertiaVelRef.current = 0;
      cruiseVelRef.current = 0;

      if (reducedMotionRef.current) {
        offsetRef.current = mod(offsetRef.current + deltaPx, setWidth);
        applyTransform();
        syncActiveFromOffset();
        return;
      }

      glideRef.current = {
        active: true,
        startOffset: offsetRef.current,
        delta: deltaPx,
        startTime: performance.now(),
        duration: 620,
      };
    },
    [applyTransform, syncActiveFromOffset],
  );

  const stepByCard = useCallback(
    (direction: 1 | -1) => {
      const setWidth = setWidthRef.current;
      if (setWidth <= 0) return;
      const stride = setWidth / vibes.length;
      const nextIdx = mod(lastActiveIdxRef.current + direction, vibes.length);
      lastActiveIdxRef.current = nextIdx;
      setActiveIndex(nextIdx);
      glideToDelta(direction * stride);
    },
    [glideToDelta, vibes.length],
  );

  const jumpToVibe = useCallback(
    (targetIdx: number) => {
      const setWidth = setWidthRef.current;
      if (setWidth <= 0) return;
      const normalized = mod(targetIdx, vibes.length);
      const stride = setWidth / vibes.length;
      const targetOffset = mod(normalized * stride - leadInsetRef.current, setWidth);
      const delta = shortestModularDelta(offsetRef.current, targetOffset, setWidth);
      lastActiveIdxRef.current = normalized;
      setActiveIndex(normalized);
      glideToDelta(delta);
    },
    [glideToDelta, vibes.length],
  );

  // Native non-passive touch & horizontal trackpad wheel listeners
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      glideRef.current.active = false;
      inertiaVelRef.current = 0;
      cruiseVelRef.current = 0;
      dragRef.current = {
        active: true,
        mode: "touch",
        axis: null,
        startX: touch.clientX,
        startY: touch.clientY,
        lastX: touch.clientX,
        lastTime: performance.now(),
        moved: false,
        velX: 0,
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      const drag = dragRef.current;
      if (!drag.active || drag.mode !== "touch" || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const dxTotal = touch.clientX - drag.startX;
      const dyTotal = touch.clientY - drag.startY;

      if (drag.axis === null) {
        if (Math.hypot(dxTotal, dyTotal) < 6) return;
        drag.axis = Math.abs(dxTotal) >= Math.abs(dyTotal) ? "x" : "y";
      }

      if (drag.axis === "y") {
        // Yield completely to native vertical page scroll
        return;
      }

      e.preventDefault();
      const now = performance.now();
      const dx = touch.clientX - drag.lastX;
      const dtMs = Math.max(now - drag.lastTime, 4);

      drag.moved = true;
      drag.lastX = touch.clientX;
      drag.lastTime = now;
      // Moving finger left (dx < 0) increases offset (scrolls forward)
      drag.velX = (-dx / dtMs) * 1000;

      const setWidth = setWidthRef.current;
      if (setWidth > 0) {
        offsetRef.current = mod(offsetRef.current - dx, setWidth);
      }
    };

    const onTouchEnd = () => {
      const drag = dragRef.current;
      if (!drag.active || drag.mode !== "touch") return;
      const wasHorizontal = drag.axis === "x" && drag.moved;
      const releaseVel = Math.max(-1800, Math.min(1800, drag.velX));
      drag.active = false;
      drag.mode = null;
      drag.axis = null;

      if (wasHorizontal) {
        inertiaVelRef.current = releaseVel;
        resumeAtRef.current = performance.now() + 1400;
        window.setTimeout(() => {
          dragRef.current.moved = false;
        }, 80);
      }
    };

    const onWheel = (e: WheelEvent) => {
      // Only intercept clearly horizontal trackpad swipes; never block vertical scrolling
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 1) return;
      const setWidth = setWidthRef.current;
      if (setWidth <= 0) return;

      e.preventDefault();
      glideRef.current.active = false;
      inertiaVelRef.current = 0;
      cruiseVelRef.current = 0;
      offsetRef.current = mod(offsetRef.current + e.deltaX, setWidth);
      resumeAtRef.current = performance.now() + 1100;
      applyTransform();
      syncActiveFromOffset();
    };

    viewport.addEventListener("touchstart", onTouchStart, { passive: true });
    viewport.addEventListener("touchmove", onTouchMove, { passive: false });
    viewport.addEventListener("touchend", onTouchEnd, { passive: true });
    viewport.addEventListener("touchcancel", onTouchEnd, { passive: true });
    viewport.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      viewport.removeEventListener("touchstart", onTouchStart);
      viewport.removeEventListener("touchmove", onTouchMove);
      viewport.removeEventListener("touchend", onTouchEnd);
      viewport.removeEventListener("touchcancel", onTouchEnd);
      viewport.removeEventListener("wheel", onWheel);
    };
  }, [applyTransform, syncActiveFromOffset]);

  // Desktop mouse drag-to-scroll handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    glideRef.current.active = false;
    inertiaVelRef.current = 0;
    cruiseVelRef.current = 0;
    dragRef.current = {
      active: true,
      mode: "mouse",
      axis: "x",
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      moved: false,
      velX: 0,
    };
    setIsDraggingUI(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.mode !== "mouse") return;
    const dx = e.clientX - drag.lastX;
    if (Math.abs(e.clientX - drag.startX) > 6) {
      drag.moved = true;
    }
    const now = performance.now();
    const dtMs = Math.max(now - drag.lastTime, 4);
    drag.lastX = e.clientX;
    drag.lastTime = now;
    drag.velX = (-dx / dtMs) * 1000;

    const setWidth = setWidthRef.current;
    if (setWidth > 0 && drag.moved) {
      offsetRef.current = mod(offsetRef.current - dx, setWidth);
    }
  };

  const endMouseDrag = () => {
    const drag = dragRef.current;
    if (!drag.active || drag.mode !== "mouse") return;
    const wasMoved = drag.moved;
    const releaseVel = Math.max(-1600, Math.min(1600, drag.velX));
    drag.active = false;
    drag.mode = null;
    drag.axis = null;
    setIsDraggingUI(false);

    if (wasMoved) {
      inertiaVelRef.current = releaseVel;
      resumeAtRef.current = performance.now() + 1300;
      window.setTimeout(() => {
        dragRef.current.moved = false;
      }, 80);
    }
  };

  const toggleAutoPlay = () => {
    setIsAutoPlaying((prev) => {
      const next = !prev;
      autoPlayRef.current = next;
      if (next) {
        resumeAtRef.current = 0;
      }
      return next;
    });
  };

  const formattedCurrent = String(activeIndex + 1).padStart(2, "0");
  const formattedTotal = String(vibes.length).padStart(2, "0");

  return (
    <section
      ref={sectionRef}
      aria-labelledby="vibe-section-heading"
      onFocusCapture={() => {
        focusedRef.current = true;
      }}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          focusedRef.current = false;
        }
      }}
      className="w-full pt-14 pb-12 md:pt-20 md:pb-16 overflow-x-clip"
    >
      {/* Centered Editorial Section Header */}
      <div className="w-full max-w-[820px] mx-auto px-4 md:px-6 text-center mb-10 md:mb-12">
        <h2
          id="vibe-section-heading"
          className="font-display text-3xl sm:text-4xl md:text-[42px] font-bold tracking-tight text-[#093C2F] leading-[1.12]"
        >
          {t("heading")}
        </h2>
        <p className="mt-3 text-base sm:text-lg md:text-[20px] font-normal text-[#093C2F]/75 leading-relaxed text-pretty">
          {t("subtitle")}
        </p>

        <Link
          href="/packages"
          className="group mt-6 inline-flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-wide text-[#A0762A] hover:text-[#093C2F] transition-colors whitespace-nowrap"
        >
          <span>{t("exploreAll")}</span>
          <svg
            className="w-2.5 h-2.5 fill-current transition-transform duration-300 group-hover:translate-x-0.5"
            viewBox="0 0 10 10"
            aria-hidden="true"
          >
            <path d="M2 1.2L8.5 5 2 8.8V1.2Z" />
          </svg>
        </Link>
      </div>

      {/* Full-Bleed Endless Auto-Scrolling 3-Up Horizontal Strip */}
      <div
        ref={viewportRef}
        onMouseEnter={() => {
          hoveredRef.current = true;
        }}
        onMouseLeave={() => {
          hoveredRef.current = false;
          endMouseDrag();
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endMouseDrag}
        onPointerCancel={endMouseDrag}
        className={`relative w-full overflow-hidden select-none ${
          isDraggingUI ? "cursor-grabbing" : "cursor-grab"
        } ${inView ? "vibe-card-enter" : "opacity-0"}`}
        style={{ touchAction: "pan-y" }}
      >
        <div
          ref={trackRef}
          className="flex w-max items-stretch will-change-transform"
        >
          {LOOP_COPIES.map((copyIdx) => (
            <div
              key={copyIdx}
              ref={copyIdx === 0 ? firstSetRef : undefined}
              aria-hidden={copyIdx > 0 ? true : undefined}
              className="flex shrink-0 items-stretch gap-0"
            >
              {vibes.map((vibe, idx) => {
                const title = t(`items.${vibe.id}.title`);
                const label = t(`items.${vibe.id}.shortLabel`);

                return (
                  <div
                    key={`${copyIdx}-${vibe.id}`}
                    className="shrink-0 w-[84vw] max-w-[380px] sm:w-[50vw] sm:max-w-none lg:w-[calc(100vw/3)]"
                  >
                    <Link
                      href={vibe.href}
                      draggable={false}
                      tabIndex={copyIdx > 0 ? -1 : undefined}
                      onClick={(e) => {
                        if (dragRef.current.moved) {
                          e.preventDefault();
                        }
                      }}
                      className="group relative flex flex-col justify-end overflow-hidden rounded-none bg-[#093C2F] aspect-[4/4.3] sm:aspect-square lg:aspect-[1/0.92] lg:max-h-[72vh] w-full p-6 sm:p-7 lg:p-9 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C79940]"
                    >
                      {/* Full-Bleed Bright Photography Backdrop */}
                      <div className="absolute inset-0 z-0 overflow-hidden bg-[#093C2F]">
                        <Image
                          src={vibe.img}
                          alt={copyIdx === 0 ? vibe.alt : ""}
                          fill
                          priority={copyIdx === 0 && idx < 3}
                          sizes="(max-width: 639px) 84vw, (max-width: 1023px) 50vw, 34vw"
                          className={`object-cover ${vibe.imgClass ?? "object-center"} ${
                            vibe.baseScaleClass ?? "scale-100"
                          } ${
                            vibe.hoverScaleClass ?? "group-hover:scale-105"
                          } transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]`}
                        />

                        {/* Subtle Bottom Scrim for Crisp White Caption Legibility */}
                        <div
                          aria-hidden="true"
                          className="absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(180deg, rgba(9, 24, 18, 0) 46%, rgba(9, 24, 18, 0.28) 72%, rgba(9, 24, 18, 0.78) 100%)",
                          }}
                        />
                      </div>

                      {/* Minimal Bottom-Left Caption Only */}
                      <div className="relative z-10 flex flex-col gap-1.5">
                        <h3 className="font-display text-2xl sm:text-[26px] lg:text-[28px] xl:text-[32px] font-bold tracking-tight text-[#FDFEFD] leading-[1.12] drop-shadow-sm transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5">
                          {title}
                        </h3>
                        <span className="inline-flex items-center gap-2 text-xs sm:text-[13px] font-medium text-[#FDFEFD]/95">
                          <span
                            className="w-2 h-2 rounded-full bg-[#C79940] shrink-0"
                            aria-hidden="true"
                          />
                          <span>{label}</span>
                        </span>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Soft Edge Fade Masks (mobile/tablet only so desktop 3-up strip stays crisp edge-to-edge) */}
        <div
          aria-hidden="true"
          className="pointer-events-none lg:hidden absolute inset-y-0 left-0 w-4 sm:w-8 bg-gradient-to-r from-[#FDFEFD] via-[#FDFEFD]/50 to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none lg:hidden absolute inset-y-0 right-0 w-4 sm:w-8 bg-gradient-to-l from-[#FDFEFD] via-[#FDFEFD]/50 to-transparent z-10"
        />
      </div>

      {/* Subtle Bottom Controls (aligned to page container) */}
      <div className="w-full max-w-[1280px] mx-auto px-4 md:px-6">
        <div className="mt-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="flex items-center gap-1.5" role="group" aria-label={t("swipeHint")}>
              {vibes.map((vibe, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={vibe.id}
                    type="button"
                    onClick={() => jumpToVibe(idx)}
                    aria-label={`${vibe.num} ${t(`items.${vibe.id}.title`)}`}
                    aria-current={isSelected ? "true" : undefined}
                    className={`h-1.5 rounded-full transition-[width,background-color] duration-300 cursor-pointer ${
                      isSelected
                        ? "w-8 bg-[#093C2F]"
                        : "w-1.5 bg-[#A0762A]/35 hover:bg-[#A0762A]"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-medium text-[#093C2F]/70 tabular-nums mr-1">
              {t("cardCounter", { current: formattedCurrent, total: formattedTotal })}
            </span>

            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleAutoPlay}
                aria-pressed={!isAutoPlaying}
                aria-label={isAutoPlaying ? t("autoplayPause") : t("autoplayPlay")}
                title={isAutoPlaying ? t("autoplayPause") : t("autoplayPlay")}
                className="w-8 h-8 rounded-full border border-[#093C2F]/20 hover:border-[#093C2F] text-[#093C2F] flex items-center justify-center transition-colors cursor-pointer"
              >
                {isAutoPlaying ? (
                  <PauseIcon className="w-3 h-3" />
                ) : (
                  <PlayIcon className="w-3 h-3 translate-x-[1px]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => stepByCard(-1)}
                aria-label={t("prevPhoto")}
                className="w-8 h-8 rounded-full border border-[#093C2F]/20 hover:border-[#093C2F] hover:bg-[#093C2F] hover:text-[#FDFEFD] text-[#093C2F] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeftIcon className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => stepByCard(1)}
                aria-label={t("nextPhoto")}
                className="w-8 h-8 rounded-full border border-[#093C2F]/20 hover:border-[#093C2F] hover:bg-[#093C2F] hover:text-[#FDFEFD] text-[#093C2F] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRightIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
