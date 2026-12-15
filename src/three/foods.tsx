/**
 * Procedural street-food models (no external assets). Generic shapes only: they illustrate a
 * dish's form, not a confirmed recipe.
 */
import * as THREE from 'three';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { R, remapUV, getAtlas } from './atlas';

const v2 = (x: number, y: number) => new THREE.Vector2(x, y);

/* ------------------------------------------------------------------ shared materials */
export const mats = {
  bun: new THREE.MeshStandardMaterial({ color: '#D98A3A', roughness: 0.6 }),
  bunCut: new THREE.MeshStandardMaterial({ color: '#F3D19A', roughness: 0.85 }),
  tikki: new THREE.MeshStandardMaterial({ color: '#9C5422', roughness: 0.9 }),
  tikka: new THREE.MeshStandardMaterial({ color: '#B8431F', roughness: 0.8 }),
  noodle: new THREE.MeshStandardMaterial({ color: '#F2D27A', roughness: 0.55 }),
  sauceRed: new THREE.MeshStandardMaterial({ color: '#D7261E', roughness: 0.3 }),
  sauceCream: new THREE.MeshStandardMaterial({ color: '#F6E7C8', roughness: 0.35 }),
  sesame: new THREE.MeshStandardMaterial({ color: '#FFF1CF', roughness: 0.7 }),
  steel: new THREE.MeshStandardMaterial({ color: '#D4D8E0', metalness: 1, roughness: 0.22 }),
  fry: new THREE.MeshStandardMaterial({ color: '#F4B63C', roughness: 0.7 }),
  pakoda: new THREE.MeshStandardMaterial({ color: '#B8701F', roughness: 0.95, flatShading: true }),
  chutney: new THREE.MeshStandardMaterial({ color: '#3BA55C', roughness: 0.4 }),
  cup: new THREE.MeshStandardMaterial({ color: '#FFF4E0', roughness: 0.6 }),
  mango: new THREE.MeshStandardMaterial({ color: '#FFB21B', roughness: 0.35 }),
  glass: new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    roughness: 0.05,
    metalness: 0,
    transparent: true,
    opacity: 0.28,
    clearcoat: 1,
    side: THREE.DoubleSide,
    depthWrite: false,
  }),
  drop: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.55 }),
  straw: new THREE.MeshStandardMaterial({ color: '#D7261E', roughness: 0.5 }),
  flatbread: new THREE.MeshStandardMaterial({ color: '#EBC17A', roughness: 0.85 }),
  spice: new THREE.MeshBasicMaterial({ color: '#E0461E' }),
};
let paperMat: THREE.MeshStandardMaterial | null = null;
export function getPaperMat() {
  paperMat ??= new THREE.MeshStandardMaterial({ map: getAtlas(), roughness: 0.8, side: THREE.DoubleSide });
  return paperMat;
}

