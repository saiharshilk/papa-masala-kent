/**
 * Original truck-art motifs, drawn for this site. All decorative SVGs are aria-hidden.
 * Kept to food, trucks, paint, flowers, birds and patterns. No religious or national symbols.
 */
import type { CSSProperties, ReactNode } from 'react';

type P = { className?: string; style?: CSSProperties; size?: number };

const INK = 'var(--ink)';

/** Marigold garland: swags of marigold heads with leaves, tassels at the hooks. */
export function Garland({
  swags = 6,
  className,
  tassels = true,
  variant = 'a',
  height = 56,
}: {
  swags?: number;
  className?: string;
  tassels?: boolean;
  variant?: 'a' | 'b';
  height?: number;
}) {
  const W = 1200;
  const sw = W / swags;
  const sag = 34;
  const flowers: ReactNode[] = [];
  const colors = ['#FFA41B', '#FFC93C', '#FF8A00'];
  for (let s = 0; s < swags; s++) {
    const x0 = s * sw;
    const n = 11;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + t * sw;
      const y = 8 + 4 * sag * t * (1 - t);
      const c = colors[(i + s) % colors.length];
      flowers.push(
        <g key={`${s}-${i}`}>
          {i % 3 === 1 && <ellipse cx={x} cy={y + 9} rx="7" ry="3.5" fill="#3BA55C" stroke={INK} strokeWidth="1.5" transform={`rotate(${t * 60 - 30} ${x} ${y + 9})`} />}
          <circle cx={x} cy={y} r="9" fill={c} stroke={INK} strokeWidth="2" />
          <circle cx={x} cy={y} r="3.5" fill="#D7261E" />
        </g>,
      );
    }
  }
  const tas: ReactNode[] = [];
  if (tassels) {
    for (let s = 0; s <= swags; s++) {
      const x = s * sw;
      tas.push(
        <g key={`t${s}`} className="tassel" style={{ transformOrigin: `${x}px 6px`, animationDelay: `${-s * 0.37}s` }}>
          <line x1={x} y1="6" x2={x} y2="40" stroke={INK} strokeWidth="2" />
          <circle cx={x} cy="40" r="6" fill={s % 2 ? '#C3177E' : '#0E7C86'} stroke={INK} strokeWidth="2" />
          <path d={`M${x - 7} 44 L${x - 9} 70 L${x + 9} 70 L${x + 7} 44 Z`} fill={s % 2 ? '#C3177E' : '#0E7C86'} stroke={INK} strokeWidth="2" />
          <path d={`M${x - 5} 50 V68 M${x} 50 V68 M${x + 5} 50 V68`} stroke="#FFF4E0" strokeWidth="1.2" />
        </g>,
      );
    }
  }
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={`garland ${variant === 'b' ? 'garland--b' : ''} ${className ?? ''}`}
      viewBox={`-10 0 ${W + 20} 80`}
      preserveAspectRatio="none"
      style={{ display: 'block', width: '100%', height, overflow: 'visible' }}
    >
      <path d={Array.from({ length: swags }, (_, s) => `M${s * sw} 8 Q${s * sw + sw / 2} ${8 + 2 * sag} ${(s + 1) * sw} 8`).join(' ')} fill="none" stroke={INK} strokeWidth="2" />
      {flowers}
      {tas}
    </svg>
  );
}

/** Eight-petal painted lotus (original, geometric). */
export function Lotus({ className, style, size = 64 }: P) {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg aria-hidden="true" focusable="false" viewBox="-50 -50 100 100" width={size} height={size} className={className} style={style}>
      {petals.map((a, i) => (
        <path
          key={a}
          d="M0 -6 C 12 -18, 10 -36, 0 -46 C -10 -36, -12 -18, 0 -6 Z"
          transform={`rotate(${a})`}
          fill={i % 2 ? '#C3177E' : '#FF6FB5'}
          stroke={INK}
          strokeWidth="2.5"
        />
      ))}
      {petals.map((a) => (
        <path key={`i${a}`} d="M0 -6 C 5 -14, 4 -24, 0 -28 C -4 -24, -5 -14, 0 -6 Z" transform={`rotate(${a + 22.5})`} fill="#FFC93C" stroke={INK} strokeWidth="2" />
      ))}
      <circle r="9" fill="#FFA41B" stroke={INK} strokeWidth="2.5" />
      <circle r="3.5" fill="#D7261E" />
    </svg>
  );
}

