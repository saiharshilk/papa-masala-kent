/**
 * Burger Lab: exploded Noodle Tikki Burger. `progress` 0 = exploded, 1 = stacked.
 * Labels are generic on purpose. Drag horizontally to turn, vertically to stack.
 */
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Environment, Lightformer } from '@react-three/drei';
import { useRef } from 'react';
import { EnvDome, LookAt } from './envs';
import { BottomBun, Patty, Noodles, Sauces, TopBun } from './foods';
import type { SceneProps } from './types';
import { t } from '../content/i18n';

// top → bottom labels from i18n: Toasted bun, Sauces, Noodles, Tikki, Toasted bun
const STACK_Y = [0, 0.3, 0.6, 0.84, 0.94]; // bottom bun, tikki, noodles, sauces, top bun
const SPREAD = 0.62;
const LOOK: [number, number, number] = [0, 0.35, 0];

function Layers({ progressRef, yawRef, showLabels }: { progressRef: React.RefObject<number>; yawRef: React.RefObject<number>; showLabels: boolean }) {
  const groups = useRef<(THREE.Group | null)[]>([]);
  const root = useRef<THREE.Group>(null);
  const cur = useRef(progressRef.current ?? 0);
  useFrame((_, dt) => {
    cur.current = THREE.MathUtils.damp(cur.current, progressRef.current ?? 0, 9, dt);
    const spread = (1 - cur.current) * SPREAD;
    groups.current.forEach((g, i) => {
      if (g) g.position.y = STACK_Y[i] + spread * i - (1 - cur.current) * 1.1;
    });
    if (root.current) root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, yawRef.current ?? 0, 6, dt);
  });
  const parts = [<BottomBun key="b" />, <Patty key="p" />, <Noodles key="n" />, <Sauces key="s" />, <TopBun key="t" />];
  // i18n layers are listed top → bottom
  const labels = [...t.burgerLab.layers].reverse();
  return (
    <group position={[-0.75, -0.55, 0]}>
      <group ref={root} rotation={[0, 0, 0]}>
        {parts.map((p, i) => (
          <group key={i} ref={(el) => (groups.current[i] = el)}>
            {p}
          </group>
        ))}
      </group>
      {showLabels &&
        parts.map((_, i) => (
          <LabelAt key={i} index={i} text={labels[i]} groups={groups} />
        ))}
    </group>
  );
}

function LabelAt({ index, text, groups }: { index: number; text: string; groups: React.RefObject<(THREE.Group | null)[]> }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    const g = groups.current?.[index];
    if (g && ref.current) ref.current.position.y = g.position.y + (index === 4 ? 0.3 : 0.14);
  });
  return (
    <group ref={ref} position={[1.05, 0, 0]}>
      <Html zIndexRange={[10, 0]} style={{ pointerEvents: 'none', transform: 'translate(44px, -50%)' }}>
        <span className="burger-label" aria-hidden="true">
          {text}
        </span>
      </Html>
    </group>
  );
}

export default function BurgerScene({
  progressRef,
  yawRef,
  onReady,
  frameloop = 'always',
  capture,
  showLabels = true,
}: SceneProps & { progressRef: React.RefObject<number>; yawRef: React.RefObject<number>; showLabels?: boolean }) {
  return (
    <Canvas
      dpr={capture ? 1 : [1, 1.75]}
      frameloop={frameloop}
      camera={{ fov: 30, position: [0, 2.4, 9.2] }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, preserveDrawingBuffer: !!capture }}
      onCreated={({ gl }) => {
        requestAnimationFrame(() => requestAnimationFrame(() => onReady?.(gl.domElement)));
      }}
      style={{ touchAction: 'pan-y' }}
    >
      <hemisphereLight args={['#fff4e0', '#c3177e', 1.1]} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} color="#FFB55E" />
      <directionalLight position={[-5, 2, -3]} intensity={0.9} color="#4FB3BF" />
      <LookAt target={LOOK} />
      <Environment resolution={32} frames={1}>
        <EnvDome />
        <Lightformer form="rect" intensity={2} color="#FFB55E" position={[4, 4, 4]} scale={[5, 3, 1]} />
        <Lightformer form="rect" intensity={1} color="#4FB3BF" position={[-4, 3, -3]} scale={[5, 3, 1]} />
      </Environment>
      <Layers progressRef={progressRef} yawRef={yawRef} showLabels={showLabels} />
    </Canvas>
  );
}
