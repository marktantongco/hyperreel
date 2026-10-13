'use client';

/**
 * HYPERREEL — the shared 3D rig.
 *
 * The exact same component renders inside:
 *  - the landing <Canvas> (react-three-fiber), driven by scroll progress, and
 *  - the video cut's <ThreeCanvas> (@remotion/three), driven by frame progress.
 *
 * Poses are PURE functions of progress (see /src/drivers). Transforms are
 * applied inside useFrame only — never per-frame React state, never a clock.
 * No Math.random(): the particle field is built from Remotion's seeded random.
 */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { random } from 'remotion';
import type { HeroPose, ParticleFieldPose } from '@/shared/choreography';
import { choreography } from '@/shared/choreography';

const PARTICLES = choreography.landing.particles;

export type ProgressGetter = () => number;

export interface HeroRigProps {
  getProgress: ProgressGetter;
  getHeroPose: (progress: number) => HeroPose;
  getParticlePose?: (progress: number) => ParticleFieldPose;
  withParticles?: boolean;
  /** vertical bob amplitude — driven by progress, not time */
  bob?: number;
}

const vertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocal;
  void main() {
    vLocal = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uHue;
  uniform float uPulse;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocal;

  const vec3 ACID = vec3(0.784, 1.0, 0.18);
  const vec3 VIOLET = vec3(0.616, 0.482, 1.0);
  const vec3 PINK = vec3(1.0, 0.302, 0.553);
  const vec3 INK = vec3(0.957, 0.957, 0.937);

  vec3 ramp(float t) {
    vec3 a = mix(ACID, VIOLET, clamp(t, 0.0, 1.0));
    return mix(a, PINK, clamp(t - 1.0, 0.0, 1.0));
  }

  void main() {
    float fres = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.0);
    vec3 base = ramp(uHue);
    vec3 col = mix(vec3(0.045, 0.045, 0.06), base, 0.22 + fres * 0.72);
    col = mix(col, INK, pow(fres, 5.0) * 0.55);
    float bands = 0.5 + 0.5 * sin(vLocal.y * 9.0 + uHue * 6.2831);
    col += base * bands * 0.08 * (0.4 + uPulse);
    col += base * uPulse * 0.16;
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function HeroRig({
  getProgress,
  getHeroPose,
  getParticlePose,
  withParticles = true,
  bob = 0.12,
}: HeroRigProps) {
  const group = useRef<THREE.Group>(null);
  const shaded = useRef<THREE.Mesh>(null);
  const wire = useRef<THREE.Mesh>(null);
  const wireMat = useRef<THREE.MeshBasicMaterial>(null);
  const points = useRef<THREE.Points>(null);
  const pointsMat = useRef<THREE.PointsMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uHue: { value: 0 },
      uPulse: { value: 0 },
    }),
    [],
  );

  // Deterministic particle field — built once from Remotion's seeded random,
  // so the landing and the video render the exact same cloud.
  const particlePositions = useMemo(() => {
    const arr = new Float32Array(PARTICLES.count * 3);
    for (let i = 0; i < PARTICLES.count; i++) {
      const r = PARTICLES.spread * (0.3 + random(`${PARTICLES.seed}-r-${i}`) * 0.7);
      const theta = random(`${PARTICLES.seed}-t-${i}`) * Math.PI * 2;
      const phi = Math.acos(2 * random(`${PARTICLES.seed}-p-${i}`) - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  // Poses are applied ONLY inside useFrame — r3f runs it once per rendered
  // frame in both renderers (landing: RAF loop; video: ThreeCanvas advances
  // per Remotion frame), so this stays deterministic and lint-clean.
  useFrame(() => {
    const p = Math.min(1, Math.max(0, getProgress()));
    const pose = getHeroPose(p);
    if (group.current) {
      group.current.rotation.set(pose.rotation[0], pose.rotation[1], pose.rotation[2]);
      group.current.scale.setScalar(pose.scale);
      group.current.position.y = Math.sin(p * Math.PI * 3) * bob;
    }
    uniforms.uHue.value = pose.hue;
    uniforms.uPulse.value = pose.pulse;
    if (wireMat.current) wireMat.current.opacity = pose.wireMix * 0.55;
    if (withParticles && points.current && pointsMat.current) {
      const field = getParticlePose
        ? getParticlePose(p)
        : { opacity: 0.5, spreadScale: 1 };
      points.current.scale.setScalar(field.spreadScale);
      points.current.rotation.y = p * PARTICLES.spinTurns * Math.PI * 2;
      pointsMat.current.opacity = field.opacity;
    }
  });

  return (
    <group ref={group}>
      <mesh ref={shaded}>
        <torusKnotGeometry args={[1.5, 0.46, 220, 36]} />
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
        />
      </mesh>
      <mesh ref={wire}>
        <torusKnotGeometry args={[1.5, 0.46, 110, 18]} />
        <meshBasicMaterial
          ref={wireMat}
          color={choreography.palette.acid}
          wireframe
          transparent
          opacity={0.4}
          depthWrite={false}
        />
      </mesh>
      {withParticles ? (
        <points ref={points}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[particlePositions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            ref={pointsMat}
            color={choreography.palette.acid}
            size={PARTICLES.size}
            sizeAttenuation
            transparent
            opacity={0.5}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      ) : null}
    </group>
  );
}
