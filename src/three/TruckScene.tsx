/**
 * Hero: "Truck at golden hour". Fully procedural; one shared canvas-painted atlas.
 */
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, Html } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { R, atlasPlane, prepareAtlas, getAtlas } from './atlas';
import { FriesCone, MangoShake, FishPakoda } from './foods';
import type { SceneProps } from './types';
import { EnvDome } from './envs';

const ARRIVE_MS = 1300;

/* ------------------------------------------------------------------ sky + backdrop */
function Sky() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {},
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `varying vec3 vP;
          void main(){
            float h = vP.y;
            vec3 top = vec3(0.20,0.55,0.62);
            vec3 mid = vec3(0.55,0.78,0.76);
            vec3 hor = vec3(1.0,0.78,0.50);
            vec3 low = vec3(1.0,0.62,0.32);
            vec3 c = mix(hor, mid, smoothstep(0.02, 0.22, h));
            c = mix(c, top, smoothstep(0.22, 0.6, h));
            c = mix(low, c, smoothstep(-0.05, 0.03, h));
            // warm sun glow on the right
            float sun = pow(max(dot(normalize(vP), normalize(vec3(0.75,0.12,-0.65))), 0.0), 40.0);
            c += vec3(1.0,0.72,0.35) * sun * 0.9;
            gl_FragColor = vec4(c, 1.0);
          }`,
      }),
    [],
  );
  return <mesh material={mat} scale={80}><sphereGeometry args={[1, 24, 16]} /></mesh>;
}

/** Pacific Northwest evergreens on the horizon. */
function Trees() {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current!;
    const o = new THREE.Object3D();
    let s = 3;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 46; i++) {
      const x = -34 + i * 1.5 + rnd() * 1.2;
      const h = 3 + rnd() * 4.5;
      o.position.set(x, h / 2 - 0.2, -18 - rnd() * 6);
      o.scale.set(1 + rnd() * 0.5, h, 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, 46]}>
      <coneGeometry args={[0.9, 1, 6]} />
      <meshStandardMaterial color="#1c4a4d" roughness={1} />
    </instancedMesh>
  );
}

function Ground() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[90, 60]} />
        <meshStandardMaterial color="#6a5a63" roughness={0.5} metalness={0.15} />
      </mesh>
      {/* wet patches that catch the string-light glow */}
      {[
        [-1, 2.6, 2.2],
        [2.4, 3.4, 1.4],
        [0.6, 4.2, 1],
      ].map(([x, z, s], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.005, z]} scale={[s * 1.6, s, 1]}>
          <circleGeometry args={[1, 24]} />
          <meshStandardMaterial color="#25212c" roughness={0.08} metalness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

function LightPools() {
  const tex = useMemo(() => {
    const t = getAtlas().clone();
    t.repeat.set(R.GLOW.w / 2048, R.GLOW.h / 2048);
    t.offset.set(R.GLOW.x / 2048, 1 - (R.GLOW.y + R.GLOW.h) / 2048);
    return t;
  }, []);
  return (
    <group>
      {[-1.1, 0.3, 1.6].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.012, 1.9]}>
          <planeGeometry args={[2.6, 1.6]} />
          <meshBasicMaterial map={tex} color="#ffb55e" transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function Stool({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.48, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.32, 0.08, 20]} />
        <meshStandardMaterial color="#C3177E" roughness={0.6} />
      </mesh>
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.22, 0.22, Math.sin(a) * 0.22]} rotation={[Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15]}>
            <cylinderGeometry args={[0.025, 0.025, 0.46, 6]} />
            <meshStandardMaterial color="#d4d8e0" metalness={1} roughness={0.3} />
          </mesh>
        );
      })}
    </group>
  );
}