/** Chili pepper. */
export function Chili({ className, style, size = 48, flip = false }: P & { flip?: boolean }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 60 60" width={size} height={size} className={className} style={{ ...style, transform: flip ? 'scaleX(-1)' : undefined }}>
      <path d="M14 14 C 30 14, 44 26, 50 52 C 34 44, 16 34, 12 20 Z" fill="#D7261E" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M17 18 C 26 20, 34 26, 40 36" stroke="#FFB4A8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M14 14 C 10 10, 10 6, 14 3" stroke="#3BA55C" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M8 16 C 10 11, 18 10, 20 14" fill="#3BA55C" stroke={INK} strokeWidth="2.5" />
    </svg>
  );
}

/** Painted parrot (original, flat). */
export function Parrot({ className, style, size = 120, flip = false }: P & { flip?: boolean }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 120 140" width={size} height={(size * 140) / 120} className={className} style={{ ...style, transform: flip ? 'scaleX(-1)' : undefined }}>
      {/* tail */}
      <path d="M52 92 L40 136 L58 104 L62 138 L68 100 Z" fill="#0E7C86" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {/* body */}
      <path d="M44 40 C 70 30, 92 52, 84 82 C 78 100, 58 106, 46 96 C 34 84, 30 56, 44 40 Z" fill="#3BA55C" stroke={INK} strokeWidth="3" />
      {/* wing */}
      <path d="M58 58 C 78 56, 86 74, 76 94 C 66 90, 56 78, 58 58 Z" fill="#1F4FBF" stroke={INK} strokeWidth="3" />
      <path d="M62 66 C 70 68, 74 76, 72 86" stroke="#FFC93C" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* head */}
      <circle cx="44" cy="36" r="18" fill="#3BA55C" stroke={INK} strokeWidth="3" />
      {/* neck ring */}
      <path d="M30 46 C 38 56, 54 56, 60 44" stroke="#D7261E" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* beak */}
      <path d="M28 30 C 18 30, 14 40, 20 48 C 22 42, 26 40, 30 40 Z" fill="#D7261E" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {/* eye */}
      <circle cx="42" cy="32" r="5" fill="#FFF4E0" stroke={INK} strokeWidth="2.5" />
      <circle cx="41" cy="32" r="2" fill={INK} />
      {/* perch */}
      <path d="M20 104 H 100" stroke="#7A4B1E" strokeWidth="6" strokeLinecap="round" />
      <path d="M50 98 v8 M60 98 v8" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Mango / paisley drop. */
export function Paisley({ className, style, size = 56, color = '#FFC93C' }: P & { color?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 60 80" width={size} height={(size * 80) / 60} className={className} style={style}>
      <path d="M30 76 C 8 76, 2 52, 12 36 C 22 20, 44 22, 46 8 C 58 24, 56 48, 48 62 C 44 70, 38 76, 30 76 Z" fill={color} stroke={INK} strokeWidth="3" />
      <path d="M30 66 C 18 66, 14 52, 20 44 C 26 36, 38 38, 42 30 C 46 42, 44 54, 40 58" fill="none" stroke="#D7261E" strokeWidth="2.5" />
      <circle cx="28" cy="54" r="4" fill="#0E7C86" stroke={INK} strokeWidth="2" />
    </svg>
  );
}

