import { lazy, useEffect, useRef, useState } from 'react';
import { useScroll, useMotionValueEvent } from 'motion/react';
import { t } from '../content/i18n';
import { Stage3D, Poster } from './Stage3D';
import { Reveal, SectionHead } from './common';
import { usePrefersReducedMotion } from '../lib/hooks';

const BurgerScene = lazy(() => import('../three/BurgerScene'));

const LAYERS_TOP_DOWN = t.burgerLab.layers; // Toasted bun, Sauces, Noodles, Tikki, Toasted bun

/** 2D SVG Burger Lab for devices without WebGL. Same slider, same layers. */
function Burger2D({ progress }: { progress: number }) {
  const spread = (1 - progress) * 34;
  const ink = '#1C1530';
  // bottom → top
  const layers = [
    { y: 220, el: <path d="M40 0 H260 C260 26, 40 26, 40 0 Z" fill="#D98A3A" stroke={ink} strokeWidth="4" /> },
    { y: 200, el: <rect x="44" y="-14" width="212" height="28" rx="14" fill="#9C5422" stroke={ink} strokeWidth="4" /> },
    { y: 180, el: <path d="M44 0 C 70 -12, 86 12, 112 0 S 160 12, 186 0 S 236 10, 256 0" fill="none" stroke="#F2D27A" strokeWidth="9" strokeLinecap="round" /> },
    { y: 166, el: <path d="M46 0 C 80 10, 120 -6, 150 4 S 230 -4, 254 2" fill="none" stroke="#D7261E" strokeWidth="9" strokeLinecap="round" /> },
    { y: 156, el: <path d="M40 0 C40 -70, 260 -70, 260 0 Z" fill="#D98A3A" stroke={ink} strokeWidth="4" /> },
  ];
  const labels = [...LAYERS_TOP_DOWN].reverse();
  return (
    <svg viewBox="0 0 480 300" role="img" aria-label={`${t.burgerLab.srSummary} ${LAYERS_TOP_DOWN.join(', ')}`} style={{ width: '100%', height: '100%' }}>
      {layers.map((l, i) => {
        const y = l.y - spread * i + (1 - progress) * 60;
        return (
          <g key={i} transform={`translate(0 ${y})`} style={{ transition: 'transform 120ms linear' }}>
            {l.el}
            {progress < 0.85 && (
              <g>
                <line x1="270" y1="0" x2="300" y2="0" stroke={ink} strokeWidth="2" strokeDasharray="4 3" />
                <text x="306" y="6" fontFamily="Kalam, cursive" fontWeight="700" fontSize="17" fill={ink}>
                  {labels[i]}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function BurgerLab() {
  const reduced = usePrefersReducedMotion();
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const yawRef = useRef(0.5);
  const sectionRef = useRef<HTMLElement>(null);
  const userTouched = useRef(false);
  const drag = useRef<{ x: number; y: number; p: number; yaw: number } | null>(null);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  // Scroll compresses the burger as the section moves up the screen (until the visitor takes over).
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (userTouched.current || reduced) return;
    const p = Math.min(1, Math.max(0, (v - 0.3) / 0.35));
    setProgress(Math.round(p * 100) / 100);
  });

  const set = (p: number) => {
    userTouched.current = true;
    setProgress(Math.min(1, Math.max(0, p)));
  };

  const pct = Math.round(progress * 100);
  const valueText = pct <= 2 ? t.burgerLab.exploded : pct >= 98 ? t.burgerLab.stacked : `${pct}% stacked`;

  return (
    <section ref={sectionRef} id="burger-lab" className="section" aria-labelledby="burger-lab-title">
      <div className="wrap">
        <Reveal>
          <div className="panel panel--teal">
            <div className="panel-inner burger-lab">
              <div className="burger-copy">
                <SectionHead plate={t.burgerLab.plate} title={t.burgerLab.title} id="burger-lab-title" plateTone="plate--chili">
                  <p className="lede" style={{ margin: 0 }}>
                    {reduced ? t.burgerLab.introStill : t.burgerLab.intro}
                  </p>
                </SectionHead>
                <h3 className="painted painted--blue" style={{ fontSize: '1.7rem', margin: '0 0 0.4rem' }}>
                  Noodle Tikki Burger
                </h3>
                <p className="sr-only">{t.burgerLab.srSummary}</p>
                <ol className="layer-list">
                  {LAYERS_TOP_DOWN.map((l, i) => (
                    <li key={i}>{l}</li>
                  ))}
                </ol>
                {!reduced && (
                  <div style={{ marginTop: '1rem' }}>
                    <label htmlFor="burger-range" style={{ fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
                      <span>{t.burgerLab.sliderLabel}</span>
                      <span aria-hidden="true" className="hand">
                        {valueText}
                      </span>
                    </label>
                    <input
                      id="burger-range"
                      className="range"
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={pct}
                      aria-valuetext={valueText}
                      onChange={(e) => set(Number(e.target.value) / 100)}
                    />
                    <div aria-hidden="true" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--ink-soft)' }}>
                      <span>{t.burgerLab.exploded}</span>
                      <span>{t.burgerLab.stacked}</span>
                    </div>
                  </div>
                )}
                <p className="allergen">
                  <strong>Note:</strong> {t.burgerLab.allergen}
                </p>
              </div>

              {reduced ? (
                <div className="burger-stills">
                  {[
                    { src: 'posters/burger-exploded.webp', label: t.burgerLab.stillExploded },
                    { src: 'posters/burger-stacked.webp', label: t.burgerLab.stillStacked },
                  ].map((s) => (
                    <figure key={s.src} style={{ margin: 0 }}>
                      <div style={{ aspectRatio: '1', borderRadius: 14, border: '3px solid var(--ink)', overflow: 'hidden', background: 'var(--chai-cream-2)' }}>
                        <Poster src={s.src} alt={`${s.label}: ${LAYERS_TOP_DOWN.join(', ')} (top to bottom).`} />
                      </div>
                      <figcaption className="hand" style={{ textAlign: 'center', fontWeight: 700 }}>
                        {s.label}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : (
                <div
                  className="burger-stage"
                  onPointerDown={(e) => {
                    drag.current = { x: e.clientX, y: e.clientY, p: progressRef.current, yaw: yawRef.current };
                    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                  }}
                  onPointerMove={(e) => {
                    if (!drag.current) return;
                    const dy = e.clientY - drag.current.y;
                    const dx = e.clientX - drag.current.x;
                    set(drag.current.p + dy / 220);
                    yawRef.current = drag.current.yaw + dx / 120;
                  }}
                  onPointerUp={() => (drag.current = null)}
                  onPointerCancel={() => (drag.current = null)}
                >
                  <span className="plate plate--magenta" aria-hidden="true" style={{ position: 'absolute', top: 10, left: 10, zIndex: 2, fontSize: '0.65rem' }}>
                    DRAG ME
                  </span>
                  <Stage3D
                    className="burger-canvas"
                    label={t.burgerLab.canvasLabel}
                    poster={<Poster src="posters/burger-exploded.webp" alt="" />}
                    fallback={<Burger2D progress={progress} />}
                    scene={({ frameloop, onReady }) => <BurgerScene progressRef={progressRef} yawRef={yawRef} frameloop={frameloop} onReady={onReady} />}
                  />
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