/* ------------------------------------------------------------------ truck parts */
const BODY = { x0: -1.5, x1: 2.3, y0: 0.62, y1: 2.82, z: 1.0 };
const BW = BODY.x1 - BODY.x0;
const BH = BODY.y1 - BODY.y0;
const BCX = (BODY.x0 + BODY.x1) / 2;
const BCY = (BODY.y0 + BODY.y1) / 2;
// Serving window (matches the gap painted into the atlas side panel)
const WIN = { x0: -1.25, x1: 1.15, y0: 1.52, y1: 2.52 };
const WCX = (WIN.x0 + WIN.x1) / 2;
const WW = WIN.x1 - WIN.x0;
const WH = WIN.y1 - WIN.y0;

const paintMat = () => new THREE.MeshStandardMaterial({ map: getAtlas(), roughness: 0.45, metalness: 0.15 });

function Wheel({ x, z, spin }: { x: number; z: number; spin: React.RefObject<number> }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (ref.current) ref.current.rotation.z = spin.current ?? 0;
  });
  return (
    <group position={[x, 0.46, z]}>
      <group ref={ref}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.46, 0.46, 0.34, 20]} />
          <meshStandardMaterial color="#17131f" roughness={0.9} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, z > 0 ? 0.175 : -0.175]}>
          <cylinderGeometry args={[0.26, 0.26, 0.02, 12]} />
          <meshStandardMaterial color="#d4d8e0" metalness={1} roughness={0.25} />
        </mesh>
        {/* painted hub star, makes the spin visible */}
        <mesh position={[0, 0, z > 0 ? 0.19 : -0.19]}>
          <boxGeometry args={[0.36, 0.06, 0.01]} />
          <meshStandardMaterial color="#D7261E" />
        </mesh>
      </group>
    </group>
  );
}

/** Instanced marigold garland with a swing vertex shader, plus tassels at the hooks. */
function Garland({ from, to, y, z, swags = 6 }: { from: number; to: number; y: number; z: number; swags?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const perSwag = 12;
  const count = swags * perSwag;
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.75 });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniforms.uTime;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime; attribute float aSag;')
        .replace(
          '#include <project_vertex>',
          `vec4 mvPosition = vec4( transformed, 1.0 );
          #ifdef USE_INSTANCING
            mat4 gIm = instanceMatrix;
            float ph = gIm[3].x * 1.7;
            gIm[3].z += sin(uTime * 1.6 + ph) * 0.09 * aSag;
            gIm[3].x += sin(uTime * 1.1 + ph) * 0.03 * aSag;
            mvPosition = gIm * mvPosition;
          #endif
          mvPosition = modelViewMatrix * mvPosition;
          gl_Position = projectionMatrix * mvPosition;`,
        );
    };
    return m;
  }, [uniforms]);
  const geometry = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(0.075, 0);
    g.setAttribute('aSag', new THREE.InstancedBufferAttribute(new Float32Array(count), 1));
    return g;
  }, [count]);
  useLayoutEffect(() => {
    const m = ref.current!;
    const o = new THREE.Object3D();
    const sag = geometry.getAttribute('aSag') as THREE.InstancedBufferAttribute;
    const colors = ['#FFA41B', '#FFC93C', '#FF8A00', '#FFA41B'];
    const col = new THREE.Color();
    const sw = (to - from) / swags;
    let i = 0;
    for (let s = 0; s < swags; s++) {
      for (let k = 0; k < perSwag; k++) {
        const t = (k + 0.5) / perSwag;
        const d = 4 * t * (1 - t);
        o.position.set(from + (s + t) * sw, y - d * 0.32, z);
        o.rotation.set(k, k * 2, 0);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
        m.setColorAt(i, col.set(colors[(k + s) % colors.length]));
        sag.setX(i, d);
        i++;
      }
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    sag.needsUpdate = true;
  }, [from, to, y, z, swags, geometry]);
  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime;
  });
  const tassels = useMemo(() => Array.from({ length: swags + 1 }, (_, s) => from + (s * (to - from)) / swags), [from, to, swags]);
  return (
    <group>
      <instancedMesh ref={ref} args={[geometry, material, count]} frustumCulled={false} castShadow />
      {tassels.map((x, i) => (
        <Tassel key={i} x={x} y={y} z={z} color={i % 2 ? '#C3177E' : '#0E7C86'} phase={i} />
      ))}
    </group>
  );
}

