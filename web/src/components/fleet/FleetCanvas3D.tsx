"use client";

import React, { Suspense, useCallback, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import type { FleetModel3DConfig, Model3DHotspotAnchor } from "@/data/fleet";
import { NormalizedGlbModel } from "./NormalizedGlbModel";
import {
  CameraRig,
  type CameraGoal,
  type RotateStepCommand,
  type ZoomCommand,
} from "./CameraRig";
import { Hotspots3D, type Hotspot3DItem } from "./Hotspots3D";

export interface FleetCanvas3DProps {
  modelUrl: string;
  config: FleetModel3DConfig;
  hotspots: Hotspot3DItem[];
  activeHotspotId: string;
  showHotspots: boolean;
  cameraGoal: CameraGoal;
  zoomCommand: ZoomCommand | null;
  rotateStepCommand: RotateStepCommand | null;
  autoRotate: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
  isTouchDevice: boolean;
  isFullscreen: boolean;
  isActive: boolean;
  onModelReady: () => void;
  onUserInteract: () => void;
  onAzimuthChange: (deg: number) => void;
  onSelectHotspot: (hotspotId: string, anchor: Model3DHotspotAnchor) => void;
  onContextLost: () => void;
}

export default function FleetCanvas3D({
  modelUrl,
  config,
  hotspots,
  activeHotspotId,
  showHotspots,
  cameraGoal,
  zoomCommand,
  rotateStepCommand,
  autoRotate,
  reducedMotion,
  isMobile,
  isTouchDevice,
  isFullscreen,
  isActive,
  onModelReady,
  onUserInteract,
  onAzimuthChange,
  onSelectHotspot,
  onContextLost,
}: FleetCanvas3DProps) {
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const modelLoaded = loadedUrl === modelUrl;

  const handleReady = useCallback(() => {
    setLoadedUrl(modelUrl);
    onModelReady();
  }, [modelUrl, onModelReady]);

  return (
    <Canvas
      frameloop={isActive ? "always" : "never"}
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      camera={{
        position: cameraGoal.position,
        fov: isMobile ? 38 : 34,
        near: 0.1,
        far: 60,
      }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: isMobile ? "default" : "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.04,
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        const onLost = (e: Event) => {
          e.preventDefault();
          onContextLost();
        };
        canvas.addEventListener("webglcontextlost", onLost, false);
      }}
      className="w-full h-full block"
    >
      {/* Clean sunlit studio lighting — zero external HDRI downloads, no extra 3D props */}
      <ambientLight intensity={0.45} color="#fffcf5" />
      <hemisphereLight args={["#ffffff", "#e9e2d2", 0.65]} />
      <directionalLight position={[6, 10, 7]} intensity={1.35} color="#fffaf0" />
      <directionalLight position={[-6, 5, -5]} intensity={0.55} color="#eef5f1" />

      <Environment resolution={256} frames={1}>
        {/* Overhead sunlit daylight softbox */}
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#fffdf8"
          scale={[10, 6, 1]}
          position={[0, 7, 1]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Warm right-side sunlit bounce */}
        <Lightformer
          form="rect"
          intensity={1.3}
          color="#fff4df"
          scale={[8, 4, 1]}
          position={[7, 3, 4]}
          rotation={[0, -Math.PI / 3, 0]}
        />
        {/* Soft neutral left fill */}
        <Lightformer
          form="rect"
          intensity={0.95}
          color="#f4f8f6"
          scale={[8, 4, 1]}
          position={[-7, 3, -3]}
          rotation={[0, (Math.PI * 2) / 3, 0]}
        />
      </Environment>

      <Suspense fallback={null}>
        <NormalizedGlbModel
          url={modelUrl}
          targetLength={config.targetLength}
          initialRotationY={config.initialRotationY}
          isMobile={isMobile}
          onReady={handleReady}
        />

        {/* Soft baked contact shadow under tires only — zero per-frame GPU overhead */}
        {modelLoaded && (
          <ContactShadows
            key={modelUrl}
            position={[0, 0.002, 0]}
            opacity={0.34}
            scale={9}
            blur={2.2}
            far={2.6}
            resolution={isMobile ? 256 : 512}
            frames={1}
            color="#2b261d"
          />
        )}

        {modelLoaded && (
          <Hotspots3D
            items={hotspots}
            activeId={activeHotspotId}
            visible={showHotspots}
            onSelect={onSelectHotspot}
          />
        )}
      </Suspense>

      <CameraRig
        cameraGoal={cameraGoal}
        zoomCommand={zoomCommand}
        rotateStepCommand={rotateStepCommand}
        autoRotate={autoRotate}
        reducedMotion={reducedMotion}
        enableZoom={isTouchDevice || isFullscreen}
        onUserInteract={onUserInteract}
        onAzimuthChange={onAzimuthChange}
      />
    </Canvas>
  );
}
