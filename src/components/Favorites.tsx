import { lazy, useState } from 'react';
import { business, type Favorite } from '../content/business';
import { t } from '../content/i18n';
import { Stage3D, Poster } from './Stage3D';
import { Reveal, SectionHead } from './common';
import { Icon, Paisley, Feather } from './Deco';

const PedestalScene = lazy(() => import('../three/PedestalScene'));

const CARD_TONES: [string, string][] = [
  ['var(--chili)', 'var(--mango)'],
  ['var(--peacock)', 'var(--mango)'],
  ['var(--magenta)', 'var(--marigold)'],
  ['var(--truck-blue)', 'var(--mango)'],
  ['var(--leaf)', 'var(--marigold)'],
  ['var(--marigold)', 'var(--chili)'],
];

/** Small original line illustrations, one per dish (generic shapes, not recipes). */
function DishIllo({ id }: { id: Favorite['id'] }) {
  const ink = '#1C1530';
  const common = { 'aria-hidden': true, focusable: false, viewBox: '0 0 96 72', width: 96, height: 72 } as const;
  switch (id) {
    case 'noodle-tikki-burger':
      return (
        <svg {...common}>
          <path d="M14 34 C14 12, 82 12, 82 34 Z" fill="#D98A3A" stroke={ink} strokeWidth="3" />
          <path d="M14 38 C 24 34, 30 44, 40 38 S 56 44, 66 38 S 78 42, 82 38" fill="none" stroke="#F2D27A" strokeWidth="5" strokeLinecap="round" />
          <rect x="16" y="42" width="64" height="10" rx="5" fill="#9C5422" stroke={ink} strokeWidth="3" />
          <path d="M14 56 H82 C82 64, 14 64, 14 56 Z" fill="#D98A3A" stroke={ink} strokeWidth="3" />
        </svg>
      );
    case 'tikka-burger':
      return (
        <svg {...common}>
          <path d="M14 36 C14 12, 82 12, 82 36 Z" fill="#D98A3A" stroke={ink} strokeWidth="3" />
          <rect x="14" y="38" width="68" height="13" rx="6" fill="#B8431F" stroke={ink} strokeWidth="3" />
          <path d="M14 55 H82 C82 64, 14 64, 14 55 Z" fill="#D98A3A" stroke={ink} strokeWidth="3" />
        </svg>
      );
    case 'masala-fries':
      return (
        <svg {...common}>
          {[34, 41, 48, 55, 62].map((x, i) => (
            <rect key={x} x={x - 3} y={8 + (i % 2) * 5} width="6" height="30" rx="2" fill="#F4B63C" stroke={ink} strokeWidth="2.5" transform={`rotate(${(i - 2) * 8} ${x} 38)`} />
          ))}
          <path d="M26 30 H70 L48 68 Z" fill="#FFF4E0" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M31 38 H65 M36 46 H60" stroke="#D7261E" strokeWidth="4" />
          <circle cx="30" cy="16" r="2" fill="#D7261E" />
          <circle cx="68" cy="12" r="2" fill="#D7261E" />
        </svg>
      );
    case 'fish-pakoda':
      return (
        <svg {...common}>
          <ellipse cx="48" cy="50" rx="42" ry="14" fill="#C9CDD6" stroke={ink} strokeWidth="3" />
          {[
            [30, 40],
            [48, 36],
            [64, 42],
            [42, 48],
          ].map(([x, y], i) => (
            <path key={i} d={`M${x - 10} ${y} C ${x - 8} ${y - 9}, ${x + 8} ${y - 9}, ${x + 11} ${y - 1} C ${x + 6} ${y + 6}, ${x - 6} ${y + 6}, ${x - 10} ${y} Z`} fill="#B8701F" stroke={ink} strokeWidth="2.5" />
          ))}
          <rect x="72" y="32" width="14" height="10" rx="3" fill="#FFF4E0" stroke={ink} strokeWidth="2.5" />
          <ellipse cx="79" cy="32" rx="7" ry="2.5" fill="#3BA55C" stroke={ink} strokeWidth="2" />
        </svg>
      );
    case 'kathi-roll':
      return (
        <svg {...common}>
          <g transform="rotate(-24 48 40)">
            <rect x="20" y="28" width="58" height="22" rx="11" fill="#EBC17A" stroke={ink} strokeWidth="3" />
            <ellipse cx="76" cy="39" rx="5" ry="10" fill="#B8431F" stroke={ink} strokeWidth="2.5" />
            <path d="M20 26 H46 V52 H20 Z" fill="#FFF4E0" stroke={ink} strokeWidth="3" />
            <path d="M24 26 V52 M32 26 V52 M40 26 V52" stroke="#D7261E" strokeWidth="3" />
          </g>
        </svg>
      );
    case 'mango-shake':
      return (
        <svg {...common}>
          <path d="M58 4 L52 22" stroke="#D7261E" strokeWidth="4" strokeLinecap="round" />
          <path d="M32 16 H64 L60 68 H36 Z" fill="#FFF" fillOpacity="0.5" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M34 26 H62 L59 66 H37 Z" fill="#FFB21B" />
          <circle cx="40" cy="36" r="1.8" fill="#fff" />
          <circle cx="56" cy="48" r="1.8" fill="#fff" />
          <circle cx="44" cy="56" r="1.5" fill="#fff" />
        </svg>
      );
  }
}

