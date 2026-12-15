import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { business } from '../content/business';
import { t } from '../content/i18n';
import { Icon, Flower } from './Deco';
import { getOpenStatus, formatTime, DAY_LABELS } from '../lib/hours';

/** Sections rise 24px and fade in, once. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHead({ plate, title, id, plateTone = '', children }: { plate: string; title: string; id: string; plateTone?: string; children?: ReactNode }) {
  return (
    <div className="section-head">
      <span className={`plate ${plateTone}`} aria-hidden="true">
        {plate}
      </span>
      <h2 id={id} className="painted section-title">
        {title}
      </h2>
      {children}
    </div>
  );
}

/** Painted rating rosette: "4.9 ★ (190)". Links to Google. */
export function RatingRosette({ size = 132 }: { size?: number }) {
  const r = business.rating;
  const petals = Array.from({ length: 16 }, (_, i) => i * 22.5);
  return (
    <a className="rosette mirror-host" href={business.mapsUrl} target="_blank" rel="noopener" aria-label={t.rating.aria(r.value, r.count, r.asOf)} style={{ width: size, height: size }}>
      <svg viewBox="-60 -60 120 120" aria-hidden="true">
        {petals.map((a, i) => (
          <path key={a} d="M0 -58 L9 -40 L-9 -40 Z" transform={`rotate(${a})`} fill={i % 2 ? '#D7261E' : '#FFA41B'} stroke="#1C1530" strokeWidth="2" />
        ))}
        <circle r="42" fill="#FFC93C" stroke="#1C1530" strokeWidth="3" />
        <circle r="35" fill="#FFF4E0" stroke="#1C1530" strokeWidth="2" strokeDasharray="4 3" />
      </svg>
      <span className="rosette-text">
        <span style={{ fontFamily: 'var(--font-display)', fontSize: size * 0.2, display: 'block' }}>
          {r.value} <span aria-hidden="true">★</span>
        </span>
        <span style={{ fontFamily: 'var(--font-plate)', fontSize: size * 0.085, display: 'block', marginTop: 2 }}>({r.count})</span>
        <span style={{ fontSize: size * 0.075, display: 'block', fontWeight: 700 }}>Google</span>
      </span>
    </a>
  );
}

/** Full rating badge text, exactly: "4.9 ★ · 190 Google reviews · as of Dec 2026". */
export function RatingBadge({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const r = business.rating;
  return (
    <a
      href={business.mapsUrl}
      target="_blank"
      rel="noopener"
      className="plate"
      style={{
        fontSize: '0.8rem',
        textDecoration: 'none',
        minHeight: 44,
        whiteSpace: 'normal',
        lineHeight: 1.3,
        maxWidth: '100%',
        ...(tone === 'dark' ? { background: 'var(--ink)', color: 'var(--chai-cream)', boxShadow: '3px 3px 0 var(--marigold)' } : {}),
      }}
    >
      {t.rating.badge(r.value, r.count, r.asOf)}
      <span className="sr-only"> (opens Google Maps)</span>
    </a>
  );
}

export function CallButton({ tone = 'chili', label }: { tone?: 'chili' | 'teal' | 'cream'; label?: string }) {
  return (
    <a className={`btn ${tone === 'teal' ? 'btn--teal' : tone === 'cream' ? 'btn--cream' : ''}`} href={business.phone.tel}>
      {Icon.phone}
      <span>{label ?? `${t.actions.call} ${business.phone.display}`}</span>
    </a>
  );
}

export function DirectionsButton({ tone = 'teal', label }: { tone?: 'chili' | 'teal' | 'cream'; label?: string }) {
  return (
    <a className={`btn ${tone === 'teal' ? 'btn--teal' : tone === 'cream' ? 'btn--cream' : ''}`} href={business.directionsUrl} target="_blank" rel="noopener">
      {Icon.pin}
      <span>{label ?? t.actions.getDirections}</span>
      <span className="sr-only"> (opens Google Maps)</span>
    </a>
  );
}

/** Hidden entirely until business.orderUrl is set. */
export function OrderButton({ tone = 'cream', label }: { tone?: 'chili' | 'teal' | 'cream'; label?: string }) {
  if (!business.orderUrl) return null;
  return (
    <a className={`btn ${tone === 'teal' ? 'btn--teal' : tone === 'cream' ? 'btn--cream' : ''}`} href={business.orderUrl} target="_blank" rel="noopener">
      {Icon.bag}
      <span>{label ?? t.actions.order}</span>
    </a>
  );
}

/**
 * Status line. Priority: notice → live open/closed (only when hours are filled in) → "Call for today's hours".
 */
export function StatusPill({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const dark = tone === 'dark';
  const style = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.35rem 0.85rem',
    borderRadius: 999,
    border: '2.5px solid var(--ink)',
    background: dark ? 'var(--ink)' : 'var(--chai-cream)',
    color: dark ? 'var(--chai-cream)' : 'var(--ink)',
    fontWeight: 700,
    minHeight: 44,
  } as const;
  if (business.notice) {
    return (
      <span style={style}>
        <Flower size={18} petal="#0E7C86" /> {t.visit.noticeOverride}: {business.notice}
      </span>
    );
  }
  const status = getOpenStatus(business.hours, business.timezone);
  if (!status) {
    return (
      <a href={business.phone.tel} style={{ ...style, textDecoration: 'none' }}>
        {Icon.phone && <span style={{ width: 18, height: 18, display: 'inline-flex' }}>{Icon.phone}</span>}
        {t.visit.callForHours}
      </a>
    );
  }
  const open = status.state === 'open';
  return (
    <span style={style}>
      <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: 99, background: open ? 'var(--leaf)' : 'var(--chili)', border: '2px solid var(--ink)' }} />
      <strong>{open ? t.visit.openNow : t.visit.closedNow}</strong>
      <span>
        {status.state === 'open'
          ? t.visit.closesAt(formatTime(status.closes))
          : status.opensNext
            ? t.visit.opensAt(`${DAY_LABELS[status.opensNext.day]} ${formatTime(status.opensNext.time)}`)
            : ''}
      </span>
    </span>
  );
}

/** Painted "Photo coming soon" placeholder in the design language. */
export function PhotoSoon({ label = t.favorites.photoSoon, tone = '#0E7C86' }: { label?: string; tone?: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      style={{
        aspectRatio: '4 / 3',
        borderRadius: 10,
        border: '2.5px dashed var(--ink)',
        background: `repeating-linear-gradient(-45deg, ${tone}22 0 10px, transparent 10px 20px)`,
        display: 'grid',
        placeItems: 'center',
        fontFamily: 'var(--font-hand)',
        fontWeight: 700,
        color: 'var(--ink-soft)',
      }}
    >
      {label}
    </div>
  );
}
