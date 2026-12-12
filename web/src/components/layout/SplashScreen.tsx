"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getImageProps } from "next/image";
import { usePathname } from "next/navigation";
import { useAppState } from "@/context/AppStateContext";

interface DestinationSlide {
  code: string;
  name: string;
  img: string;
  pos: string;
}

export const HERO_FIRST_IMAGE = "/imgs/sarmat-batagov-cuZbrYoimv8-unsplash.jpg";

const DESTINATIONS: DestinationSlide[] = [
  {
    code: "01/05",
    name: "Anuradhapura · Ruwanwelisaya Stupa",
    img: "/imgs/ishan-kahapola-arachchi-fQe-2x2YflU-unsplash.jpg",
    pos: "center 42%",
  },
  {
    code: "02/05",
    name: "Pinnawala · River Elephants",
    img: "/imgs/hlk-photography-elephants-6498609_1920.jpg",
    pos: "center 48%",
  },
  {
    code: "03/05",
    name: "Ella · Nine Arch Bridge",
    img: "/imgs/hendrik-cornelissen-jpTT_SAU034-unsplash.jpg",
    pos: "center 50%",
  },
  {
    code: "04/05",
    name: "Coconut Tree Hill · Palm Cape",
    img: "/imgs/sebastian-latorre-VqPOeYqzK-M-unsplash.jpg",
    pos: "center 46%",
  },
  {
    code: "05/05",
    name: "Mirissa Coast · Golden Bay Aerial",
    img: HERO_FIRST_IMAGE,
    pos: "center 50%",
  },
];

const SPLASH_DURATION_MS = 6500;
const OUTRO_DURATION_MS = 2200;

