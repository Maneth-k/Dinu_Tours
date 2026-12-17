"use client";

import React, {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import type { FleetCategoryId } from "@/data/destinations";
import type {
  CameraPresetId,
  FleetModel3DConfig,
  Model3DHotspotAnchor,
} from "@/data/fleet";
import type { CameraGoal, RotateStepCommand, ZoomCommand } from "./CameraRig";
import type { Hotspot3DItem } from "./Hotspots3D";
import { FleetSvg } from "./FleetSvg";
import { CloseIcon, Rotate3dIcon } from "@/components/ui/Icons";

const FleetCanvas3D = dynamic(() => import("./FleetCanvas3D"), {
  ssr: false,
  loading: () => null,
});

interface CanvasErrorBoundaryProps {
  children: ReactNode;
  onError: () => void;
}

interface CanvasErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  CanvasErrorBoundaryProps,
  CanvasErrorBoundaryState
> {
  state: CanvasErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): CanvasErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

interface ClientCapabilities {
  hydrated: boolean;
  isMobile: boolean;
  isTouchDevice: boolean;
  useLowQuality: boolean;
  reducedMotion: boolean;
  webglSupported: boolean;
}

const SERVER_CAPABILITIES: ClientCapabilities = {
  hydrated: false,
  isMobile: false,
  isTouchDevice: false,
  useLowQuality: false,
  reducedMotion: false,
  webglSupported: true,
};

let cachedClientCapabilities: ClientCapabilities | null = null;

function computeClientCapabilities(): ClientCapabilities {
  const isSmallScreen = window.matchMedia("(max-width: 767px)").matches;
  const isTouchDevice =
    window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nav = navigator as Navigator & {
    connection?: NetworkInformationLike;
    deviceMemory?: number;
  };
  const saveData = Boolean(nav.connection?.saveData);
  const slowNet =
    nav.connection?.effectiveType === "slow-2g" ||
    nav.connection?.effectiveType === "2g" ||
    nav.connection?.effectiveType === "3g";
  const lowMem = typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4;

  let webglSupported = false;
  try {
    const canvas = document.createElement("canvas");
    webglSupported = Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") ||
          canvas.getContext("webgl") ||
          canvas.getContext("experimental-webgl")),
    );
  } catch {
    webglSupported = false;
  }

  return {
    hydrated: true,
    isMobile: isSmallScreen,
    isTouchDevice,
    useLowQuality: isSmallScreen || isTouchDevice || saveData || slowNet || lowMem,
    reducedMotion,
    webglSupported,
  };
}

function getClientCapabilitiesSnapshot(): ClientCapabilities {
  if (!cachedClientCapabilities) {
    cachedClientCapabilities = computeClientCapabilities();
  }
  return cachedClientCapabilities;
}

function getServerCapabilitiesSnapshot(): ClientCapabilities {
  return SERVER_CAPABILITIES;
}

function subscribeClientCapabilities(onChange: () => void): () => void {
  const mqWidth = window.matchMedia("(max-width: 767px)");
  const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const handleUpdate = () => {
    cachedClientCapabilities = computeClientCapabilities();
    onChange();
  };
  mqWidth.addEventListener("change", handleUpdate);
  mqMotion.addEventListener("change", handleUpdate);
  return () => {
    mqWidth.removeEventListener("change", handleUpdate);
    mqMotion.removeEventListener("change", handleUpdate);
  };
}

export interface FleetModelStageCopy {
  dragHint: string;
  loadingModel: string;
  webglUnavailable: string;
  switchTo2d: string;
  stage3d: string;
  fallback2d: string;
  viewerModeAria: string;
  presetLabels: Record<CameraPresetId, string>;
  pauseSpin: string;
  playSpin: string;
  hidePins: string;
  showPins: string;
  zoomIn: string;
  zoomOut: string;
  resetView: string;
  enterFullscreen: string;
  exitFullscreen: string;
  modelInfo: string;
  modelCreditPrefix: string;
  qualityMobile: string;
  qualityDesktop: string;
  keyboardHint: string;
}

interface FleetModelStageProps {
  category: FleetCategoryId;
  modelName: string;
  config: FleetModel3DConfig;
  hotspots: Hotspot3DItem[];
  activeHotspotId: string;
  onSelectHotspot: (hotspotId: string) => void;
  viewMode: "3d" | "2d";
  onViewModeChange: (mode: "3d" | "2d") => void;
  renderBottomOverlay: (onSelectHotspotById: (hotspotId: string) => void) => ReactNode;
  copy: FleetModelStageCopy;
}

