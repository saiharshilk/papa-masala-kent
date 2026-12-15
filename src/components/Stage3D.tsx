import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { canUse3D, useFirstInteraction, useInView, usePrefersReducedMotion } from '../lib/hooks';

type Props = {
  /** Poster image path relative to BASE_URL (e.g. "posters/hero-wide.webp"), or a node. */
  poster: ReactNode;
  /** Accessible description of the 3D content. */
  label: string;
  /** Render the lazy scene. Receives frameloop + onReady. */
  scene: (p: { frameloop: 'always' | 'never'; onReady: () => void }) => ReactNode;
  /** 'interaction' waits for first visitor input (hero); 'view' mounts when scrolled near. */
  gate?: 'interaction' | 'view';
  className?: string;
  /** Rendered instead of the 3D scene when WebGL / motion is unavailable. Defaults to the poster. */
  fallback?: ReactNode;
  children?: ReactNode;
};

/**
 * Poster first, 3D later. The poster is in the same box (no layout shift). The canvas mounts
 * only if WebGL is available, motion is allowed, the box is near the viewport and (for the
 * hero) the visitor has interacted. Offscreen canvases pause (frameloop "never").
 */
export function Stage3D({ poster, label, scene, gate = 'view', className, fallback, children }: Props) {
  const reduced = usePrefersReducedMotion();
  const interacted = useFirstInteraction();
  const [ref, inView] = useInView<HTMLDivElement>('300px');
  const [armed, setArmed] = useState(false);
  const [ready, setReady] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const allowed = !reduced && canUse3D();

  useEffect(() => {
    const on = () => setPageVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);

  useEffect(() => {
    if (!allowed || armed) return;
    if (inView && (gate === 'view' || interacted)) setArmed(true);
  }, [allowed, armed, inView, gate, interacted]);

  return (
    <div ref={ref} className={`stage3d ${className ?? ''}`}>
      <div
        aria-hidden={ready ? true : undefined}
        style={{ position: 'absolute', inset: 0, transition: 'opacity 500ms ease', opacity: ready ? 0 : 1, pointerEvents: ready ? 'none' : undefined }}
      >
        {!allowed && fallback ? fallback : poster}
      </div>
      {allowed && armed && (
        <div
          role="img"
          aria-label={label}
          style={{ position: 'absolute', inset: 0, opacity: ready ? 1 : 0, transition: 'opacity 600ms ease' }}
        >
          <Suspense fallback={null}>{scene({ frameloop: inView && pageVisible ? 'always' : 'never', onReady: () => setReady(true) })}</Suspense>
        </div>
      )}
      {children}
    </div>
  );
}

export function Poster({ src, alt, sizes, wideSrc, priority, className }: { src: string; alt: string; sizes?: string; wideSrc?: string; priority?: boolean; className?: string }) {
  const base = import.meta.env.BASE_URL;
  const img = (
    <img
      src={base + src}
      alt={alt}
      sizes={sizes}
      decoding={priority ? 'sync' : 'async'}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      className={className}
      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
    />
  );
  if (!wideSrc) return img;
  return (
    <picture>
      <source media="(min-aspect-ratio: 1/1)" srcSet={base + wideSrc} type="image/webp" />
      {img}
    </picture>
  );
}
