import { useEffect, useState } from 'react';
import { business } from '../content/business';
import { t } from '../content/i18n';
import { Reveal, SectionHead, RatingBadge, CallButton, DirectionsButton, StatusPill, PhotoSoon } from './common';
import { Parrot, Lotus, Flower, Icon, SteelPlate, PaperCone, Kulhad, Paisley } from './Deco';
import { getOpenStatus, WEEK_ORDER, DAY_LABELS, formatTime, zonedNow } from '../lib/hours';
import { usePrefersReducedMotion } from '../lib/hooks';

/* ------------------------------------------------------------------ MENU BOARD */
export function MenuBoard() {
  const cats = business.menu.filter((c) => c.items.length > 0);
  return (
    <section id="menu" className="section" aria-labelledby="menu-title">
      <div className="wrap">
        <Reveal>
          <SectionHead plate={t.menu.plate} title={t.menu.title} id="menu-title" plateTone="plate--teal" />
        </Reveal>
        <Reveal>
          {/* the side of the truck */}
          <div className="truck-side">
            <div className="scallops" aria-hidden="true" />
            <div className="board">
              <p className="board-head">
                <span className="painted painted--mango" style={{ fontSize: 'clamp(2rem, 5vw, 3.4rem)', display: 'block' }}>
                  {t.menu.board}
                </span>
                <a href={business.phone.tel} className="board-call">
                  — {t.menu.callLine(business.phone.display)}
                </a>
              </p>
              {cats.length > 0 && (
                <div className="board-cats">
                  {cats.map((c) => (
                    <div key={c.id}>
                      <h3 className="board-cat">{c.title}</h3>
                      <ul role="list" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                        {c.items.map((it) => (
                          <li key={it.name} className="board-item">
                            <span>{it.name}</span>
                            <span className="board-dots" aria-hidden="true" />
                            {it.price ? <span>{it.price}</span> : <span className="hand board-ask">{t.menu.priceAtTruck}</span>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
              {!business.menuIsComplete && <p className="hand board-note">{t.menu.partial}</p>}
              <div aria-hidden="true" className="board-icons">
                <SteelPlate size={54} />
                <PaperCone size={36} />
                <Kulhad size={36} />
              </div>
            </div>
            <div className="scallops scallops--up" aria-hidden="true" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ ABOUT */
export function About() {
  const r = business.rating;
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="wrap">
        <Reveal>
          <div className="panel panel--magenta">
            <div className="panel-inner about">
              <div>
                <SectionHead plate={t.about.plate} title={t.about.title} id="about-title" plateTone="plate--magenta" />
                {t.about.body.map((p) => (
                  <p key={p} style={{ fontSize: '1.2rem', maxWidth: '52ch' }}>
                    {p}
                  </p>
                ))}
                <p style={{ fontWeight: 700, fontSize: '1.15rem' }}>{t.about.ratingLine(r.value, r.count)}</p>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: '1.2rem' }}>
                  <CallButton tone="chili" />
                </div>
              </div>
              <div className="about-art" aria-hidden={business.photos.length === 0 ? undefined : true}>
                <Parrot size={130} className="about-parrot" />
                {business.photos.length > 0 ? (
                  <img src={import.meta.env.BASE_URL + business.photos[0].src} alt={business.photos[0].alt} style={{ width: '100%', borderRadius: 12, border: '3px solid var(--ink)' }} loading="lazy" />
                ) : (
                  <div className="photo-frame">
                    <PhotoSoon label={`${t.favorites.photoSoon} — the truck`} tone="#C3177E" />
                  </div>
                )}
                <Lotus size={70} className="about-lotus" />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ REVIEWS */
const FLAP_TONES = ['var(--magenta)', 'var(--peacock)', 'var(--truck-blue)'];

export function Reviews() {
  const reduced = usePrefersReducedMotion();
  const all = business.reviews;
  // Pairing rule: reviews sharing a pairGroup never appear together. They rotate in one slot.
  const groups: string[][] = [];
  const seen = new Map<string, number>();
  all.forEach((r) => {
    if (r.pairGroup) {
      if (!seen.has(r.pairGroup)) {
        seen.set(r.pairGroup, groups.length);
        groups.push([]);
      }
      groups[seen.get(r.pairGroup)!].push(r.id);
    } else groups.push([r.id]);
  });
  const [tick, setTick] = useState(0);
  const [playing, setPlaying] = useState(!reduced);
  const rotates = groups.some((g) => g.length > 1);
  useEffect(() => {
    if (!playing || reduced || !rotates) return;
    const id = window.setInterval(() => setTick((n) => n + 1), 8000);
    return () => window.clearInterval(id);
  }, [playing, reduced, rotates]);
  const visible = groups.map((g) => all.find((r) => r.id === g[tick % g.length])!);
  const r = business.rating;

  return (
    <section id="reviews" className="section" aria-labelledby="reviews-title">
      <div className="wrap">
        <Reveal>
          <SectionHead plate={t.reviews.plate} title={t.reviews.title} id="reviews-title">
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <RatingBadge tone="dark" />
              {rotates && (
                <button type="button" className="mini-btn" onClick={() => setPlaying((p) => !p)} aria-pressed={!playing}>
                  {playing ? 'Pause' : 'Play'}
                  <span className="sr-only"> — {playing ? t.reviews.pause : t.reviews.play}</span>
                </button>
              )}
            </div>
          </SectionHead>
        </Reveal>
        <ul className="flaps" role="list">
          {visible.map((rev, i) => (
            <li key={groups[i].join('|')}>
              <Reveal delay={i * 0.05} className="h-full">
                <figure className="mudflap h-full" style={{ background: FLAP_TONES[i % FLAP_TONES.length], margin: 0 }}>
                  <div aria-hidden="true" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                    <Flower size={26} petal="#FFC93C" />
                    <span className="plate" style={{ fontSize: '0.6rem' }}>
                      GOOGLE REVIEW
                    </span>
                    <Flower size={26} petal="#FFC93C" />
                  </div>
                  <blockquote key={rev.id} className="hand flap-quote" style={{ margin: 0 }}>
                    <p style={{ margin: 0 }}>
                      “{rev.leadingEllipsis ? '…' : ''}
                      {rev.text}”
                    </p>
                  </blockquote>
                  <figcaption style={{ marginTop: 14, fontWeight: 700 }}>
                    — {rev.author}, <span style={{ fontWeight: 500 }}>{t.reviews.source(rev.date)}</span>
                  </figcaption>
                  <span className="reflector" aria-hidden="true" />
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
        <p style={{ marginTop: '1.6rem' }}>
          <a className="btn btn--cream" href={business.mapsUrl} target="_blank" rel="noopener">
            {t.actions.readAllReviews(r.count)}
            <span style={{ width: 18, height: 18, display: 'inline-flex' }}>{Icon.external}</span>
            <span className="sr-only"> (opens Google Maps)</span>
          </a>
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ VISIT */
export function Visit() {
  const b = business;
  const [copied, setCopied] = useState(false);
  const status = getOpenStatus(b.hours, b.timezone);
  const today = zonedNow(b.timezone).day;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(b.address.full);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked; address is still selectable */
    }
  };
  return (
    <section id="visit" className="section" aria-labelledby="visit-title">
      <div className="wrap">
        <Reveal>
          <SectionHead plate={t.visit.plate} title={t.visit.title} id="visit-title" plateTone="plate--teal" />
        </Reveal>
        <div className="visit-grid">
          <Reveal>
            <div className="panel panel--blue" style={{ height: '100%' }}>
              <div className="panel-inner" style={{ padding: 0, height: '100%', minHeight: 360 }}>
                <iframe
                  title={t.visit.mapTitle}
                  src={b.mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  style={{ border: 0, width: '100%', height: '100%', minHeight: 360, display: 'block' }}
                />
              </div>
            </div>
          </Reveal>
          <Reveal>
            <div className="panel panel--leaf">
              <div className="panel-inner visit-info">
                {b.notice && (
                  <div className="visit-row">
                    <StatusPill />
                  </div>
                )}
                <div className="visit-row">
                  <h3>{t.visit.address}</h3>
                  <p style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600 }}>
                    <a href={b.directionsUrl} target="_blank" rel="noopener">
                      {b.address.full}
                    </a>
                  </p>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
                    <button type="button" className="mini-btn" onClick={copy}>
                      <span style={{ width: 16, height: 16, display: 'inline-flex' }}>{Icon.copy}</span>
                      {copied ? t.actions.copied : t.actions.copy}
                    </button>
                    <span role="status" className="sr-only">
                      {copied ? t.actions.copied : ''}
                    </span>
                  </div>
                  <p style={{ margin: '0.6rem 0 0', color: 'var(--ink-soft)' }}>
                    {t.visit.plusCode}: <span style={{ fontWeight: 600, color: 'var(--ink)' }}>{b.plusCode}</span>
                  </p>
                  {b.truckMoves === true && <p className="hand" style={{ margin: '0.4rem 0 0' }}>{t.visit.movesNote}</p>}
                </div>

                <div className="visit-row">
                  <h3>{t.visit.hours}</h3>
                  {b.hours ? (
                    <>
                      {!b.notice && status && <StatusPill />}
                      <table className="hours-table">
                        <caption className="sr-only">Weekly hours (Pacific Time)</caption>
                        <tbody>
                          {WEEK_ORDER.map((d) => {
                            const h = b.hours![d];
                            const isToday = d === today;
                            return (
                              <tr key={d} className={isToday ? 'is-today' : undefined}>
                                <th scope="row">
                                  {DAY_LABELS[d]}
                                  {isToday && <span className="today-tag"> ({t.visit.today})</span>}
                                </th>
                                <td>{h ? `${formatTime(h.open)} – ${formatTime(h.close)}` : t.visit.closed}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </>
                  ) : (
                    <>
                      <p style={{ margin: 0, fontWeight: 700, fontSize: '1.15rem' }}>
                        <a href={b.phone.tel}>{t.visit.callForHours}</a>
                      </p>
                      <p style={{ margin: '0.3rem 0 0', color: 'var(--ink-soft)' }}>
                        From Google so far: {b.hoursKnownFacts.join(' · ')}.
                      </p>
                    </>
                  )}
                </div>

                <div className="visit-row">
                  <h3>{t.visit.services}</h3>
                  <ul role="list" className="chips">
                    {b.serviceOptions.map((s) => (
                      <li key={s} className="chip">
                        <span aria-hidden="true">✓</span> {s}
                      </li>
                    ))}
                    <li className="chip chip--price">{b.priceRange} per person</li>
                  </ul>
                  {!b.dineInDetail ? (
                    <p style={{ margin: '0.5rem 0 0', color: 'var(--ink-soft)' }}>
                      Dine-in at a food truck? {t.visit.dineInDetailMissing}.
                    </p>
                  ) : (
                    <p style={{ margin: '0.5rem 0 0' }}>{b.dineInDetail}</p>
                  )}
                </div>

                <div className="visit-row">
                  <h3>{t.visit.phone}</h3>
                  <p style={{ margin: 0, fontSize: '1.3rem', fontWeight: 700 }}>
                    <a href={b.phone.tel}>{b.phone.display}</a>
                  </p>
                </div>

                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <DirectionsButton tone="teal" />
                  <CallButton tone="chili" label={t.actions.call} />
                </div>
                <Paisley size={40} className="visit-paisley" />
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