export function SplashScreen() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { splashDone, markSplashDone } = useAppState();
  const [visible, setVisible] = useState(isHome);
  const [entered, setEntered] = useState(false);
  const [zoomingOut, setZoomingOut] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dismissedRef = useRef(false);
  const userMutedRef = useRef(false);

  const optimizedDestinations = useMemo(
    () =>
      DESTINATIONS.map((dest) => {
        const {
          props: { src },
        } = getImageProps({
          src: dest.img,
          alt: dest.name,
          width: 1200,
          height: 675,
          quality: 75,
        });
        return { ...dest, optimizedImg: src || dest.img };
      }),
    [],
  );

  const unmuteVideo = useCallback(() => {
    const video = videoRef.current;
    if (!video || dismissedRef.current) return;
    userMutedRef.current = false;
    video.muted = false;
    video
      .play()
      .then(() => {
        setIsMuted(false);
      })
      .catch(() => {
        video.muted = true;
        setIsMuted(true);
      });
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    userMutedRef.current = nextMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (video.paused) {
      video.play().catch(() => {});
    }
  }, []);

  const triggerOutro = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setActiveIndex(DESTINATIONS.length - 1);
    setProgress(100);
    setZoomingOut(true);
    window.setTimeout(() => {
      markSplashDone();
    }, 1150);
    window.setTimeout(() => {
      setVisible(false);
    }, OUTRO_DURATION_MS);
  }, [markSplashDone]);

  useEffect(() => {
    if (!isHome) {
      if (!splashDone) {
        markSplashDone();
      }
      return;
    }
    if (!visible) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Trigger entrance animation on next frame
    const enterRaf = window.requestAnimationFrame(() => {
      setEntered(true);
    });

    // Attempt unmuted playback; fall back to muted if browser autoplay policy blocks it
    const video = videoRef.current;
    if (video) {
      video.muted = false;
      video
        .play()
        .then(() => {
          setIsMuted(false);
        })
        .catch(() => {
          video.muted = true;
          setIsMuted(true);
          video.play().catch(() => {});
        });
    }

    // Preload optimized splash images for flicker-free transitions
    optimizedDestinations.forEach((dest) => {
      const preload = new window.Image();
      preload.src = dest.optimizedImg;
    });

    // Cycle destination photo textures and settle on the final image (matching the Hero section)
    const slideInterval = window.setInterval(() => {
      setActiveIndex((prev) => (prev < DESTINATIONS.length - 1 ? prev + 1 : prev));
    }, 1250);

    // Smooth progress bar & automatic outro trigger
    const startTime = performance.now();
    let progressRaf = 0;

    const tick = (now: number) => {
      if (dismissedRef.current) return;
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / SPLASH_DURATION_MS) * 100);
      setProgress(pct);
      if (elapsed >= SPLASH_DURATION_MS) {
        triggerOutro();
      } else {
        progressRaf = window.requestAnimationFrame(tick);
      }
    };

    progressRaf = window.requestAnimationFrame(tick);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(enterRaf);
      window.cancelAnimationFrame(progressRaf);
      window.clearInterval(slideInterval);
    };
  }, [isHome, splashDone, visible, triggerOutro, markSplashDone, optimizedDestinations]);

  // Auto-unmute on the very first user gesture anywhere on the splash screen
  useEffect(() => {
    if (!isHome || !visible || !isMuted || zoomingOut) return;

    const handleFirstActivity = (event: Event) => {
      if (userMutedRef.current || dismissedRef.current) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-splash-control="skip"], [data-splash-control="audio"]')) {
        return;
      }
      unmuteVideo();
    };

    window.addEventListener("pointerdown", handleFirstActivity, { passive: true });
    window.addEventListener("keydown", handleFirstActivity);

    return () => {
      window.removeEventListener("pointerdown", handleFirstActivity);
      window.removeEventListener("keydown", handleFirstActivity);
    };
  }, [isHome, visible, isMuted, zoomingOut, unmuteVideo]);

  if (!isHome || !visible) return null;

  const currentDest = optimizedDestinations[activeIndex];

  return (
    <div
      aria-label="TrueWay Lanka welcome splash screen"
      className={`fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden bg-[#091A2B] text-[#FAF6EE] select-none transition-opacity duration-[900ms] ease-out ${
        zoomingOut ? "opacity-0 delay-[1200ms] pointer-events-none" : "opacity-100"
      }`}
    >
      <style>{`
        @keyframes truewayMandalaSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes truewayEqPulse {
          0%, 100% { transform: scaleY(0.4); }
          50% { transform: scaleY(1); }
        }
        .trueway-mandala-spin {
          animation: truewayMandalaSpin 90s linear infinite;
        }
        .trueway-eq-1 { animation: truewayEqPulse 1.1s ease-in-out infinite; }
        .trueway-eq-2 { animation: truewayEqPulse 0.85s ease-in-out 0.2s infinite; }
        .trueway-eq-3 { animation: truewayEqPulse 1.25s ease-in-out 0.4s infinite; }
        .trueway-eq-4 { animation: truewayEqPulse 0.95s ease-in-out 0.1s infinite; }
      `}</style>

      {/* Background Video */}
      <video
        ref={videoRef}
        src="/1210.mp4"
        autoPlay
        loop
        muted={isMuted}
        playsInline
        preload="auto"
        className={`pointer-events-none absolute inset-0 w-full h-full object-cover transition-transform duration-[2100ms] ease-out ${
          zoomingOut ? "scale-[1.15]" : "scale-100"
        }`}
      />

      {/* Atmospheric Navy Radial Glow & Scrim over Video */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(15, 41, 66, 0.52) 0%, rgba(9, 26, 43, 0.72) 48%, rgba(9, 26, 43, 0.92) 85%)",
        }}
      />

      {/* Centerpiece Mandala / Lotus Watermark SVG */}
      <div
        className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-all duration-700 ${
          zoomingOut ? "opacity-0 scale-125" : "opacity-[0.14] scale-100"
        }`}
      >
        <svg
          className="trueway-mandala-spin w-[520px] h-[520px] sm:w-[660px] sm:h-[660px] text-[#E8E0D0]"
          viewBox="0 0 400 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="200" cy="200" r="186" stroke="currentColor" strokeWidth="0.75" strokeDasharray="4 6" />
          <circle cx="200" cy="200" r="154" stroke="currentColor" strokeWidth="0.75" />
          <circle cx="200" cy="200" r="118" stroke="currentColor" strokeWidth="0.75" strokeDasharray="2 4" />
          <circle cx="200" cy="200" r="76" stroke="#F26449" strokeWidth="0.9" strokeOpacity="0.7" />
          <g stroke="currentColor" strokeWidth="0.7">
            <path d="M200 14 C218 76, 218 124, 200 186 C182 124, 182 76, 200 14 Z" />
            <path d="M200 214 C218 276, 218 324, 200 386 C182 324, 182 276, 200 214 Z" />
            <path d="M14 200 C76 182, 124 182, 186 200 C124 218, 76 218, 14 200 Z" />
            <path d="M214 200 C276 182, 324 182, 386 200 C324 218, 276 218, 214 200 Z" />
            <path d="M68 68 C122 100, 156 134, 188 188 C134 156, 100 122, 68 68 Z" />
            <path d="M332 68 C300 122, 266 156, 212 188 C244 134, 278 100, 332 68 Z" />
            <path d="M68 332 C100 278, 134 244, 188 212 C156 266, 122 300, 68 332 Z" />
            <path d="M332 332 C278 300, 244 266, 212 212 C266 244, 300 278, 332 332 Z" />
          </g>
          <g stroke="#F26449" strokeWidth="0.8" strokeOpacity="0.55">
            <polygon points="200,52 348,200 200,348 52,200" />
            <polygon points="95,95 305,95 305,305 95,305" />
          </g>
        </svg>
      </div>

      {/* 1. TOP BAR */}
      <header
        className={`relative z-20 w-full max-w-[1440px] mx-auto px-5 sm:px-8 md:px-10 pt-5 sm:pt-6 pb-3 flex items-center justify-between gap-4 transition-all duration-500 ${
          zoomingOut ? "opacity-0 -translate-y-3" : entered ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
        }`}
      >
        {/* Brand Identity */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-[#0F2942] border border-[#FAF6EE]/20 flex items-center justify-center shadow-lg">
            <svg
              className="w-5 h-5 text-[#F26449]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9.5" />
              <polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3 15.8 8.2" fill="currentColor" fillOpacity="0.2" />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="font-display font-semibold text-[#FAF6EE] tracking-wide text-sm uppercase whitespace-nowrap">
              TrueWay Lanka
            </div>
            <div className="text-[11px] font-medium tracking-widest text-[#B8C7D9] uppercase whitespace-nowrap">
              Private Island Journeys
            </div>
          </div>
        </div>

        {/* Live Coordinates Pill */}
        <div className="hidden md:flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#0F2942]/85 border border-[#FAF6EE]/15 backdrop-blur-md shadow-sm">
          <span className="w-2 h-2 rounded-full bg-[#F26449] animate-pulse" />
          <span className="text-xs font-medium tracking-wider text-[#E8E0D0] uppercase tabular-nums whitespace-nowrap">
            Colombo · 7.87° N, 80.77° E
          </span>
        </div>

        {/* Right Controls: Sound Toggle + Skip */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            data-splash-control="audio"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute background video" : "Mute background video"}
            title={isMuted ? "Unmute sound" : "Mute sound"}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#0F2942]/85 border border-[#FAF6EE]/20 hover:border-[#F26449] text-[#FAF6EE] text-xs font-medium tracking-wide transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="flex items-end gap-[2.5px] h-3.5" aria-hidden="true">
              <span
                className={`w-[2.5px] h-3 bg-[#FAF6EE] rounded-full origin-bottom ${
                  isMuted ? "scale-y-[0.35]" : "trueway-eq-1"
                }`}
              />
              <span
                className={`w-[2.5px] h-3.5 bg-[#F26449] rounded-full origin-bottom ${
                  isMuted ? "scale-y-[0.35]" : "trueway-eq-2"
                }`}
              />
              <span
                className={`w-[2.5px] h-2.5 bg-[#FAF6EE] rounded-full origin-bottom ${
                  isMuted ? "scale-y-[0.35]" : "trueway-eq-3"
                }`}
              />
              <span
                className={`w-[2.5px] h-3 bg-[#FAF6EE] rounded-full origin-bottom ${
                  isMuted ? "scale-y-[0.35]" : "trueway-eq-4"
                }`}
              />
            </span>
            <span>{isMuted ? "Sound Off" : "Sound On"}</span>
          </button>

          <button
            type="button"
            data-splash-control="skip"
            onClick={triggerOutro}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0F2942]/85 border border-[#FAF6EE]/20 hover:border-[#F26449] text-[#FAF6EE] text-xs font-medium tracking-wide transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Skip</span>
            <svg
              className="w-4 h-4 text-[#F26449]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="13 17 18 12 13 7" />
              <polyline points="6 17 11 12 6 7" />
            </svg>
          </button>
        </div>
      </header>

      {/* 2. CENTERPIECE: EYEBROW + PHOTO-MASKED "TRUEWAY LANKA" + DESTINATION TICKER */}
      <section className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-4 text-center [perspective:1200px]">
        {/* Sinhala + English Eyebrow */}
        <div
          className={`inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#091A2B]/85 border border-[#FAF6EE]/15 mb-5 transition-all duration-500 ${
            zoomingOut ? "opacity-0 -translate-y-4" : entered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
          }`}
        >
          <span className="text-xs font-medium text-[#F26449] tracking-wide">ආයුබෝවන්</span>
          <span className="text-[#FAF6EE]/30 text-xs">·</span>
          <span className="text-xs font-medium tracking-widest text-[#E8E0D0] uppercase whitespace-nowrap">
            Welcome to
          </span>
        </div>

        {/* Massive Bold 2-Row Photo-Filled Display Typography — glides smoothly toward the screen at the end */}
        <h1
          className="font-splash font-black uppercase tracking-[-0.03em] leading-[0.88] px-2 will-change-transform"
          style={{
            fontSize: "clamp(3.25rem, 12.5vw, 10.5rem)",
            backgroundImage: `url('${currentDest.optimizedImg}')`,
            backgroundSize: "cover",
            backgroundPosition: currentDest.pos,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            WebkitTextStroke: "2px rgba(250, 246, 238, 0.52)",
            filter: "brightness(1.32) contrast(1.12) drop-shadow(0 20px 40px rgba(9, 26, 43, 0.85))",
            transform: zoomingOut
              ? "scale(2.6) translateZ(220px)"
              : entered
                ? "scale(1) translateZ(0px)"
                : "scale(0.92) translateZ(-40px)",
            opacity: zoomingOut ? 0 : entered ? 1 : 0,
            transition: zoomingOut
              ? "transform 2100ms cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 950ms ease-in 1150ms"
              : "transform 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 700ms ease-out",
          }}
        >
          Trueway
          <br />
          Lanka
        </h1>

        {/* Destination Progress & Ticker */}
        <div
          className={`mt-6 flex flex-col items-center gap-3 transition-all duration-500 ${
            zoomingOut ? "opacity-0 translate-y-4" : entered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
          }`}
        >
          <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-[#091A2B]/85 border border-[#FAF6EE]/10 text-xs font-medium tracking-widest text-[#B8C7D9] uppercase tabular-nums">
            <span className="text-[#F26449]">{currentDest.code}</span>
            <span className="text-[#FAF6EE]/25">·</span>
            <span>{currentDest.name}</span>
          </div>

          <div className="flex items-center gap-2" role="tablist" aria-label="Destination preview selector">
            {DESTINATIONS.map((dest, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={dest.code}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={dest.name}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    isActive ? "w-7 bg-[#F26449]" : "w-2 bg-[#FAF6EE]/25 hover:bg-[#FAF6EE]/50"
                  }`}
                />
              );
            })}
          </div>

          {/* Prominent Centered Sound Prompt (auto-hides once sound is active) */}
          <div className="mt-2 min-h-[42px] flex items-center justify-center">
            <button
              type="button"
              data-splash-control="audio"
              onClick={unmuteVideo}
              aria-hidden={!isMuted}
              tabIndex={isMuted ? 0 : -1}
              className={`group inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#F26449]/15 hover:bg-[#F26449] border border-[#F26449]/70 text-[#FAF6EE] hover:text-[#091A2B] backdrop-blur-md shadow-[0_8px_28px_rgba(242,100,73,0.22)] transition-all duration-300 cursor-pointer ${
                isMuted
                  ? "opacity-100 scale-100"
                  : "opacity-0 scale-95 pointer-events-none"
              }`}
            >
              <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F26449] group-hover:bg-[#091A2B] opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#F26449] group-hover:bg-[#091A2B]" />
              </span>
              <svg
                className="w-4 h-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
              <span className="text-xs font-semibold tracking-wider uppercase whitespace-nowrap">
                Enable Sound
              </span>
              <span className="hidden sm:inline text-[11px] opacity-75 tracking-wide whitespace-nowrap">
                · Tap anywhere
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 3. MINIMAL BOTTOM FLIGHT PROGRESS STRIP (No Bottom Illustrations) */}
      <footer
        className={`relative z-20 w-full max-w-[540px] mx-auto px-6 pb-8 transition-all duration-500 ${
          zoomingOut ? "opacity-0 translate-y-4" : entered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        }`}
      >
        <div className="flex items-center justify-between text-[11px] font-medium tracking-widest text-[#B8C7D9] uppercase mb-2.5 tabular-nums">
          <span>YOU → CMB · Sri Lanka</span>
          <span className="text-[#F26449]">{Math.round(progress)}%</span>
        </div>
        <div className="h-1 w-full rounded-full bg-[#0F2942] border border-[#FAF6EE]/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#F26449] to-[#FAF6EE] transition-[width] duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </footer>
    </div>
  );
}
