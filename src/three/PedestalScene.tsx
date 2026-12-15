/** Favorites pedestal: a spinning stainless-steel plate that swaps dishes with the active card. */
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { useEffect, useRef, useState } from 'react';
import { FishPakoda, FriesCone, KathiRoll, MangoShake, NoodleTikkiBurger, SteelPlate, TikkaBurger } from './foods';
import { prepareAtlas } from './atlas';
import { EnvDome, LookAt } from './envs';

const LOOK: [number, number, number] = [0, -0.05, 0];
import type { SceneProps } from './types';
import type { Favorite } from '../content/business';

function Dish({ id }: { id: Favorite['id'] }) {
  switch (id) {
    case 'noodle-tikki-burger':
      return <group scale={0.62} position={[0, 0.08, 0]}><NoodleTikkiBurger /></group>;
    case 'tikka-burger':
      return <group scale={0.66} position={[0, 0.08, 0]}><TikkaBurger /></group>;
    case 'masala-fries':
      return <group scale={0.95} position={[0, 0.08, 0]}><FriesCone withDust /></group>;
    case 'fish-pakoda':
      return <group scale={1.05} position={[0, 0.02, 0]}><FishPakoda /></group>;
    case 'kathi-roll':
      return <group scale={0.85} position={[0, 0.62, 0]}><KathiRoll /></group>;
    case 'mango-shake':
      return <group scale={0.95} position={[0, 0.06, 0]}><MangoShake /></group>;
  }
}

function Pedestal({ id, spin }: { id: Favorite['id']; spin: boolean }) {
  const turn = useRef<THREE.Group>(null);
  const swap = useRef<THREE.Group>(null);
  const [shown, setShown] = useState(id);
  const phase = useRef<'in' | 'out' | 'idle'>('idle');
  const s = useRef(1);
  useEffect(() => {
    if (id !== shown) phase.current = 'out';
  }, [id, shown]);
  useFrame((_, dt) => {
    if (turn.current && spin) turn.current.rotation.y += dt * 0.6;
    if (phase.current === 'out') {
      s.current = Math.max(0, s.current - dt * 7);
      if (s.current === 0) {
        setShown(id);
        phase.current = 'in';
      }
    } else if (phase.current === 'in') {
      s.current = Math.min(1, s.current + dt * 6);
      if (s.current === 1) phase.current = 'idle';
    }
    if (swap.current) {
      const k = phase.current === 'in' ? 1 + Math.sin(s.current * Math.PI) * 0.12 : 1;
      swap.current.scale.setScalar(s.current * k);
    }
  });
  return (
    <group position={[0, -0.6, 0]}>
      {/* column */}
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[0.5, 0.7, 0.9, 32]} />
        <meshStandardMaterial color="#d4d8e0" metalness={1} roughness={0.25} />
      </mesh>
      <group ref={turn}>
        <SteelPlate scale={1} position={[0, -0.05, 0]} />
        <group ref={swap}>
          <Dish id={shown} />
        </group>
      </group>
    </group>
  );
}

export default function PedestalScene({ id, onReady, frameloop = 'always', capture, spin = true }: SceneProps & { id: Favorite['id']; spin?: boolean }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    prepareAtlas().then(() => setReady(true));
  }, []);
  if (!ready) return null;
  return (
    <Canvas
      dpr={capture ? 1 : [1, 1.75]}
      frameloop={frameloop}
      camera={{ fov: 30, position: [0, 2.0, 5.0] }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, preserveDrawingBuffer: !!capture }}
      onCreated={({ gl }) => {
        requestAnimationFrame(() => requestAnimationFrame(() => onReady?.(gl.domElement)));
      }}
    >
      <hemisphereLight args={['#fff4e0', '#0e7c86', 1.1]} />
      <directionalLight position={[3, 5, 4]} intensity={2.4} color="#FFB55E" />
      <directionalLight position={[-4, 2, -3]} intensity={1} color="#4FB3BF" />
      <LookAt target={LOOK} />
      <Environment resolution={64} frames={1}>
        <EnvDome />
        <Lightformer form="rect" intensity={3} color="#FFB55E" position={[4, 4, 4]} scale={[5, 3, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#C3177E" position={[-4, 3, -3]} scale={[5, 3, 1]} />
        <Lightformer form="rect" intensity={1} color="#ffffff" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[6, 6, 1]} />
      </Environment>
      <Pedestal id={id} spin={spin} />
    </Canvas>
  );
}
