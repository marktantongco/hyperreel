'use client';

/**
 * HYPERREEL — camera driver.
 *
 * Moves the active r3f camera along a choreography track. Pure function
 * of progress, applied inside useFrame only. Works inside both <Canvas>
 * (landing) and <ThreeCanvas> (video).
 */
import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { CameraPose } from '@/shared/choreography';
import type { ProgressGetter } from '@/shared/three/HeroRig';

export interface CameraRigProps {
  getProgress: ProgressGetter;
  getCameraPose: (progress: number) => CameraPose;
}

const lookTarget = new THREE.Vector3();

export function CameraRig({ getProgress, getCameraPose }: CameraRigProps) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const lastFov = useRef(-1);

  useFrame(() => {
    const p = Math.min(1, Math.max(0, getProgress()));
    const pose = getCameraPose(p);
    camera.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
    lookTarget.set(pose.look[0], pose.look[1], pose.look[2]);
    camera.lookAt(lookTarget);
    if (pose.fov !== lastFov.current) {
      camera.fov = pose.fov;
      camera.updateProjectionMatrix();
      lastFov.current = pose.fov;
    }
  });

  return null;
}