export function Favorites() {
  const favs = business.favorites;
  const [active, setActive] = useState<Favorite['id']>(favs[0].id);
  const activeFav = favs.find((f) => f.id === active)!;
  return (
    <section id="favorites" className="section" aria-labelledby="favorites-title">
      <div className="wrap">
        <Reveal>
          <SectionHead plate={t.favorites.plate} title={t.favorites.title} id="favorites-title">
            <p className="lede">{t.favorites.intro}</p>
          </SectionHead>
        </Reveal>
        <div className="favorites-grid">
          <div className="pedestal-col">
            <div className="pedestal-frame mirror-host">
              <span className="mirror" style={{ top: 14, right: 14 }} aria-hidden="true" />
              <Stage3D
                className="pedestal-stage"
                label={t.favorites.pedestalLabel(activeFav.name)}
                poster={<Poster src={`posters/dish-${active}.webp`} alt={t.favorites.pedestalLabel(activeFav.name)} />}
                scene={({ frameloop, onReady }) => <PedestalScene id={active} frameloop={frameloop} onReady={onReady} />}
              />
              <p className="pedestal-caption" aria-live="polite">
                <span className="plate" style={{ fontSize: '0.7rem' }}>
                  ON THE PLATE
                </span>
                <span className="painted painted--onlight" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)' }}>
                  {activeFav.name}
                </span>
              </p>
            </div>
            <p className="hand" style={{ fontSize: '1.2rem', margin: '0.8rem 0 0', textAlign: 'center' }}>
              {t.favorites.spicy}
            </p>
          </div>
          <ul className="cards" role="list">
            {favs.map((f, i) => {
              const [c1, c2] = CARD_TONES[i % CARD_TONES.length];
              const isActive = f.id === active;
              return (
                <li key={f.id}>
                  <Reveal delay={i * 0.04} className="h-full">
                    <article className="card h-full" style={{ ['--c1' as string]: c1, ['--c2' as string]: c2 }} onMouseEnter={() => setActive(f.id)}>
                      <span className="mirror" style={{ top: -9, right: -9 }} aria-hidden="true" />
                      <div className="card-inner">
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                          <span className="plate" aria-hidden="true" style={{ fontSize: '0.62rem', whiteSpace: 'normal' }}>
                            {f.plate}
                          </span>
                          <DishIllo id={f.id} />
                        </div>
                        <h3 className="painted painted--blue" style={{ fontSize: 'clamp(1.7rem, 3vw, 2.2rem)', margin: 0 }}>
                          {f.name}
                        </h3>
                        {f.flag && (
                          <p className="flag">
                            <span style={{ width: 18, height: 18, display: 'inline-flex' }}>{Icon.star}</span>
                            {f.flag}
                          </p>
                        )}
                        <p style={{ margin: 0 }}>{f.descriptor}</p>
                        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                          <span className="hand" style={{ color: 'var(--ink-soft)' }}>
                            {t.favorites.noPrices}
                          </span>
                          <button type="button" className="mini-btn" aria-pressed={isActive} onClick={() => setActive(f.id)}>
                            {isActive ? 'On the plate' : 'Put it on the plate'}
                            <span className="sr-only"> ({f.name})</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
        <div aria-hidden="true" style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 28 }}>
          <Paisley size={34} />
          <Feather size={26} />
          <Paisley size={34} color="#C3177E" />
        </div>
      </div>
    </section>
  );
}
