"use client";

import React, { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

interface NormalizedGlbModelProps {
  url: string;
  targetLength: number;
  initialRotationY?: number;
  isMobile: boolean;
  onReady?: () => void;
}

export function NormalizedGlbModel({
  url,
  targetLength,
  initialRotationY = 0,
  isMobile,
  onReady,
}: NormalizedGlbModelProps) {
  const gltf = useGLTF(url);
  const gl = useThree((state) => state.gl);

  const normalized = useMemo(() => {
    const root = gltf.scene.clone(true);
    const maxAnisotropy = Math.min(gl.capabilities.getMaxAnisotropy(), isMobile ? 4 : 8);

    root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      materials.forEach((mat) => {
        if (!mat) return;
        if ("map" in mat && mat.map instanceof THREE.Texture) {
          mat.map.anisotropy = maxAnisotropy;
          mat.map.colorSpace = THREE.SRGBColorSpace;
          mat.map.needsUpdate = true;
        }
        if (mat instanceof THREE.MeshStandardMaterial) {
          mat.envMapIntensity = 0.75;
          mat.roughness = Math.min(mat.roughness, 0.72);
          mat.needsUpdate = true;
        }
      });
    });

    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = targetLength / maxDim;

    // Position the cloned scene so X/Z are centered at 0 and the bottom rests cleanly at y = 0
    root.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
    root.scale.setScalar(scale);

    return { root };
  }, [gltf.scene, gl, targetLength, isMobile]);

  useEffect(() => {
    onReady?.();
  }, [normalized, onReady]);

  return (
    <group rotation={[0, initialRotationY, 0]}>
      <primitive object={normalized.root} />
    </group>
  );
}