export function FleetModelStage({
  category,
  modelName,
  config,
  hotspots,
  activeHotspotId,
  onSelectHotspot,
  viewMode,
  onViewModeChange,
  renderBottomOverlay,
  copy,
}: FleetModelStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const degreeSpanRef = useRef<HTMLSpanElement | null>(null);

  const defaultPreset = config.cameraPresets[0];

  const capabilities = useSyncExternalStore(
    subscribeClientCapabilities,
    getClientCapabilitiesSnapshot,
    getServerCapabilitiesSnapshot,
  );

  const [webglFailed, setWebglFailed] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [hasEnteredView, setHasEnteredView] = useState(true);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const [activePreset, setActivePreset] = useState<CameraPresetId | null>(defaultPreset.id);
  const [cameraGoal, setCameraGoal] = useState<CameraGoal>({
    position: defaultPreset.position,
    target: defaultPreset.target,
    nonce: 0,
  });
  const [zoomCommand, setZoomCommand] = useState<ZoomCommand | null>(null);
  const [rotateStepCommand, setRotateStepCommand] = useState<RotateStepCommand | null>(null);
  const [autoRotatePreference, setAutoRotatePreference] = useState<boolean | null>(null);
  const [showHotspots, setShowHotspots] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  const autoRotate =
    autoRotatePreference !== null ? autoRotatePreference : !capabilities.reducedMotion;
  const webglOk = capabilities.webglSupported && !webglFailed;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        setIsInView(visible);
        if (visible) setHasEnteredView(true);
      },
      { rootMargin: "160px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isFullscreen]);

  const modelUrl = useMemo(
    () => (capabilities.useLowQuality ? config.mobileUrl : config.desktopUrl),
    [capabilities.useLowQuality, config.mobileUrl, config.desktopUrl],
  );

  const handleSelectPreset = useCallback(
    (presetId: CameraPresetId) => {
      const preset = config.cameraPresets.find((p) => p.id === presetId);
      if (!preset) return;
      setAutoRotatePreference(false);
      setHasInteracted(true);
      setActivePreset(presetId);
      setCameraGoal((prev) => ({
        position: preset.position,
        target: preset.target,
        nonce: prev.nonce + 1,
      }));
    },
    [config.cameraPresets],
  );

  const handleReset = useCallback(() => {
    setActivePreset(defaultPreset.id);
    setCameraGoal((prev) => ({
      position: defaultPreset.position,
      target: defaultPreset.target,
      nonce: prev.nonce + 1,
    }));
    setAutoRotatePreference(!capabilities.reducedMotion);
  }, [defaultPreset, capabilities.reducedMotion]);

  const handleZoom = useCallback((direction: "in" | "out") => {
    setHasInteracted(true);
    setAutoRotatePreference(false);
    setZoomCommand((prev) => ({ direction, nonce: (prev?.nonce ?? 0) + 1 }));
  }, []);

  const handleStageKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      setHasInteracted(true);
      setAutoRotatePreference(false);
      setActivePreset(null);
      setRotateStepCommand((prev) => ({
        deltaRad: e.key === "ArrowLeft" ? 0.42 : -0.42,
        nonce: (prev?.nonce ?? 0) + 1,
      }));
    }
  }, []);

  const focusHotspotAnchor = useCallback(
    (hotspotId: string, anchor: Model3DHotspotAnchor) => {
      onSelectHotspot(hotspotId);
      setAutoRotatePreference(false);
      setHasInteracted(true);
      setActivePreset(null);
      setCameraGoal((prev) => ({
        position: anchor.cameraPosition,
        target: anchor.cameraTarget,
        nonce: prev.nonce + 1,
      }));
    },
    [onSelectHotspot],
  );

  const handleSelectHotspotById = useCallback(
    (hotspotId: string) => {
      const anchor = config.hotspotAnchors.find((a) => a.hotspotId === hotspotId);
      if (anchor) {
        focusHotspotAnchor(hotspotId, anchor);
      } else {
        onSelectHotspot(hotspotId);
      }
    },
    [config.hotspotAnchors, focusHotspotAnchor, onSelectHotspot],
  );

  const handleUserInteract = useCallback(() => {
    setHasInteracted(true);
    setAutoRotatePreference(false);
    setActivePreset(null);
  }, []);

  const handleAzimuthChange = useCallback((deg: number) => {
    if (degreeSpanRef.current) {
      degreeSpanRef.current.textContent = `${deg}°`;
    }
  }, []);

  const handleModelReady = useCallback(() => {
    setModelReady(true);
  }, []);

  const handleWebGLError = useCallback(() => {
    setWebglFailed(true);
  }, []);

  const shouldMountCanvas =
    capabilities.hydrated && hasEnteredView && webglOk && viewMode === "3d";

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleStageKeyDown}
      aria-label={`${modelName} — ${copy.keyboardHint}`}
      className={
        isFullscreen
          ? "fixed inset-0 z-50 bg-[#F7F3EA] p-4 sm:p-6 flex flex-col justify-between overflow-hidden outline-none"
          : "rounded-2xl border border-wf-border-subtle bg-gradient-to-b from-[#FAF7F0] via-[#F7F3EA] to-[#EFE9DC] relative p-4 md:p-6 flex flex-col justify-between overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-evergreen/40"
      }
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 z-20 relative">
        <div className="inline-flex items-center gap-2 rounded-full border border-evergreen/12 bg-brand-white/90 backdrop-blur-sm px-3 py-1.5 text-xs font-medium text-wf-ink">
          <Rotate3dIcon className="w-3.5 h-3.5 text-evergreen" />
          <span>360°</span>
          <span
            ref={degreeSpanRef}
            className="tabular-nums text-wf-muted min-w-[2.4ch] text-right"
          >
            44°
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden sm:inline font-display text-sm md:text-base font-semibold text-wf-ink">
            {modelName}
          </span>

          {!isFullscreen && (
            <div
              className="inline-flex rounded-full border border-evergreen/12 bg-brand-white/90 backdrop-blur-sm p-0.5"
              role="group"
              aria-label={copy.viewerModeAria}
            >
              <button
                type="button"
                onClick={() => onViewModeChange("3d")}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === "3d"
                    ? "bg-wf-accent text-wf-on-accent"
                    : "text-wf-muted hover:text-wf-ink"
                }`}
              >
                {copy.stage3d}
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange("2d")}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === "2d"
                    ? "bg-wf-accent text-wf-on-accent"
                    : "text-wf-muted hover:text-wf-ink"
                }`}
              >
                {copy.fallback2d}
              </button>
            </div>
          )}

          {isFullscreen && (
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              aria-label={copy.exitFullscreen}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-evergreen/15 bg-brand-white text-wf-ink hover:border-evergreen transition-colors cursor-pointer"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 3D Canvas Viewport */}
      <div
        className={`relative w-full select-none ${
          isFullscreen
            ? "flex-1 min-h-0 my-2"
            : "h-[330px] sm:h-[420px] md:h-[470px] lg:h-[510px] my-2"
        } ${webglOk ? "cursor-grab active:cursor-grabbing" : ""}`}
      >
        {webglOk ? (
          <>
            {shouldMountCanvas && (
              <CanvasErrorBoundary onError={handleWebGLError}>
                <FleetCanvas3D
                  modelUrl={modelUrl}
                  config={config}
                  hotspots={hotspots}
                  activeHotspotId={activeHotspotId}
                  showHotspots={showHotspots}
                  cameraGoal={cameraGoal}
                  zoomCommand={zoomCommand}
                  rotateStepCommand={rotateStepCommand}
                  autoRotate={autoRotate}
                  reducedMotion={capabilities.reducedMotion}
                  isMobile={capabilities.isMobile}
                  isTouchDevice={capabilities.isTouchDevice}
                  isFullscreen={isFullscreen}
                  isActive={(isInView || isFullscreen) && !isTabHidden}
                  onModelReady={handleModelReady}
                  onUserInteract={handleUserInteract}
                  onAzimuthChange={handleAzimuthChange}
                  onSelectHotspot={focusHotspotAnchor}
                  onContextLost={handleWebGLError}
                />
              </CanvasErrorBoundary>
            )}

            {/* Progressive Branded Loading Overlay */}
            {!modelReady && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 pointer-events-none">
                <div className="opacity-45">
                  <FleetSvg category={category} rotationDeg={18} />
                </div>
                <div className="inline-flex items-center gap-2.5 rounded-full border border-evergreen/12 bg-brand-white/95 px-3.5 py-1.5 text-xs font-medium text-wf-ink shadow-xs">
                  <span className="w-3 h-3 rounded-full border-2 border-evergreen/25 border-t-evergreen animate-spin" />
                  <span>{copy.loadingModel}</span>
                </div>
              </div>
            )}

            {/* Quiet First-Visit Drag Hint */}
            {modelReady && !hasInteracted && (
              <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-10">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-evergreen/12 bg-brand-white/90 backdrop-blur-sm px-3 py-1 text-xs font-medium text-wf-ink shadow-xs">
                  <Rotate3dIcon className="w-3.5 h-3.5 text-golden-earth" />
                  {copy.dragHint}
                </span>
              </div>
            )}
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center px-4">
            <FleetSvg category={category} rotationDeg={0} />
            <p className="text-xs text-wf-muted max-w-xs">{copy.webglUnavailable}</p>
            <button
              type="button"
              onClick={() => onViewModeChange("2d")}
              className="rounded-lg bg-wf-accent text-wf-on-accent px-4 py-2 text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
            >
              {copy.switchTo2d}
            </button>
          </div>
        )}

        {/* Attribution Info Popover */}
        {showInfo && (
          <div
            role="dialog"
            aria-label={copy.modelInfo}
            className="absolute right-2 bottom-2 z-30 w-64 rounded-xl border border-evergreen/15 bg-brand-white/98 p-3 text-xs text-wf-ink shadow-md"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="font-semibold text-wf-ink">{copy.modelInfo}</span>
              <button
                type="button"
                onClick={() => setShowInfo(false)}
                aria-label={copy.exitFullscreen}
                className="text-wf-muted hover:text-wf-ink cursor-pointer"
              >
                <CloseIcon className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-wf-muted leading-relaxed">
              {copy.modelCreditPrefix}{" "}
              <a
                href={config.attribution.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-wf-ink hover:text-golden-earth"
              >
                {config.attribution.author}
              </a>{" "}
              ({config.attribution.license})
            </p>
            <div className="mt-2 pt-2 border-t border-wf-border-subtle flex items-center justify-between text-[11px] text-wf-muted">
              <span>
                {capabilities.useLowQuality ? copy.qualityMobile : copy.qualityDesktop}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Controls Bar (Presets + Utility Icons) */}
      <div className="z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
        {/* Camera Angle Presets */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {config.cameraPresets.map((preset) => {
            const active = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.id)}
                className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "border-evergreen bg-evergreen text-brand-white"
                    : "border-evergreen/12 bg-brand-white/85 text-wf-ink hover:border-evergreen/40"
                }`}
              >
                {copy.presetLabels[preset.id]}
              </button>
            );
          })}
        </div>

        {/* Quiet Utility Dock */}
        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <button
            type="button"
            onClick={() => setAutoRotatePreference(!autoRotate)}
            aria-label={autoRotate ? copy.pauseSpin : copy.playSpin}
            aria-pressed={autoRotate}
            title={autoRotate ? copy.pauseSpin : copy.playSpin}
            className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center transition-colors cursor-pointer ${
              autoRotate
                ? "border-evergreen bg-evergreen text-brand-white"
                : "border-evergreen/12 bg-brand-white/85 text-wf-ink hover:border-evergreen/40"
            }`}
          >
            {autoRotate ? (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <polygon points="7 5 19 12 7 19 7 5" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowHotspots((v) => !v)}
            aria-label={showHotspots ? copy.hidePins : copy.showPins}
            aria-pressed={showHotspots}
            title={showHotspots ? copy.hidePins : copy.showPins}
            className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center transition-colors cursor-pointer ${
              showHotspots
                ? "border-evergreen bg-evergreen text-brand-white"
                : "border-evergreen/12 bg-brand-white/85 text-wf-ink hover:border-evergreen/40"
            }`}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z" />
              <circle cx="12" cy="11" r="2" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => handleZoom("in")}
            aria-label={copy.zoomIn}
            title={copy.zoomIn}
            className="w-9 h-9 rounded-lg border border-evergreen/12 bg-brand-white/85 text-wf-ink hover:border-evergreen/40 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
              <line x1="12" y1="6" x2="12" y2="18" />
              <line x1="6" y1="12" x2="18" y2="12" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => handleZoom("out")}
            aria-label={copy.zoomOut}
            title={copy.zoomOut}
            className="w-9 h-9 rounded-lg border border-evergreen/12 bg-brand-white/85 text-wf-ink hover:border-evergreen/40 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
              <line x1="6" y1="12" x2="18" y2="12" />
            </svg>
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label={copy.resetView}
            title={copy.resetView}
            className="w-9 h-9 rounded-lg border border-evergreen/12 bg-brand-white/85 text-wf-ink hover:border-evergreen/40 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen((v) => !v)}
            aria-label={isFullscreen ? copy.exitFullscreen : copy.enterFullscreen}
            title={isFullscreen ? copy.exitFullscreen : copy.enterFullscreen}
            className="w-9 h-9 rounded-lg border border-evergreen/12 bg-brand-white/85 text-wf-ink hover:border-evergreen/40 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="4 14 10 14 10 20" />
                <polyline points="20 10 14 10 14 4" />
                <line x1="14" y1="10" x2="21" y2="3" />
                <line x1="3" y1="21" x2="10" y2="14" />
              </svg>
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="15 3 21 3 21 9" />
                <polyline points="9 21 3 21 3 15" />
                <line x1="21" y1="3" x2="14" y2="10" />
                <line x1="3" y1="21" x2="10" y2="14" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowInfo((v) => !v)}
            aria-label={copy.modelInfo}
            aria-expanded={showInfo}
            title={copy.modelInfo}
            className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center transition-colors cursor-pointer ${
              showInfo
                ? "border-evergreen bg-evergreen text-brand-white"
                : "border-evergreen/12 bg-brand-white/85 text-wf-ink hover:border-evergreen/40"
            }`}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </button>
        </div>
      </div>

      {/* Bottom Hotspot Detail Strip */}
      <div className="z-20">{renderBottomOverlay(handleSelectHotspotById)}</div>
    </div>
  );
}