function Tassel({ x, y, z, color, phase }: { x: number; y: number; z: number; color: string; phase: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.x = Math.sin(clock.elapsedTime * 2.1 + phase) * 0.12;
  });
  return (
    <group ref={ref} position={[x, y, z]}>
      <mesh position={[0, -0.12, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.24, 4]} />
        <meshStandardMaterial color="#1C1530" />
      </mesh>
      <mesh position={[0, -0.26, 0]}>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, -0.38, 0]}>
        <coneGeometry args={[0.06, 0.2, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

/** Instanced string-light bulbs on a sagging wire. Emissive > 1 so only they bloom. */
function StringLights({ from, to, y, z, n = 22 }: { from: number; to: number; y: number; z: number; n?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const curve = useMemo(() => {
    const pts = Array.from({ length: 9 }, (_, i) => {
      const t = i / 8;
      return new THREE.Vector3(from + t * (to - from), y - Math.sin(t * Math.PI * 3) ** 2 * 0.16, z + Math.sin(t * Math.PI) * 0.05);
    });
    return new THREE.CatmullRomCurve3(pts);
  }, [from, to, y, z]);
  useLayoutEffect(() => {
    const m = ref.current!;
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const p = curve.getPoint((i + 0.5) / n);
      o.position.set(p.x, p.y - 0.06, p.z);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [curve, n]);
  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 48, 0.008, 4, false]} />
        <meshBasicMaterial color="#1C1530" />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, n]}>
        <sphereGeometry args={[0.055, 8, 6]} />
        <meshBasicMaterial color={new THREE.Color('#ffcf7a').multiplyScalar(4)} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

/** Counter items with hover labels. */
function CounterItem({ name, position, children, onHover, hovered }: { name: string; position: [number, number, number]; children: React.ReactNode; onHover: (n: string | null) => void; hovered: boolean }) {
  return (
    <group
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(name);
        document.body.style.cursor = 'help';
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = '';
      }}
    >
      {children}
      {hovered && (
        <Html position={[0, 1.15, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <span className="burger-label" style={{ ['--leader' as string]: '0px' }}>
            {name}
          </span>
        </Html>
      )}
    </group>
  );
}

function Truck({ scrollRef, parked }: { scrollRef: React.RefObject<number>; parked: boolean }) {
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const awning = useRef<THREE.Group>(null);
  const spin = useRef(0);
  const start = useRef<number | null>(null);
  const puff = useRef(0);
  const [hovered, setHovered] = useState<string | null>(null);
  const mat = useMemo(paintMat, []);
  const geos = useMemo(
    () => ({
      side: atlasPlane(BW, BH, R.SIDE),
      back: atlasPlane(2.0, 1.15, R.BACK),
      cabSide: atlasPlane(1.3, 0.75, R.CAB),
      awning: atlasPlane(WW + 0.2, 1.05, R.AWNING),
    }),
    [],
  );

  useFrame((state, dt) => {
    const now = state.clock.elapsedTime * 1000;
    start.current ??= now;
    const t = parked ? 1 : Math.min(1, (now - start.current) / ARRIVE_MS);
    // ease-out with a small overshoot, then a suspension bounce
    const c1 = 1.2;
    const e = 1 + (c1 + 1) * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    const x = (1 - e) * 13;
    if (group.current) {
      const prev = group.current.position.x;
      group.current.position.x = x;
      spin.current += (prev - x) / 0.46;
    }
    if (body.current) {
      const since = (now - start.current - ARRIVE_MS) / 1000;
      body.current.position.y = !parked && since > 0 && since < 1.2 ? Math.sin(since * 14) * 0.035 * Math.exp(-since * 4) : 0;
      body.current.rotation.z = !parked && t < 1 ? -0.015 : 0;
    }
    // awning: opens after arrival, further with scroll
    const scroll = scrollRef.current ?? 0;
    const target = t >= 1 ? 0.78 + Math.min(1, scroll * 2.2) * 0.22 : 0;
    if (awning.current) {
      const cur = awning.current.userData.p ?? (parked ? target : 0);
      const next = THREE.MathUtils.damp(cur, target, 5, dt);
      awning.current.userData.p = next;
      awning.current.rotation.x = -next * 1.3;
    }
    puff.current = THREE.MathUtils.damp(puff.current, Math.min(1, scroll * 3), 3, dt);
  });

  return (
    <group ref={group} position={[parked ? 0 : 13, 0, 0]}>
      <group ref={body}>
        {/* box body */}
        <mesh position={[BCX, BCY, 0]} castShadow receiveShadow>
          <boxGeometry args={[BW, BH, 2]} />
          <meshStandardMaterial color="#1F4FBF" roughness={0.5} metalness={0.2} />
        </mesh>
        {/* painted side panel (+z) and far side (-z) */}
        <mesh geometry={geos.side} material={mat} position={[BCX, BCY, BODY.z + 0.003]} />
        <mesh geometry={geos.side} material={mat} position={[BCX, BCY, -BODY.z - 0.003]} rotation={[0, Math.PI, 0]} />
        {/* tailgate (+x) */}
        <mesh geometry={geos.back} material={mat} position={[BODY.x1 + 0.003, BCY + 0.2, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.95, 0.95, 1]} />
        {/* roof cap + chrome trim */}
        <mesh position={[BCX, BODY.y1 + 0.05, 0]}>
          <boxGeometry args={[BW + 0.06, 0.1, 2.06]} />
          <meshStandardMaterial color="#FFA41B" metalness={0.2} roughness={0.5} />
        </mesh>
        <mesh position={[BCX, BODY.y0 + 0.04, 1.02]}>
          <boxGeometry args={[BW, 0.08, 0.04]} />
          <meshStandardMaterial color="#d4d8e0" metalness={1} roughness={0.2} />
        </mesh>
        {/* serving window: warm interior */}
        <mesh position={[WCX, (WIN.y0 + WIN.y1) / 2, BODY.z + 0.006]}>
          <planeGeometry args={[WW, WH]} />
          <meshStandardMaterial color="#3a1d0e" emissive="#ff9a3c" emissiveIntensity={0.28} roughness={1} />
        </mesh>
        {/* window frame */}
        {[
          [WCX, WIN.y1, WW + 0.1, 0.07],
          [WIN.x0, (WIN.y0 + WIN.y1) / 2, 0.07, WH],
          [WIN.x1, (WIN.y0 + WIN.y1) / 2, 0.07, WH],
        ].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, BODY.z + 0.03]}>
            <boxGeometry args={[w, h, 0.06]} />
            <meshStandardMaterial color="#d4d8e0" metalness={1} roughness={0.22} />
          </mesh>
        ))}
        {/* counter shelf */}
        <mesh position={[WCX, WIN.y0 - 0.03, BODY.z + 0.25]} castShadow receiveShadow>
          <boxGeometry args={[WW + 0.2, 0.07, 0.55]} />
          <meshStandardMaterial color="#d4d8e0" metalness={0.9} roughness={0.3} />
        </mesh>
        {/* awning hinged at the window top */}
        <group ref={awning} position={[WCX, WIN.y1 + 0.06, BODY.z + 0.05]}>
          <mesh geometry={geos.awning} material={mat} position={[0, -0.52, 0]} castShadow />
          <mesh position={[0, -0.52, -0.012]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[WW + 0.2, 1.05]} />
            <meshStandardMaterial color="#C3177E" />
          </mesh>
        </group>
        {/* counter items */}
        <group position={[0, WIN.y0 + 0.01, BODY.z + 0.28]}>
          <CounterItem name="Masala Fries" position={[WCX - 0.75, 0, 0]} onHover={setHovered} hovered={hovered === 'Masala Fries'}>
            <group scale={0.42}>
              <FriesCone withDust />
            </group>
          </CounterItem>
          <CounterItem name="Mango Shake" position={[WCX + 0.05, 0, 0.02]} onHover={setHovered} hovered={hovered === 'Mango Shake'}>
            <group scale={0.48}>
              <MangoShake />
            </group>
          </CounterItem>
          <CounterItem name="Fried Fish Pakoda" position={[WCX + 0.72, 0, 0]} onHover={setHovered} hovered={hovered === 'Fried Fish Pakoda'}>
            <group scale={0.34}>
              <FishPakoda />
            </group>
          </CounterItem>
        </group>
        {/* cab (-x) */}
        <group position={[BODY.x0 - 0.68, 0, 0]}>
          <mesh position={[0, 1.42, 0]} castShadow>
            <boxGeometry args={[1.36, 1.6, 1.9]} />
            <meshStandardMaterial color="#D7261E" roughness={0.45} metalness={0.2} />
          </mesh>
          <mesh geometry={geos.cabSide} material={mat} position={[0.05, 1.05, 0.953]} />
          {/* windshield + side window */}
          <mesh position={[-0.69, 1.82, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[1.6, 0.62]} />
            <meshStandardMaterial color="#13202b" metalness={0.6} roughness={0.08} />
          </mesh>
          <mesh position={[0.1, 1.86, 0.955]}>
            <planeGeometry args={[0.95, 0.5]} />
            <meshStandardMaterial color="#13202b" metalness={0.6} roughness={0.08} />
          </mesh>
          {/* bumper + headlight */}
          <mesh position={[-0.72, 0.62, 0]}>
            <boxGeometry args={[0.12, 0.22, 2.0]} />
            <meshStandardMaterial color="#d4d8e0" metalness={1} roughness={0.2} />
          </mesh>
          <mesh position={[-0.69, 1.0, 0.7]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.13, 0.13, 0.05, 16]} />
            <meshBasicMaterial color={new THREE.Color('#fff2c2').multiplyScalar(2.5)} toneMapped={false} />
          </mesh>
          {/* roof board */}
          <mesh position={[0.05, 2.32, 0]}>
            <boxGeometry args={[1.0, 0.22, 1.7]} />
            <meshStandardMaterial color="#FFC93C" roughness={0.5} />
          </mesh>
        </group>
        <Garland from={BODY.x0 + 0.02} to={BODY.x1 - 0.02} y={BODY.y1 - 0.02} z={BODY.z + 0.07} />
        <StringLights from={BODY.x0} to={BODY.x1} y={BODY.y1 + 0.18} z={BODY.z + 0.16} />
      </group>
      <Wheel x={-1.65} z={0.95} spin={spin} />
      <Wheel x={-1.65} z={-0.95} spin={spin} />
      <Wheel x={1.55} z={0.95} spin={spin} />
      <Wheel x={1.55} z={-0.95} spin={spin} />
    </group>
  );
}

