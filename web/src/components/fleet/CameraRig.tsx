"use client";

import React, { useEffect, useRef } from "react";
import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

export interface CameraGoal {
  position: [number, number, number];
  target: [number, number, number];
  nonce: number;
}

export interface ZoomCommand {
  direction: "in" | "out";
  nonce: number;
}

export interface RotateStepCommand {
  deltaRad: number;
  nonce: number;
}

interface CameraRigProps {
  cameraGoal: CameraGoal;
  zoomCommand: ZoomCommand | null;
  rotateStepCommand: RotateStepCommand | null;
  autoRotate: boolean;
  reducedMotion: boolean;
  enableZoom: boolean;
  onUserInteract: () => void;
  onAzimuthChange: (deg: number) => void;
}

const MIN_DISTANCE = 3.2;
const MAX_DISTANCE = 9.5;
const LERP_SPEED = 5.5;

export function CameraRig({
  cameraGoal,
  zoomCommand,
  rotateStepCommand,
  autoRotate,
  reducedMotion,
  enableZoom,
  onUserInteract,
  onAzimuthChange,
}: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera, size } = useThree();

  const desiredPos = useRef(new THREE.Vector3(...cameraGoal.position));
  const desiredTarget = useRef(new THREE.Vector3(...cameraGoal.target));
  const isTransitioning = useRef(false);
  const lastReportedDeg = useRef(-1);
  const initialized = useRef(false);

  // Portrait mobile needs slightly more distance so the entire van fits with margin
  const aspectFactor = size.width > 0 && size.height > 0 && size.width / size.height < 0.95 ? 1.24 : 1;

  useEffect(() => {
    const [tx, ty, tz] = cameraGoal.target;
    const [px, py, pz] = cameraGoal.position;
    const targetVec = new THREE.Vector3(tx, ty, tz);
    const offset = new THREE.Vector3(px - tx, py - ty, pz - tz).multiplyScalar(aspectFactor);
    const finalPos = targetVec.clone().add(offset);

    desiredTarget.current.copy(targetVec);
    desiredPos.current.copy(finalPos);

    if (!initialized.current || reducedMotion) {
      initialized.current = true;
      camera.position.copy(finalPos);
      if (controlsRef.current) {
        controlsRef.current.target.copy(targetVec);
        controlsRef.current.update();
      }
      isTransitioning.current = false;
    } else {
      isTransitioning.current = true;
    }
  }, [cameraGoal, aspectFactor, camera, reducedMotion]);

  useEffect(() => {
    if (!zoomCommand || !controlsRef.current) return;
    const controls = controlsRef.current;
    const target = controls.target.clone();
    const offset = camera.position.clone().sub(target);
    const currentDist = offset.length();
    const factor = zoomCommand.direction === "in" ? 0.82 : 1.22;
    const nextDist = THREE.MathUtils.clamp(currentDist * factor, MIN_DISTANCE, MAX_DISTANCE);
    offset.setLength(nextDist);

    desiredTarget.current.copy(target);
    desiredPos.current.copy(target.add(offset));
    if (reducedMotion) {
      camera.position.copy(desiredPos.current);
      controls.update();
      isTransitioning.current = false;
    } else {
      isTransitioning.current = true;
    }
  }, [zoomCommand, camera, reducedMotion]);

  useEffect(() => {
    if (!rotateStepCommand || !controlsRef.current) return;
    const controls = controlsRef.current;
    const target = controls.target.clone();
    const offset = camera.position.clone().sub(target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotateStepCommand.deltaRad);

    desiredTarget.current.copy(target);
    desiredPos.current.copy(target.add(offset));
    if (reducedMotion) {
      camera.position.copy(desiredPos.current);
      controls.update();
      isTransitioning.current = false;
    } else {
      isTransitioning.current = true;
    }
  }, [rotateStepCommand, camera, reducedMotion]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    controls.autoRotate = autoRotate && !reducedMotion && !isTransitioning.current;

    if (isTransitioning.current) {
      const alpha = 1 - Math.exp(-LERP_SPEED * Math.min(delta, 0.05));
      camera.position.lerp(desiredPos.current, alpha);
      controls.target.lerp(desiredTarget.current, alpha);

      if (
        camera.position.distanceTo(desiredPos.current) < 0.015 &&
        controls.target.distanceTo(desiredTarget.current) < 0.015
      ) {
        camera.position.copy(desiredPos.current);
        controls.target.copy(desiredTarget.current);
        isTransitioning.current = false;
      }
      controls.update();
    }

    const rawDeg = Math.round(((THREE.MathUtils.radToDeg(controls.getAzimuthalAngle()) % 360) + 360) % 360);
    if (rawDeg !== lastReportedDeg.current) {
      lastReportedDeg.current = rawDeg;
      onAzimuthChange(rawDeg);
    }
  });

  const handleStart = () => {
    isTransitioning.current = false;
    onUserInteract();
  };

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      enablePan={false}
      enableZoom={enableZoom}
      rotateSpeed={0.78}
      zoomSpeed={0.8}
      minDistance={MIN_DISTANCE}
      maxDistance={MAX_DISTANCE}
      minPolarAngle={Math.PI * 0.14}
      maxPolarAngle={Math.PI * 0.485}
      autoRotate={autoRotate && !reducedMotion}
      autoRotateSpeed={0.65}
      onStart={handleStart}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_ROTATE,
      }}
    />
  );
}
