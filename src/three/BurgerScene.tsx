/**
 * Burger Lab: exploded Noodle Tikki Burger. `progress` 0 = exploded, 1 = stacked.
 * Labels are generic on purpose. Drag horizontally to turn, vertically to stack.
 */
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { useRef } from 'react';
import { EnvDome, LookAt } from './envs';
import { BottomBun, Patty, Noodles, Sauces, TopBun } from './foods';
import type { SceneProps } from './types';
import { t } from '../content/i18n';

// top → bottom labels from i18n: Toasted bun, Sauces, Noodles, Tikki, Toasted bun
const STACK_Y = [0, 0.3, 0.6, 0.84, 0.94]; // bottom bun, tikki, noodles, sauces, top bun
const SPREAD = 0.62;
const LOOK: [number, number, number] = [0, 0.35, 0];

function Layers({ progressRef, yawRef, labelEls }: { progressRef: React.RefObject<number>; yawRef: React.RefObject<number>; labelEls: React.RefObject<(HTMLSpanElement | null)[]> }) {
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
  return (
    <group position={[-0.75, -0.55, 0]}>
      <group ref={root} rotation={[0, 0, 0]}>
        {parts.map((p, i) => (
          <group key={i} ref={(el) => (groups.current[i] = el)}>
            {p}
          </group>
        ))}
      </group>
      <LabelProjector groups={groups} labelEls={labelEls} />
    </group>
  );
}

/** Positions plain DOM labels next to each layer by projecting the layer's height to the screen. */
function LabelProjector({ groups, labelEls }: { groups: React.RefObject<(THREE.Group | null)[]>; labelEls: React.RefObject<(HTMLSpanElement | null)[]> }) {
  const { camera, size } = useThree();
  const v = new THREE.Vector3();
  useFrame(() => {
    groups.current?.forEach((g, i) => {
      const el = labelEls.current?.[i];
      if (!g || !el) return;
      g.getWorldPosition(v);
      v.x += 1.15;
      v.y += i === 4 ? 0.3 : 0.14;
      v.project(camera);
      el.style.transform = `translate(${((v.x + 1) / 2) * size.width + 40}px, ${((1 - v.y) / 2) * size.height}px) translateY(-50%)`;
    });
  });
  return null;
}

export default function BurgerScene({
  progressRef,
  yawRef,
  onReady,
  frameloop = 'always',
  capture,
  showLabels = true,
}: SceneProps & { progressRef: React.RefObject<number>; yawRef: React.RefObject<number>; showLabels?: boolean }) {
  const labelEls = useRef<(HTMLSpanElement | null)[]>([]);
  // i18n layers are listed top → bottom; scene layers are bottom → top
  const labels = [...t.burgerLab.layers].reverse();
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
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
      <Layers progressRef={progressRef} yawRef={yawRef} labelEls={labelEls} />
    </Canvas>
      {showLabels && (
        <div aria-hidden="true" className="burger-labels" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
          {labels.map((text, i) => (
            <span key={i} ref={(el) => { labelEls.current[i] = el; }} className="burger-label" style={{ position: 'absolute', left: 0, top: 0, willChange: 'transform' }}>
              {text}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