/* ------------------------------------------------------------------ geometries (memoized at module level) */
const geo = {
  topBun: new THREE.LatheGeometry(
    [v2(0, 0.62), v2(0.45, 0.6), v2(0.8, 0.5), v2(1.02, 0.3), v2(1.1, 0.1), v2(1.08, 0), v2(0, 0)],
    40,
  ),
  bottomBun: new THREE.LatheGeometry([v2(0, 0.3), v2(1.06, 0.3), v2(1.1, 0.22), v2(1.08, 0.05), v2(0.95, 0), v2(0, 0)], 40),
  patty: new THREE.LatheGeometry([v2(0, 0.3), v2(0.98, 0.3), v2(1.06, 0.22), v2(1.06, 0.08), v2(0.98, 0), v2(0, 0)], 36),
  sesame: new THREE.SphereGeometry(0.045, 6, 4),
  plate: new THREE.LatheGeometry([v2(0, 0.02), v2(1.1, 0.02), v2(1.35, 0.12), v2(1.42, 0.16), v2(1.42, 0.12), v2(1.3, 0.06), v2(1.05, 0), v2(0, 0)], 48),
  fry: new THREE.BoxGeometry(0.07, 0.6, 0.07),
  cone: remapUV(new THREE.ConeGeometry(0.42, 0.9, 24, 1, true), R.PAPER),
  pakoda: (() => {
    const g = new THREE.IcosahedronGeometry(0.2, 1);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(p, i);
      const n = 1 + 0.22 * Math.sin(v.x * 31 + v.y * 17) * Math.cos(v.z * 23);
      v.multiplyScalar(n);
      v.y *= 0.7;
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  })(),
  glass: new THREE.LatheGeometry([v2(0.26, 0), v2(0.3, 0.02), v2(0.36, 1.1), v2(0.38, 1.12)], 28),
  liquid: new THREE.CylinderGeometry(0.33, 0.27, 0.95, 24),
  straw: new THREE.CylinderGeometry(0.035, 0.035, 1.2, 8),
  drop: new THREE.SphereGeometry(0.025, 6, 4),
  wrap: new THREE.CylinderGeometry(0.32, 0.32, 1.3, 24, 1),
  paperWrap: remapUV(new THREE.CylinderGeometry(0.345, 0.345, 0.7, 24, 1, true), R.PAPER),
  chutneyCup: new THREE.CylinderGeometry(0.22, 0.17, 0.2, 20),
  chutneyTop: new THREE.CircleGeometry(0.2, 20),
};

function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

/* ------------------------------------------------------------------ layers */
export function TopBun() {
  const sesame = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = sesame.current!;
    const rnd = seeded(11);
    const o = new THREE.Object3D();
    for (let i = 0; i < 34; i++) {
      const a = rnd() * Math.PI * 2;
      const r = 0.1 + rnd() * 0.75;
      const y = 0.62 - 0.38 * (r / 0.85) ** 2;
      o.position.set(Math.cos(a) * r, y + 0.02, Math.sin(a) * r);
      o.rotation.set(rnd(), a, rnd());
      o.scale.set(1, 0.5, 1.8);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <group>
      <mesh geometry={geo.topBun} material={mats.bun} castShadow />
      <mesh geometry={geo.bottomBun} material={mats.bunCut} scale={[0.99, 0.05, 0.99]} position={[0, -0.001, 0]} />
      <instancedMesh ref={sesame} args={[geo.sesame, mats.sesame, 34]} />
    </group>
  );
}

export function BottomBun() {
  return (
    <group>
      <mesh geometry={geo.bottomBun} material={mats.bun} castShadow />
      <mesh geometry={geo.bottomBun} material={mats.bunCut} scale={[0.99, 0.05, 0.99]} position={[0, 0.29, 0]} />
    </group>
  );
}

export function Patty({ material = mats.tikki }: { material?: THREE.Material }) {
  return <mesh geometry={geo.patty} material={material} castShadow />;
}

export function Noodles() {
  const g = useMemo(() => {
    const rnd = seeded(7);
    const tubes: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 14; i++) {
      const pts: THREE.Vector3[] = [];
      let a = rnd() * Math.PI * 2;
      let r = 0.2 + rnd() * 0.7;
      for (let k = 0; k < 9; k++) {
        a += 0.5 + rnd() * 0.6;
        r = Math.min(1.12, Math.max(0.1, r + (rnd() - 0.5) * 0.4));
        pts.push(new THREE.Vector3(Math.cos(a) * r, 0.06 + rnd() * 0.14, Math.sin(a) * r));
      }
      tubes.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, 0.035, 5, false));
    }
    return mergeGeometries(tubes);
  }, []);
  return <mesh geometry={g} material={mats.noodle} castShadow />;
}

export function Sauces() {
  const [red, cream] = useMemo(() => {
    const make = (r: number, seed: number) => {
      const shape = new THREE.Shape();
      const rnd = seeded(seed);
      const n = 28;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        const rr = r * (1 + 0.1 * Math.sin(a * 5 + seed) + 0.04 * rnd());
        if (i === 0) shape.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else shape.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      const g = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 4 });
      g.rotateX(-Math.PI / 2);
      return g;
    };
    return [make(1.02, 3), make(0.9, 9)];
  }, []);
  return (
    <group>
      <mesh geometry={red} material={mats.sauceRed} />
      <mesh geometry={cream} material={mats.sauceCream} position={[0.04, 0.06, -0.03]} />
    </group>
  );
}

