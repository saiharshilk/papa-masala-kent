import { Lotus, Chili } from './Deco';

/**
 * Logo: a painted tailgate plate. "PAPA MASALA" in shadowed lettering inside a scalloped frame,
 * with a small lotus and two chili peppers, and "INDIAN STREET FOOD" underneath.
 */
export function Logo({ compact = false }: { compact?: boolean }) {
  const scallops = Array.from({ length: 13 }, (_, i) => 22 + i * 22);
  return (
    <svg
      viewBox="0 0 330 150"
      role="img"
      aria-label="Papa Masala — Indian street food"
      style={{ display: 'block', width: compact ? 150 : 240, height: 'auto', overflow: 'visible' }}
    >
      {/* scalloped plate frame */}
      <g>
        {scallops.map((x) => (
          <circle key={`t${x}`} cx={x + 4} cy="30" r="11" fill="#FFA41B" stroke="#1C1530" strokeWidth="2.5" />
        ))}
        {scallops.map((x) => (
          <circle key={`b${x}`} cx={x + 4} cy="136" r="11" fill="#FFA41B" stroke="#1C1530" strokeWidth="2.5" />
        ))}
        <rect x="10" y="28" width="310" height="110" rx="18" fill="#1F4FBF" stroke="#1C1530" strokeWidth="4" />
        <rect x="20" y="37" width="290" height="92" rx="12" fill="none" stroke="#FFC93C" strokeWidth="2.5" strokeDasharray="7 5" />
      </g>
      {/* lotus + chilies crest */}
      <g transform="translate(165 22)">
        <foreignObject x="-60" y="-26" width="120" height="44">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0 }}>
            <Chili size={34} flip />
            <Lotus size={42} />
            <Chili size={34} />
          </div>
        </foreignObject>
      </g>
      <text
        x="165"
        y="98"
        textAnchor="middle"
        fontFamily="'Rozha One', Georgia, serif"
        fontSize="46"
        fill="#FFF4E0"
        stroke="#1C1530"
        strokeWidth="6"
        paintOrder="stroke"
        style={{ filter: 'drop-shadow(3px 3px 0 #D7261E)' }}
      >
        PAPA MASALA
      </text>
      <text x="165" y="121" textAnchor="middle" fontFamily="'Bungee', sans-serif" fontSize="13" letterSpacing="2" fill="#FFC93C">
        INDIAN STREET FOOD
      </text>
    </svg>
  );
}
