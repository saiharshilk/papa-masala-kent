import { lazy, useEffect, useRef, useState } from 'react';
import { business } from '../content/business';
import { t } from '../content/i18n';
import { Stage3D } from './Stage3D';
import { CallButton, DirectionsButton, OrderButton, RatingRosette, StatusPill } from './common';
import { canUse3D, usePrefersReducedMotion } from '../lib/hooks';

const TruckScene = lazy(() => import('../three/TruckScene'));

const base = import.meta.env.BASE_URL;

/** Two-layer poster: golden-hour background + transparent truck layer that rolls in (CSS). */
function HeroPoster() {
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <picture>
        <source media="(min-width: 900px)" srcSet={`${base}posters/hero-wide.webp`} />
        <img src={`${base}posters/hero-tall.webp`} alt="" fetchPriority="high" decoding="async" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      </picture>
      <picture>
        <source media="(min-width: 900px)" srcSet={`${base}posters/hero-wide-truck.webp`} />
        <img
          src={`${base}posters/hero-tall-truck.webp`}
          alt={t.hero.posterAlt}
          className="truck-roll"
          decoding="async"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </picture>
    </div>
  );
}

export function Hero() {
  const scrollRef = useRef(0);
  const tiltRef = useRef({ x: 0, y: 0 });
  const heroRef = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const [tiltState, setTiltState] = useState<'none' | 'ask' | 'on'>('none');

  useEffect(() => {
    const onScroll = () => {
      const h = heroRef.current?.offsetHeight ?? 1;
      scrollRef.current = Math.min(1, Math.max(0, window.scrollY / h));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Device tilt on touch devices. iOS needs an explicit permission prompt from a tap.
  useEffect(() => {
    if (reduced || !canUse3D() || !window.matchMedia('(pointer: coarse)').matches || !('DeviceOrientationEvent' in window)) return;
    const DOE = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof DOE.requestPermission === 'function') setTiltState('ask');
    else listenTilt();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  function listenTilt() {
    const on = (e: DeviceOrientationEvent) => {
      tiltRef.current = {
        x: Math.max(-1, Math.min(1, (e.gamma ?? 0) / 30)),
        y: Math.max(-1, Math.min(1, ((e.beta ?? 45) - 45) / 30)),
      };
    };
    window.addEventListener('deviceorientation', on, { passive: true });
    setTiltState('on');
  }

  return (
    <section ref={heroRef} id="top" className="hero" aria-labelledby="hero-title">
      <Stage3D
        className="hero-media"
        gate="interaction"
        label={t.hero.canvasLabel}
        poster={<HeroPoster />}
        scene={({ frameloop, onReady }) => <TruckScene frameloop={frameloop} onReady={onReady} scrollRef={scrollRef} tiltRef={tiltRef} />}
      />
      <div className="hero-scrim" aria-hidden="true" />
      <div className="wrap hero-content">
        <span className="plate plate--teal" aria-hidden="true">
          INDIAN STREET FOOD · KENT, WA
        </span>
        <h1 id="hero-title" className="painted hero-title paint-on">
          PAPA <br />
          MASALA
        </h1>
        <p className="hero-signboard">
          <span className="hero-line">{business.tagline}</span>
          <span className="hero-sub">{t.hero.services(business.serviceOptions, business.priceRange)}</span>
        </p>
        <div className="hero-ctas">
          <DirectionsButton tone="teal" />
          <CallButton tone="chili" />
          <OrderButton tone="cream" />
        </div>
        <div className="hero-meta">
          <RatingRosette size={118} />
          <StatusPill tone="dark" />
          {tiltState === 'ask' && (
            <button
              type="button"
              className="btn btn--cream"
              style={{ minHeight: 44, fontSize: '0.8rem' }}
              onClick={async () => {
                const DOE = window.DeviceOrientationEvent as unknown as { requestPermission: () => Promise<string> };
                try {
                  if ((await DOE.requestPermission()) === 'granted') listenTilt();
                  else setTiltState('none');
                } catch {
                  setTiltState('none');
                }
              }}
            >
              {t.hero.tilt}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
