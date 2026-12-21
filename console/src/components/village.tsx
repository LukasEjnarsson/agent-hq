/**
 * Byns miljö i tecknad seriestil: kraftiga bläckkonturer, halmtak, korsvirke,
 * kullersten och skog. Grövre och mörkare än en vanlig bilderbok.
 * Alla mått i viewBox-enheter (1200 × 700).
 */
import type { ReactNode } from "react";

export const INK = "#17110c";
const SW = 3; // standardtjocklek på bläcklinjen

const THATCH = "#a8742c";
const THATCH_DARK = "#6f4a18";
const TIMBER = "#3a2617";
const STONE = "#6f6a60";

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, v + amt));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

/* ------------------------------------------------------------------ */
/*  Definitioner: mönster och "handritat" filter                        */
/* ------------------------------------------------------------------ */

export function SceneDefs() {
  return (
    <defs>
      {/* Gör raka linjer lite ojämna, som tuschpenna */}
      <filter id="v-rough" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="7" />
        <feDisplacementMap in="SourceGraphic" scale="2.6" />
      </filter>
      <pattern id="v-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <line x1="0" y1="0" x2="0" y2="7" stroke={INK} strokeWidth="1.6" opacity="0.45" />
      </pattern>
      <pattern id="v-grass" width="46" height="38" patternUnits="userSpaceOnUse">
        <path d="M6 14 l3 -6 l2 6 M28 30 l3 -6 l2 6 M36 8 l2 -5 l2 5" stroke="#2d4a25" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </pattern>
      <pattern id="v-cobble" width="26" height="20" patternUnits="userSpaceOnUse">
        <rect width="26" height="20" fill="#5e574c" />
        <ellipse cx="7" cy="6" rx="6" ry="4.2" fill="#9b917f" stroke={INK} strokeWidth="1.2" />
        <ellipse cx="19" cy="5" rx="5" ry="3.8" fill="#8c8270" stroke={INK} strokeWidth="1.2" />
        <ellipse cx="13" cy="15" rx="6.5" ry="4" fill="#a39886" stroke={INK} strokeWidth="1.2" />
        <ellipse cx="1" cy="16" rx="4" ry="3.5" fill="#8c8270" stroke={INK} strokeWidth="1.2" />
        <ellipse cx="25" cy="15" rx="4" ry="3.5" fill="#9b917f" stroke={INK} strokeWidth="1.2" />
      </pattern>
      <pattern id="v-stone" width="28" height="18" patternUnits="userSpaceOnUse">
        <rect width="28" height="18" fill="#7a7468" />
        <path d="M0 9 H28 M14 0 V9 M4 9 V18 M22 9 V18" stroke={INK} strokeWidth="1.3" opacity="0.6" />
      </pattern>
      <radialGradient id="v-fireglow">
        <stop offset="0" stopColor="#ff9a3c" stopOpacity="0.7" />
        <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/* ------------------------------------------------------------------ */
/*  Himmel, kullar, skog och mark                                      */
/* ------------------------------------------------------------------ */

const CONIFERS: [number, number, number][] = [
  [20, 175, 1.1], [58, 168, 0.9], [92, 180, 1], [140, 172, 0.8], [178, 182, 0.9], [235, 176, 0.75],
  [870, 150, 0.85], [905, 140, 1], [940, 150, 0.9], [980, 132, 1.1], [1020, 140, 0.95], [1060, 128, 1.1],
  [1100, 138, 1], [1140, 126, 1.15], [1180, 136, 1], [1130, 175, 1.1], [1175, 190, 1.2], [1090, 182, 0.9],
  [330, 150, 0.7], [365, 145, 0.75], [700, 140, 0.7],
];

export function Backdrop() {
  return (
    <g>
      <rect width={1200} height={700} fill="#33405a" />
      <rect y={70} width={1200} height={80} fill="#4b5a75" />
      <path d="M0 125 Q180 55 400 112 Q620 168 840 92 Q1030 30 1200 96 L1200 260 L0 260 Z" fill="#344d2f" stroke={INK} strokeWidth={SW} />
      <path d="M0 160 Q120 135 260 150" stroke="#2a3e26" strokeWidth={2} fill="none" />
      {CONIFERS.map(([x, y, s], i) => (
        <Conifer key={i} x={x} y={y} s={s} />
      ))}
      <path d="M0 175 Q250 120 520 172 Q770 222 1010 158 Q1120 130 1200 158 L1200 280 L0 280 Z" fill="#41603a" stroke={INK} strokeWidth={SW} />
      <path d="M560 188 Q640 196 720 190 M120 168 Q200 160 280 168" stroke="#30482a" strokeWidth={2} fill="none" />
      <path d="M0 214 Q300 176 600 208 Q900 240 1200 200 L1200 700 L0 700 Z" fill="#4f7140" stroke={INK} strokeWidth={SW} />
      <path d="M0 214 Q300 176 600 208 Q900 240 1200 200 L1200 700 L0 700 Z" fill="url(#v-grass)" />
    </g>
  );
}

function Conifer({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-3} y={-6} width={6} height={10} fill="#3a2617" stroke={INK} strokeWidth={2} />
      <path d="M0 -62 L-14 -34 L-8 -34 L-20 -12 L-12 -12 L-24 4 L24 4 L12 -12 L20 -12 L8 -34 L14 -34 Z" fill="#26402a" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M2 -52 L10 -36 M4 -28 L15 -13 M5 -6 L18 2" stroke="#1a2e1d" strokeWidth={2} />
    </g>
  );
}

export function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={4} cy={4} rx={28} ry={7} fill="#000" opacity={0.28} />
      <path d="M-5 2 L-4 -26 L-12 -36 M-4 -26 L4 -30 L5 2 Z" fill="#4a3220" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path
        d="M-30 -38 C-40 -52 -28 -70 -14 -66 C-12 -82 10 -86 18 -72 C32 -76 42 -60 34 -48 C44 -38 34 -22 20 -26 C12 -16 -6 -16 -12 -24 C-26 -18 -38 -28 -30 -38 Z"
        fill="#3d6332"
        stroke={INK}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
      <path d="M-18 -56 C-12 -64 -2 -64 2 -58 M8 -66 C14 -70 22 -68 24 -62" stroke="#5c8a48" strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M10 -36 C16 -32 26 -34 30 -40 M-22 -32 C-16 -28 -8 -28 -4 -32" stroke="#2a4724" strokeWidth={2.4} fill="none" strokeLinecap="round" />
    </g>
  );
}