/** Minimal BufferGeometry merge (avoids pulling the addons bundle). */
function mergeGeometries(list: THREE.BufferGeometry[]) {
  let vcount = 0;
  let icount = 0;
  list.forEach((g) => {
    vcount += g.attributes.position.count;
    icount += g.index ? g.index.count : g.attributes.position.count;
  });
  const pos = new Float32Array(vcount * 3);
  const nor = new Float32Array(vcount * 3);
  const idx = new Uint32Array(icount);
  let vo = 0;
  let io = 0;
  list.forEach((g) => {
    pos.set(g.attributes.position.array as Float32Array, vo * 3);
    nor.set(g.attributes.normal.array as Float32Array, vo * 3);
    const gi = g.index!.array;
    for (let i = 0; i < gi.length; i++) idx[io + i] = gi[i] + vo;
    vo += g.attributes.position.count;
    io += gi.length;
    g.dispose();
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}

/* ------------------------------------------------------------------ dishes */
/** Stacked noodle tikki burger at scale 1 (height ≈ 1.6). */
export function NoodleTikkiBurger({ spread = 0 }: { spread?: number }) {
  const ys = [0, 0.3, 0.6, 0.84, 0.94];
  return (
    <group>
      <group position={[0, ys[0], 0]}>
        <BottomBun />
      </group>
      <group position={[0, ys[1] + spread * 1, 0]}>
        <Patty />
      </group>
      <group position={[0, ys[2] + spread * 2, 0]}>
        <Noodles />
      </group>
      <group position={[0, ys[3] + spread * 3, 0]}>
        <Sauces />
      </group>
      <group position={[0, ys[4] + spread * 4, 0]}>
        <TopBun />
      </group>
    </group>
  );
}

export function TikkaBurger() {
  return (
    <group>
      <BottomBun />
      <group position={[0, 0.3, 0]}>
        <Patty material={mats.tikka} />
      </group>
      <group position={[0, 0.6, 0]}>
        <TopBun />
      </group>
    </group>
  );
}

export function SteelPlate(props: { scale?: number; position?: [number, number, number] }) {
  return (
    <group {...props}>
      <mesh geometry={geo.plate} material={mats.steel} receiveShadow />
    </group>
  );
}

export function FriesCone({ withDust = false }: { withDust?: boolean }) {
  const fries = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = fries.current!;
    const rnd = seeded(5);
    const o = new THREE.Object3D();
    for (let i = 0; i < 16; i++) {
      const a = rnd() * Math.PI * 2;
      const r = rnd() * 0.26;
      o.position.set(Math.cos(a) * r, 0.78 + rnd() * 0.2, Math.sin(a) * r);
      o.rotation.set((rnd() - 0.5) * 0.6, rnd() * 3, (rnd() - 0.5) * 0.6);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <group>
      <mesh geometry={geo.cone} material={getPaperMat()} rotation={[Math.PI, 0, 0]} position={[0, 0.45, 0]} castShadow />
      <instancedMesh ref={fries} args={[geo.fry, mats.fry, 16]} castShadow />
      {withDust && <SpiceDust />}
    </group>
  );
}

/** Instanced spice particles drifting up and fading (looped in the vertex shader). */
export function SpiceDust({ count = 90, puff = { current: 0 } }: { count?: number; puff?: { current: number } }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPuff: { value: 0 } }), []);
  const material = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ color: '#E0461E', transparent: true });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniforms.uTime;
      shader.uniforms.uPuff = uniforms.uPuff;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime; uniform float uPuff;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float seed = float(gl_InstanceID) * 0.6180339;
          float life = fract(uTime * (0.12 + 0.08 * fract(seed * 7.0)) + fract(seed));
          transformed *= (1.0 - life) * (1.0 + uPuff);`,
        )
        .replace(
          '#include <project_vertex>',
          `vec4 mvPosition = vec4( transformed, 1.0 );
          #ifdef USE_INSTANCING
            float s2 = float(gl_InstanceID) * 0.6180339;
            float l2 = fract(uTime * (0.12 + 0.08 * fract(s2 * 7.0)) + fract(s2));
            mat4 sIm = instanceMatrix;
            sIm[3].y += l2 * (1.4 + uPuff * 1.2);
            sIm[3].x += sin(l2 * 6.0 + s2 * 10.0) * 0.15 * (1.0 + uPuff * 2.0);
            mvPosition = sIm * mvPosition;
          #endif
          mvPosition = modelViewMatrix * mvPosition;
          gl_Position = projectionMatrix * mvPosition;`,
        );
    };
    return m;
  }, [uniforms]);
  useLayoutEffect(() => {
    const m = ref.current!;
    const rnd = seeded(13);
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      o.position.set((rnd() - 0.5) * 0.5, 1.05 + rnd() * 0.1, (rnd() - 0.5) * 0.5);
      o.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
      o.scale.setScalar(0.5 + rnd());
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
    m.userData.uniforms = uniforms;
    m.userData.puff = puff;
  }, [count, uniforms, puff]);
  return (
    <instancedMesh ref={ref} args={[undefined, material, count]} frustumCulled={false} name="spice-dust" onBeforeRender={() => {
      uniforms.uTime.value = performance.now() / 1000;
      uniforms.uPuff.value = puff.current;
    }}>
      <tetrahedronGeometry args={[0.022, 0]} />
    </instancedMesh>
  );
}

export function FishPakoda() {
  const pieces = useMemo(() => {
    const rnd = seeded(21);
    return Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2 + rnd();
      const r = i === 0 ? 0 : 0.42 + rnd() * 0.18;
      return { p: [Math.cos(a) * r, 0.14 + (i === 0 ? 0.1 : 0), Math.sin(a) * r] as [number, number, number], rot: [rnd() * 3, rnd() * 3, rnd() * 3] as [number, number, number], s: 0.9 + rnd() * 0.5 };
    });
  }, []);
  return (
    <group>
      <SteelPlate scale={0.62} />
      {pieces.map((pc, i) => (
        <mesh key={i} geometry={geo.pakoda} material={mats.pakoda} position={pc.p} rotation={pc.rot} scale={[pc.s * 1.4, pc.s, pc.s]} castShadow />
      ))}
      {/* small cup of chutney */}
      <group position={[0.62, 0.1, 0.45]}>
        <mesh geometry={geo.chutneyCup} material={mats.cup} />
        <mesh geometry={geo.chutneyTop} material={mats.chutney} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} />
      </group>
    </group>
  );
}

export function MangoShake() {
  const drops = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = drops.current!;
    const rnd = seeded(31);
    const o = new THREE.Object3D();
    for (let i = 0; i < 36; i++) {
      const a = rnd() * Math.PI * 2;
      const y = 0.1 + rnd() * 0.9;
      const r = 0.3 + (y / 1.1) * 0.065;
      o.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      o.scale.set(1, 1.3 + rnd() * 0.6, 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <group>
      <mesh geometry={geo.liquid} material={mats.mango} position={[0, 0.5, 0]} />
      <mesh geometry={geo.straw} material={mats.straw} position={[0.1, 1.05, 0]} rotation={[0, 0, -0.18]} />
      <mesh geometry={geo.glass} material={mats.glass} renderOrder={2} />
      <instancedMesh ref={drops} args={[geo.drop, mats.drop, 36]} renderOrder={3} />
    </group>
  );
}

export function KathiRoll() {
  return (
    <group rotation={[0, 0, 0.35]}>
      <mesh geometry={geo.wrap} material={mats.flatbread} castShadow />
      {/* filling peeking out of the top end */}
      <mesh position={[0, 0.66, 0]}>
        <cylinderGeometry args={[0.28, 0.3, 0.05, 20]} />
        <meshStandardMaterial color="#B8431F" roughness={0.8} />
      </mesh>
      <mesh geometry={geo.paperWrap} material={getPaperMat()} position={[0, -0.33, 0]} />
    </group>
  );
}
