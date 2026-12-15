import { useEffect, useRef, useState } from 'react';

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

let webglCache: boolean | null = null;
/** True when WebGL is available and the device is not obviously low-power / data-saving. */
export function canUse3D(): boolean {
  if (webglCache !== null) return webglCache;
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.has('no3d')) return (webglCache = false);
  // @ts-expect-error: non-standard
  const saveData = navigator.connection?.saveData === true;
  const lowCores = (navigator.hardwareConcurrency ?? 4) <= 2;
  let gl = false;
  try {
    const c = document.createElement('canvas');
    gl = !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    gl = false;
  }
  webglCache = gl && !saveData && !lowCores;
  return webglCache;
}

/** Visibility of an element in the viewport (with margin), live. */
export function useInView<T extends Element>(rootMargin = '200px') {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);
  return [ref, inView] as const;
}

/**
 * Resolves true after the visitor first interacts (pointer move, touch, scroll, key).
 * The heavy 3D bundle waits for this so first paint and interactivity stay fast; the
 * pre-rendered poster of the same scene is shown until then.
 */
let interacted = false;
const listeners = new Set<() => void>();
if (typeof window !== 'undefined') {
  const fire = () => {
    if (interacted) return;
    interacted = true;
    listeners.forEach((l) => l());
    listeners.clear();
    ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'].forEach((ev) =>
      window.removeEventListener(ev, fire),
    );
  };
  ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'].forEach((ev) =>
    window.addEventListener(ev, fire, { passive: true, once: false }),
  );
  if (new URLSearchParams(window.location.search).has('capture')) interacted = true;
}
export function useFirstInteraction() {
  const [done, setDone] = useState(interacted);
  useEffect(() => {
    if (interacted) return setDone(true);
    const l = () => setDone(true);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  return done;
}

export function useSessionFlag(key: string): [boolean, (v: boolean) => void] {
  const [v, setV] = useState(() => {
    try {
      return sessionStorage.getItem(key) === '1';
    } catch {
      return false;
    }
  });
  return [
    v,
    (nv: boolean) => {
      setV(nv);
      try {
        sessionStorage.setItem(key, nv ? '1' : '0');
      } catch {
        /* ignore */
      }
    },
  ];
}