export function Bush({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-22 2 C-30 -8 -20 -22 -8 -18 C-4 -28 12 -28 14 -18 C26 -20 30 -6 22 2 Z" fill="#355a2c" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M-10 -10 C-6 -14 0 -14 2 -10" stroke="#4f7a40" strokeWidth={2.4} fill="none" strokeLinecap="round" />
    </g>
  );
}

/** Kullerstensstigar: mörk kantlinje under, stenmönster ovanpå. */
export function Paths({ d }: { d: string[] }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {d.map((p, i) => (
        <path key={`o${i}`} d={p} stroke={INK} strokeWidth={38} />
      ))}
      {d.map((p, i) => (
        <path key={`c${i}`} d={p} stroke="url(#v-cobble)" strokeWidth={31} />
      ))}
    </g>
  );
}

export function Pond({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={122} ry={46} fill="#5e574c" stroke={INK} strokeWidth={SW} />
      <ellipse rx={108} ry={38} fill="#2f5466" stroke={INK} strokeWidth={2} />
      <path d="M-60 -6 q12 -6 24 0 M20 10 q12 -6 24 0 M-10 -18 q8 -4 16 0" stroke="#7fa9b8" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <g transform="translate(55 -4)">
        <ellipse rx={13} ry={6} fill="#3f6b38" stroke={INK} strokeWidth={2} />
        <circle cx={-4} cy={-3} r={2.4} fill="#d9cf8a" stroke={INK} strokeWidth={1} />
      </g>
      {[-100, -84, 94, 106].map((cx, i) => (
        <path key={i} d={`M${cx} ${-24 + (i % 2) * 6} v-18`} stroke="#3f6b38" strokeWidth={3} strokeLinecap="round" />
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/*  Hus                                                                 */
/* ------------------------------------------------------------------ */

type CottageProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  wall?: string;
  thatch?: string;
  lit: boolean;
  smoke?: boolean;
  label: string;
  windows?: number;
  children?: ReactNode;
};

/** Korsvirkeshus med halmtak, sett snett framifrån. (x, y) = mitt på fasadens nederkant. */
export function Cottage({ x, y, w, h, wall = "#c9b998", thatch = THATCH, lit, smoke, label, windows = 2, children }: CottageProps) {
  const d = Math.round(w * 0.2);
  const L = x - w / 2;
  const R = x + w / 2;
  const T = y - h;
  const roofH = h * 0.68;
  const doorX = x + w * 0.16;
  const glass = lit ? "#f2c04a" : "#25303f";

  const roof = `M${L - 18} ${T + 6}
    Q${L - 26} ${T - roofH * 0.55} ${x - w * 0.22} ${T - roofH}
    C${x + w * 0.05} ${T - roofH - 10} ${R} ${T - roofH - d * 0.45} ${R + d + 14} ${T - roofH * 0.32}
    Q${R + d + 24} ${T - d * 0.5 + 4} ${R + d + 6} ${T - d * 0.5 + 16}
    Q${x + w * 0.2} ${T + 12} ${L - 18} ${T + 6} Z`;

  const winXs = windows === 1 ? [L + w * 0.26] : [L + w * 0.18, L + w * 0.5 - 11];

  return (
    <g>
      <ellipse cx={x + d / 2} cy={y + 6} rx={w / 2 + d + 10} ry={14} fill="#000" opacity={0.3} />

      {/* Sidovägg */}
      <path d={`M${R} ${y} L${R + d} ${y - d * 0.5} L${R + d} ${T - d * 0.5} L${R} ${T} Z`} fill={shade(wall, -45)} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d={`M${R} ${y} L${R + d} ${y - d * 0.5} L${R + d} ${T - d * 0.5} L${R} ${T} Z`} fill="url(#v-hatch)" />
      <path d={`M${R} ${y} L${R + d} ${y - d * 0.5} L${R + d} ${y - d * 0.5 - 16} L${R} ${y - 16} Z`} fill="url(#v-stone)" stroke={INK} strokeWidth={2} />

      {/* Fasad */}
      <rect x={L} y={T} width={w} height={h} fill={wall} stroke={INK} strokeWidth={SW} />
      <rect x={L} y={y - 16} width={w} height={16} fill="url(#v-stone)" stroke={INK} strokeWidth={2} />
      <g fill={TIMBER} stroke={INK} strokeWidth={1.4}>
        <rect x={L} y={T} width={7} height={h - 16} />
        <rect x={R - 7} y={T} width={7} height={h - 16} />
        <rect x={L} y={T + 6} width={w} height={6} />
        <rect x={L} y={T + h * 0.42} width={w} height={6} />
        <rect x={x - w * 0.05} y={T} width={6} height={h - 16} />
      </g>
      <path d={`M${L + 7} ${T + h * 0.42} L${L + w * 0.2} ${T + 12} M${x - w * 0.05} ${T + h * 0.42} L${x - w * 0.22} ${T + 12}`} stroke={TIMBER} strokeWidth={5} />

      {/* Fönster */}
      {winXs.map((wx) => (
        <g key={wx}>
          <rect x={wx} y={T + h * 0.48} width={22} height={20} fill={glass} stroke={INK} strokeWidth={2.4} className={lit ? "hq-glow" : undefined} />
          <path d={`M${wx + 11} ${T + h * 0.48} V${T + h * 0.48 + 20} M${wx} ${T + h * 0.48 + 10} H${wx + 22}`} stroke={INK} strokeWidth={1.8} />
          <rect x={wx - 3} y={T + h * 0.48 + 20} width={28} height={4} fill={TIMBER} stroke={INK} strokeWidth={1.4} />
        </g>
      ))}

      {/* Dörr */}
      <path d={`M${doorX - 14} ${y - 2} V${y - h * 0.5} Q${doorX} ${y - h * 0.62} ${doorX + 14} ${y - h * 0.5} V${y - 2} Z`} fill="#5b3a22" stroke={INK} strokeWidth={SW} />
      <path d={`M${doorX - 5} ${y - 2} V${y - h * 0.55} M${doorX + 5} ${y - 2} V${y - h * 0.55}`} stroke={INK} strokeWidth={1.4} opacity={0.6} />
      <circle cx={doorX + 8} cy={y - h * 0.26} r={2} fill="#d9b25b" stroke={INK} strokeWidth={1} />

      {/* Skorsten */}
      <rect x={x + w * 0.2} y={T - roofH * 0.95} width={18} height={roofH * 0.6} fill="url(#v-stone)" stroke={INK} strokeWidth={SW} />
      <rect x={x + w * 0.2 - 3} y={T - roofH * 0.95 - 5} width={24} height={7} fill={STONE} stroke={INK} strokeWidth={2.2} />
      {smoke && (
        <g>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={x + w * 0.2 + 9} cy={T - roofH * 0.95 - 12} r={9 - i} fill="#c9c6c0" stroke={INK} strokeWidth={2} className="hq-smoke" style={{ animationDelay: `${i * 0.9}s` }} />
          ))}
        </g>
      )}

      {/* Halmtak */}
      <path d={roof} fill={thatch} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path
        d={`M${L - 12} ${T + 3} Q${x} ${T + 10} ${R + d + 2} ${T - d * 0.5 + 8}`}
        stroke={THATCH_DARK}
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
      />
      <g stroke={THATCH_DARK} strokeWidth={2} strokeLinecap="round" opacity={0.85}>
        {[0.12, 0.3, 0.48, 0.66, 0.84].map((f, i) => (
          <path key={i} d={`M${L + w * f} ${T - roofH * (0.3 + (i % 2) * 0.12)} q6 10 4 22`} fill="none" />
        ))}
        <path d={`M${x - w * 0.3} ${T - roofH * 0.72} q30 -10 60 -4`} fill="none" />
      </g>
      <path d={roof} fill="url(#v-hatch)" opacity={0.35} />

      <Sign x={x - w * 0.05} y={T - roofH * 0.42}>
        {label}
      </Sign>
      {children}
    </g>
  );
}

export function Sign({ x, y, children }: { x: number; y: number; children: string }) {
  const w = children.length * 7.6 + 22;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-w / 2 + 8} -16 L${-w / 2 + 8} -24 M${w / 2 - 8} -16 L${w / 2 - 8} -24`} stroke={INK} strokeWidth={2} />
      <rect x={-w / 2} y={-14} width={w} height={24} rx={3} fill="#6b4a2c" stroke={INK} strokeWidth={2.6} />
      <rect x={-w / 2 + 3} y={-11} width={w - 6} height={18} rx={2} fill="#7d5835" />
      <text textAnchor="middle" y={4} fontSize={12.5} fontWeight={800} fill="#f2dfb4" letterSpacing={0.5}>
        {children}
      </text>
    </g>
  );
}

export function Workshop({ x, y, lit, smoking }: { x: number; y: number; lit: boolean; smoking: boolean }) {
  return (
    <Cottage x={x} y={y} w={200} h={96} lit={lit} smoke={smoking} label="Verkstaden" wall="#bfae8c">
      {/* Städ och verktygsställ */}
      <g transform={`translate(${x - 135} ${y + 4})`}>
        <path d="M-14 0 L-8 -12 L8 -12 L14 0 Z" fill="#4a4f59" stroke={INK} strokeWidth={2.4} />
        <path d="M-20 -12 L18 -12 Q24 -16 18 -22 L-12 -22 Q-22 -20 -20 -12 Z" fill="#5d636e" stroke={INK} strokeWidth={2.4} />
      </g>
      <g transform={`translate(${x + 128} ${y - 6})`}>
        <rect x={-4} y={-30} width={8} height={30} fill="#5a3d27" stroke={INK} strokeWidth={2} />
        <rect x={-14} y={-38} width={28} height={10} fill="#5a3d27" stroke={INK} strokeWidth={2} />
      </g>
    </Cottage>
  );
}

export function TownHall({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g>
      {/* Klocktorn bakom taket */}
      <g transform={`translate(${x - 18} ${y - 148})`}>
        <rect x={-14} y={-38} width={28} height={44} fill="#c9b998" stroke={INK} strokeWidth={SW} />
        <path d="M-14 -38 L14 -38 M-14 -10 L14 -10" stroke={TIMBER} strokeWidth={4} />
        <path d="M-20 -36 L0 -64 L20 -36 Z" fill="#5a3d27" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M-6 -12 Q-6 -30 0 -30 Q6 -30 6 -12 Z" fill="#c7a242" stroke={INK} strokeWidth={2} />
      </g>
      <Cottage x={x} y={y} w={210} h={98} lit={lit} label="Rådhuset" wall="#d1c3a2" thatch="#9b6a26" windows={2} />
    </g>
  );
}

export function Studio({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <Cottage x={x} y={y} w={190} h={88} lit={lit} label="Studion" wall="#c6b4a6">
      <g transform={`translate(${x - 128} ${y + 2})`}>
        <path d="M-12 0 L0 -44 L12 0 M-8 -16 H8" stroke="#5a3d27" strokeWidth={3} fill="none" strokeLinecap="round" />
        <rect x={-16} y={-46} width={32} height={26} fill="#efe6d2" stroke={INK} strokeWidth={2.4} transform="rotate(-4 0 -33)" />
        <path d="M-10 -30 q8 -10 18 -4" stroke="#7a3f9a" strokeWidth={3} fill="none" />
        <circle cx={6} cy={-40} r={3} fill="#c43c3c" />
      </g>
    </Cottage>
  );
}

export function Tower({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  const glass = lit ? "#f2c04a" : "#25303f";
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={6} cy={6} rx={52} ry={11} fill="#000" opacity={0.3} />
      <path d="M-34 0 L-26 -160 L26 -160 L34 0 Z" fill="url(#v-stone)" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M8 0 L12 -160 L26 -160 L34 0 Z" fill="url(#v-hatch)" />
      <rect x={-40} y={-172} width={80} height={14} fill="#5a3d27" stroke={INK} strokeWidth={SW} />
      <path d="M-38 -172 L0 -226 L38 -172 Z" fill="#3b4150" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M-24 -186 H24 M-14 -200 H14" stroke={INK} strokeWidth={1.6} opacity={0.6} />
      <path d="M8 -172 L0 -226 L38 -172 Z" fill="url(#v-hatch)" />
      {[-140, -100].map((wy) => (
        <g key={wy}>
          <path d={`M-9 ${wy + 20} V${wy + 4} Q0 ${wy - 6} 9 ${wy + 4} V${wy + 20} Z`} fill={glass} stroke={INK} strokeWidth={2.4} className={lit ? "hq-glow" : undefined} />
        </g>
      ))}
      <path d="M-14 0 V-30 Q0 -44 14 -30 V0 Z" fill="#5b3a22" stroke={INK} strokeWidth={SW} />
      <line x1={0} y1={-226} x2={0} y2={-254} stroke={INK} strokeWidth={3} />
      <path d="M0 -254 L26 -246 L0 -238 Z" fill="#b8923a" stroke={INK} strokeWidth={2} className="hq-flag" />
      <g transform="translate(36 -164) rotate(-20)">
        <rect x={0} y={-5} width={26} height={9} rx={2} fill="#4a3220" stroke={INK} strokeWidth={2} />
        <circle cx={26} cy={-0.5} r={5} fill="#9fc6d6" stroke={INK} strokeWidth={2} />
      </g>
      <Sign x={0} y={-58}>Utkikstornet</Sign>
    </g>
  );
}

export function Tent({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={4} cy={6} rx={66} ry={11} fill="#000" opacity={0.3} />
      <path d="M-62 0 L0 -92 L62 0 Z" fill="#b3a383" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M-31 0 L0 -92 L-12 0 Z M12 0 L0 -92 L31 0 Z" fill="#5b4a7a" stroke={INK} strokeWidth={2} />
      <path d="M0 -92 L62 0 L30 0 Z" fill="url(#v-hatch)" />
      <path d="M-14 0 L0 -40 L14 0 Z" fill={lit ? "#f2c04a" : "#1c1a24"} stroke={INK} strokeWidth={2.4} className={lit ? "hq-glow" : undefined} />
      <path d="M-62 0 L-80 8 M62 0 L80 8" stroke={INK} strokeWidth={2} />
      <line x1={0} y1={-92} x2={0} y2={-120} stroke={INK} strokeWidth={3} />
      <path d="M0 -120 L24 -112 L0 -104 Z" fill="#9b2f2f" stroke={INK} strokeWidth={2} className="hq-flag" />
      <Sign x={0} y={28}>Strategitältet</Sign>
    </g>
  );
}

export function Construction({ x, y, busy }: { x: number; y: number; busy: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={4} cy={6} rx={74} ry={11} fill="#000" opacity={0.25} />
      <rect x={-50} y={-34} width={100} height={34} fill="url(#v-stone)" stroke={INK} strokeWidth={SW} />
      <path d="M-50 -34 L-36 -44 L-10 -40 L4 -48 L30 -42 L50 -34" fill="none" stroke={INK} strokeWidth={2.4} />
      <g stroke={INK} strokeWidth={SW + 3} strokeLinecap="round">
        <path d="M-58 0 V-86 M58 0 V-86 M-58 -44 H58 M-58 -86 H58 M-58 -44 L58 -86" />
      </g>
      <g stroke="#7a5233" strokeWidth={SW} strokeLinecap="round">
        <path d="M-58 0 V-86 M58 0 V-86 M-58 -44 H58 M-58 -86 H58 M-58 -44 L58 -86" />
      </g>
      <g className={busy ? "hq-crane" : undefined} style={{ transformOrigin: "74px -128px" }}>
        <path d="M74 0 V-128 M74 -128 H0" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M74 0 V-128 M74 -128 H0" stroke="#8a6a3a" strokeWidth={4.5} strokeLinecap="round" />
        <line x1={10} y1={-128} x2={10} y2={-98} stroke={INK} strokeWidth={1.6} />
        <rect x={0} y={-98} width={20} height={12} fill="#7a7468" stroke={INK} strokeWidth={2} />
      </g>
      <Sign x={-6} y={-100}>Byggplatsen</Sign>
    </g>
  );
}

export function Mailbox({ x, y, count, onClick }: { x: number; y: number; count: number; onClick: () => void }) {
  return (
    <g transform={`translate(${x} ${y})`} onClick={onClick} className="cursor-pointer" role="button" aria-label={`Brevlådan: ${count} förslag väntar`}>
      <rect x={-4} y={-30} width={8} height={32} fill="#5a3d27" stroke={INK} strokeWidth={2.2} />
      <path d="M-18 -30 V-46 Q-18 -58 0 -58 Q18 -58 18 -46 V-30 Z" fill="#2f4a3a" stroke={INK} strokeWidth={SW} />
      <path d="M-12 -40 H12" stroke={INK} strokeWidth={2} />
      <g className={count ? "hq-flag" : undefined} style={{ transformOrigin: "18px -42px" }}>
        <path d={count ? "M18 -42 V-70 H33 V-61 H21" : "M18 -42 H36"} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d={count ? "M18 -42 V-70 H33 V-61 H21" : "M18 -42 H36"} stroke="#b8322e" strokeWidth={3.4} fill="none" strokeLinecap="round" />
      </g>
      {count > 0 && (
        <g transform="translate(-14 -66)">
          <circle r={12} fill="#e0a83a" stroke={INK} strokeWidth={2.6} />
          <text textAnchor="middle" y={4.5} fontSize={13} fontWeight={800} fill={INK}>
            {count}
          </text>
        </g>
      )}
    </g>
  );
}

export function Campfire({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={80} fill="url(#v-fireglow)" opacity={0.7} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
        const a = (i / 9) * Math.PI * 2;
        return <ellipse key={i} cx={Math.cos(a) * 28} cy={Math.sin(a) * 12 + 2} rx={8} ry={5.5} fill="#6f6a60" stroke={INK} strokeWidth={2.2} />;
      })}
      <path d="M-20 5 L20 -7 M-20 -7 L20 5" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <path d="M-20 5 L20 -7 M-20 -7 L20 5" stroke="#5a3820" strokeWidth={6} strokeLinecap="round" />
      <path d="M-13 0 Q-16 -24 0 -44 Q16 -24 13 0 Z" fill="#e2572b" stroke={INK} strokeWidth={2.6} className="hq-flame" />
      <path d="M-8 0 Q-9 -17 0 -30 Q9 -17 8 0 Z" fill="#f29b38" className="hq-flame" style={{ animationDelay: "0.2s" }} />
      <path d="M-4 0 Q-4.5 -9 0 -16 Q4.5 -9 4 0 Z" fill="#f7d774" className="hq-flame" style={{ animationDelay: "0.4s" }} />
    </g>
  );
}

export function Cloud({ y, delay, scale = 1 }: { y: number; delay: number; scale?: number }) {
  return (
    <g className="hq-cloud" style={{ animationDelay: `${delay}s` }}>
      <g transform={`translate(0 ${y}) scale(${scale})`}>
        <path
          d="M-56 10 C-70 10 -70 -10 -52 -10 C-52 -28 -26 -32 -16 -20 C-8 -36 22 -36 26 -18 C44 -24 60 -10 50 4 C62 10 54 20 42 18 L-50 18 C-60 18 -62 12 -56 10 Z"
          fill="#6c7891"
          stroke={INK}
          strokeWidth={SW}
          strokeLinejoin="round"
        />
        <path d="M-40 4 C-30 -2 -16 -2 -8 4" stroke="#8994ab" strokeWidth={3} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
}

export function Barrel({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={2} cy={2} rx={14} ry={4} fill="#000" opacity={0.3} />
      <path d="M-11 0 Q-14 -14 -11 -28 L11 -28 Q14 -14 11 0 Z" fill="#6b4626" stroke={INK} strokeWidth={2.4} />
      <path d="M-12.5 -8 H12.5 M-12.5 -20 H12.5" stroke="#2c2c2c" strokeWidth={2.4} />
      <ellipse cx={0} cy={-28} rx={11} ry={3.5} fill="#7d5433" stroke={INK} strokeWidth={2} />
    </g>
  );
}
