'use client';

/**
 * HYPERREEL — the landing canvas.
 * Fixed full-viewport react-three-fiber layer. GSAP ScrollTrigger writes
 * scroll progress into a ref; the shared rig + camera read it every frame.
 * Pointer events pass through — the DOM owns interaction.
 */
import { useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { HeroRig } from '@/shared/three/HeroRig';
import { CameraRig } from '@/shared/three/CameraRig';
import { landingCamera, landingHero, landingParticles, type ProgressRef } from '@/drivers/heroDriver';

export function LandingCanvas({ progressRef }: { progressRef: ProgressRef }) {
  // Live scroll progress, read inside useFrame — never during render.
  const getProgress = useCallback(() => progressRef.current, [progressRef]);

  return (
    <div className="fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ fov: 42, position: [0, 0.15, 9.6], near: 0.1, far: 200 }}
      >
        <CameraRig getProgress={getProgress} getCameraPose={landingCamera} />
        <HeroRig
          getProgress={getProgress}
          getHeroPose={landingHero}
          getParticlePose={landingParticles}
        />
      </Canvas>
    </div>
  );
}