/* ------------------------------------------------------------------ camera rig */
function Rig({ tiltRef, scrollRef }: { tiltRef: React.RefObject<{ x: number; y: number }>; scrollRef: React.RefObject<number> }) {
  const { camera, size, pointer } = useThree();
  const aspect = size.width / size.height;
  const wide = aspect >= 1;
  const first = useRef(true);
  const frame = useMemo(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (wide) return { pos: new THREE.Vector3(-3.6, 2.3, 14.5), target: new THREE.Vector3(-3.1, 2.0, 0) };
    // Tall: back off until the whole truck (≈ 6.6 units wide) fits, then aim above it so it sits low.
    const halfV = THREE.MathUtils.degToRad(cam.fov / 2);
    const halfH = Math.atan(Math.tan(halfV) * aspect);
    const dist = Math.max(15, 3.5 / Math.tan(halfH));
    const lift = Math.tan(halfV) * dist * 0.12;
    return { pos: new THREE.Vector3(-0.3, 2.2 + lift, dist), target: new THREE.Vector3(-0.3, 1.5 + lift, 0) };
  }, [camera, wide, aspect]);
  useFrame((_, dt) => {
    const tilt = tiltRef.current ?? { x: 0, y: 0 };
    const px = (tilt.x || pointer.x) * 0.6;
    const py = (tilt.y || pointer.y) * 0.3;
    const scroll = scrollRef.current ?? 0;
    const k = first.current ? 1e3 : 3;
    first.current = false;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, frame.pos.x + px, k, dt || 1);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, frame.pos.y + py - scroll * 0.6, k, dt || 1);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, frame.pos.z - scroll * 1.2, k, dt || 1);
    camera.lookAt(frame.target);
  });
  return null;
}

