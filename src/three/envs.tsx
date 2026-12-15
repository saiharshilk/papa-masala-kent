import * as THREE from 'three';
import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';

/** A soft, warm surround for the Environment so chrome/steel reflect light instead of black. */
export function EnvDome({ color = '#e8d9c4', top = '#ffffff' }: { color?: string; top?: string }) {
  return (
    <mesh scale={50}>
      <sphereGeometry args={[1, 16, 8]} />
      <shaderMaterial
        side={THREE.BackSide}
        uniforms={{ uA: { value: new THREE.Color(color) }, uB: { value: new THREE.Color(top) } }}
        vertexShader="varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }"
        fragmentShader="uniform vec3 uA; uniform vec3 uB; varying vec3 vP; void main(){ gl_FragColor = vec4(mix(uA*0.55, uB, smoothstep(-0.4, 0.8, vP.y)), 1.0); }"
      />
    </mesh>
  );
}

/** Keeps the default camera aimed at a target (r3f resets lookAt to the origin after mount). */
export function LookAt({ target }: { target: [number, number, number] }) {
  const v = useMemo(() => new THREE.Vector3(...target), [target]);
  useFrame(({ camera }) => camera.lookAt(v), -1);
  return null;
}