/** Simple five-petal flower for borders. */
export function Flower({ className, style, size = 36, petal = '#C3177E' }: P & { petal?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="-20 -20 40 40" width={size} height={size} className={className} style={style}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-9" rx="6" ry="9" transform={`rotate(${a})`} fill={petal} stroke={INK} strokeWidth="2" />
      ))}
      <circle r="5" fill="#FFC93C" stroke={INK} strokeWidth="2" />
    </svg>
  );
}

/** Peacock feather eye. */
export function Feather({ className, style, size = 40 }: P) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 40 70" width={size} height={(size * 70) / 40} className={className} style={style}>
      <path d="M20 68 V 34" stroke={INK} strokeWidth="2.5" />
      <ellipse cx="20" cy="22" rx="16" ry="20" fill="#3BA55C" stroke={INK} strokeWidth="2.5" />
      <ellipse cx="20" cy="22" rx="10" ry="13" fill="#0E7C86" stroke={INK} strokeWidth="2" />
      <ellipse cx="20" cy="24" rx="5" ry="7" fill="#1F4FBF" stroke={INK} strokeWidth="2" />
    </svg>
  );
}

/* ------------------------------------------------------------------ icons */
export const Icon = {
  phone: (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z" />
    </svg>
  ),
  pin: (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
    </svg>
  ),
  bag: (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M7 7V6a5 5 0 0 1 10 0v1h3l-1 14H5L4 7h3Zm2 0h6V6a3 3 0 0 0-6 0v1Z" />
    </svg>
  ),
  copy: (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M8 3h11a2 2 0 0 1 2 2v11h-2V5H8V3Zm-3 4h10a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" />
    </svg>
  ),
  star: (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
      <path d="m12 2 3 6.6 7 .7-5.3 4.8 1.6 7L12 17.5 5.7 21l1.6-7L2 9.3l7-.7L12 2Z" />
    </svg>
  ),
  sound: (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M4 9v6h4l5 4V5L8 9H4Zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4Zm-2.5-8.8v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6Z" />
    </svg>
  ),
  mute: (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M4 9v6h4l5 4V5L8 9H4Zm12.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4-2.7-2.7Z" />
    </svg>
  ),
  close: (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6 6.4 5Z" />
    </svg>
  ),
  external: (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M14 3h7v7h-2V6.4l-9.3 9.3-1.4-1.4L17.6 5H14V3ZM5 5h6v2H5v12h12v-6h2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
    </svg>
  ),
};

/* ------------------------------------------------------------------ street-stall icons */
export function SteelPlate({ size = 56 }: { size?: number }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 64 40" width={size} height={(size * 40) / 64}>
      <ellipse cx="32" cy="22" rx="30" ry="14" fill="#C9CDD6" stroke={INK} strokeWidth="2.5" />
      <ellipse cx="32" cy="20" rx="20" ry="8" fill="#E8EBF0" stroke={INK} strokeWidth="2" />
      <path d="M14 16 C 20 12, 30 11, 38 12" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}
export function PaperCone({ size = 48 }: { size?: number }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 48 64" width={size} height={(size * 64) / 48}>
      {[10, 16, 22, 28, 34].map((x, i) => (
        <rect key={x} x={x} y={6 + (i % 2) * 4} width="5" height="22" rx="1.5" fill="#FFC93C" stroke={INK} strokeWidth="2" transform={`rotate(${(i - 2) * 7} ${x} 28)`} />
      ))}
      <path d="M6 22 H42 L24 62 Z" fill="#FFF4E0" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M10 30 H38 M14 38 H34" stroke="#D7261E" strokeWidth="3" />
    </svg>
  );
}
export function Kulhad({ size = 44 }: { size?: number }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 44 48" width={size} height={(size * 48) / 44}>
      <path d="M6 8 H38 L33 44 H11 Z" fill="#B5562B" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <ellipse cx="22" cy="8" rx="16" ry="4" fill="#E9A23B" stroke={INK} strokeWidth="2.5" />
      <path d="M10 20 H34" stroke="#7A3416" strokeWidth="2" />
    </svg>
  );
}