/* ------------------------------------------------------------------ scene */
export default function TruckScene({ onReady, scrollRef, tiltRef, frameloop = 'always', capture, parked = true, layer = 'full' }: SceneProps & {
  scrollRef: React.RefObject<number>;
  tiltRef: React.RefObject<{ x: number; y: number }>;
  /** true = start parked (the CSS poster already rolled the truck in). */
  parked?: boolean;
  /** Poster capture: 'bg' = scene without truck, 'truck' = truck only on transparent. */
  layer?: 'full' | 'bg' | 'truck';
}) {
  const showBg = layer !== 'truck';
  const showTruck = layer !== 'bg';
  const [ready, setReady] = useState(false);
  useEffect(() => {
    prepareAtlas().then(() => setReady(true));
  }, []);
  if (!ready) return null;
  return (
    <Canvas
      shadows
      dpr={capture ? 1 : [1, 1.75]}
      frameloop={frameloop}
      camera={{ fov: 32, near: 0.5, far: 200, position: [-2.2, 2.4, 10.5] }}
      gl={{ antialias: true, alpha: layer === 'truck', toneMapping: THREE.ACESFilmicToneMapping, preserveDrawingBuffer: !!capture, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.05;
        requestAnimationFrame(() => requestAnimationFrame(() => onReady?.(gl.domElement)));
      }}
    >
      {showBg && <Sky />}
      {showBg && <Trees />}
      <hemisphereLight args={['#4FB3BF', '#5b3a22', 0.9]} />
      <directionalLight
        position={[7, 5, 5]}
        color="#FFB55E"
        intensity={2.6}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={5}
        shadow-camera-bottom={-3}
        shadow-bias={-0.0004}
      />
      <Environment resolution={64} frames={1}>
        <EnvDome color="#ffcf8a" top="#8ccbc4" />
        <Lightformer form="rect" intensity={3} color="#FFB55E" position={[6, 3, 4]} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#4FB3BF" position={[-6, 6, -2]} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={0.6} color="#ffffff" position={[0, 8, 6]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
      </Environment>
      {showBg && <Ground />}
      {showBg && <LightPools />}
      {layer === 'truck' && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
          <planeGeometry args={[30, 30]} />
          <shadowMaterial opacity={0.45} />
        </mesh>
      )}
      {showTruck && (
        <group rotation={[0, -0.32, 0]}>
          <Truck scrollRef={scrollRef} parked={parked} />
        </group>
      )}
      {showBg && <Stool position={[1.9, 0, 3.4]} />}
      {showBg && <Stool position={[-0.4, 0, 3.9]} />}
      <Rig tiltRef={tiltRef} scrollRef={scrollRef} />
      {layer !== 'truck' && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.9} luminanceThreshold={1} luminanceSmoothing={0.2} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
