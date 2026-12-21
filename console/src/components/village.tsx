/**
 * Byns miljö i noir-stil: platta färger, stora svarta skuggfält, nästan inga detaljer.
 * Ben-vitt för ljusa ytor, svart för skugga, och rött BARA för det som är "aktivt"
 * (upplysta fönster där någon jobbar, ögon, brevlådans flagga, elden).
 * Alla mått i viewBox-enheter (1200 × 700).
 */
import type { ReactNode } from "react";

export const INK = "#0a0a0a";
const BONE = "#cdc3a5";
const BONE_DIM = "#9d957e";
const RED = "#d32f2f";
const SW = 3;

/* ------------------------------------------------------------------ */

export function SceneDefs() {
  return (
    <defs>
      <radialGradient id="v-fireglow">
        <stop offset="0" stopColor="#d32f2f" stopOpacity="0.55" />
        <stop offset="1" stopColor="#d32f2f" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="v-moonglow">
        <stop offset="0" stopColor="#cdc3a5" stopOpacity="0.25" />
        <stop offset="1" stopColor="#cdc3a5" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/* ------------------------------------------------------------------ */
/*  Himmel, horisont och mark                                          */
/* ------------------------------------------------------------------ */

export function Backdrop() {
  return (
    <g>
      <rect width={1200} height={700} fill="#1f3a40" />
      <circle cx={985} cy={78} r={120} fill="url(#v-moonglow)" />
      <circle cx={985} cy={78} r={44} fill={BONE} />
      <circle cx={1004} cy={66} r={44} fill="#1f3a40" opacity={0.18} />
      {/* Avlägsna hustak och kullar i silhuett */}
      <path d="M0 150 L40 150 L40 128 L62 112 L84 128 L84 150 L120 150 L120 120 L150 120 L150 150 L260 150 Q360 120 470 146 L470 150 L1200 132 L1200 230 L0 230 Z" fill="#132a2f" />
      <path d="M760 146 L760 118 L782 100 L804 118 L804 146 M830 144 L830 124 L860 124 L860 144" fill="#132a2f" />
      <path d="M0 196 Q240 160 520 192 Q780 222 1050 176 Q1130 164 1200 176 L1200 700 L0 700 Z" fill="#0f1d21" />
      {/* Marken */}
      <path d="M0 220 Q300 190 600 218 Q900 246 1200 210 L1200 700 L0 700 Z" fill="#161c1e" />
      {/* Stora diagonala kastskuggor – noirens signum */}
      <path d="M0 700 L0 520 L380 700 Z M760 700 L1200 470 L1200 700 Z" fill="#0b0f10" />
      <path d="M320 320 L560 220 L640 222 L420 330 Z" fill="#0b0f10" opacity={0.5} />
    </g>
  );
}

/** Kala träd i svart silhuett. */
export function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M-4 2 L-3 -30 L-18 -50 L-24 -48 L-16 -54 L-3 -38 L-2 -56 L-10 -72 L-4 -70 L1 -58 L6 -74 L10 -72 L4 -50 L16 -62 L22 -60 L6 -40 L5 2 Z"
        fill={INK}
      />
      <path d="M-18 -50 L-30 -56 M16 -62 L26 -72 M-10 -72 L-16 -82" stroke={INK} strokeWidth={2} strokeLinecap="round" />
    </g>
  );
}

export function Bush({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-24 2 L-18 -10 L-12 -6 L-6 -18 L2 -8 L8 -20 L14 -6 L20 -12 L26 2 Z" fill={INK} />
    </g>
  );
}

export function Paths({ d }: { d: string[] }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {d.map((p, i) => (
        <path key={`o${i}`} d={p} stroke={INK} strokeWidth={34} />
      ))}
      {d.map((p, i) => (
        <path key={`c${i}`} d={p} stroke="#2a3133" strokeWidth={26} />
      ))}
      {d.map((p, i) => (
        <path key={`h${i}`} d={p} stroke="#353d40" strokeWidth={6} strokeDasharray="2 22" />
      ))}
    </g>
  );
}

export function Pond({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={120} ry={44} fill={INK} />
      <ellipse cx={20} cy={0} rx={70} ry={5} fill={BONE} opacity={0.35} />
      <ellipse cx={40} cy={-12} rx={24} ry={3} fill={BONE} opacity={0.25} />
    </g>
  );
}

export function Barrel({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-11 0 Q-14 -14 -11 -28 L11 -28 Q14 -14 11 0 Z" fill={INK} />
      <path d="M-11 -28 Q-14 -14 -11 0 L-6 0 Q-8 -14 -6 -28 Z" fill={BONE_DIM} />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/*  Hus                                                                 */
/* ------------------------------------------------------------------ */

type HouseProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  lit: boolean;
  smoke?: boolean;
  label: string;
  windows?: number;
  roof?: "gable" | "steep";
  children?: ReactNode;
};

/** Hus med ben-vit fasad och helt svart skuggsida och tak. (x, y) = mitt på fasadens nederkant. */
export function House({ x, y, w, h, lit, smoke, label, windows = 2, roof = "gable", children }: HouseProps) {
  const d = Math.round(w * 0.24);
  const L = x - w / 2;
  const R = x + w / 2;
  const T = y - h;
  const peak = roof === "steep" ? h * 0.95 : h * 0.7;
  const win = lit ? RED : INK;
  const wx = windows === 1 ? [x - w * 0.28] : [x - w * 0.34, x - w * 0.06];

  return (
    <g>
      {/* Kastskugga åt höger */}
      <path d={`M${R} ${y} L${R + d + 90} ${y + 40} L${R + d + 60} ${y + 52} L${L + 20} ${y + 6} Z`} fill="#000" opacity={0.45} />
      {/* Svart sidovägg och tak */}
      <path d={`M${R} ${y} L${R + d} ${y - d * 0.45} L${R + d} ${T - d * 0.45} L${R} ${T} Z`} fill={INK} />
      <path d={`M${L - 14} ${T + 4} L${x} ${T - peak} L${x + d} ${T - peak - d * 0.45} L${R + d + 14} ${T - d * 0.45 + 4} L${R + 14} ${T + 4} Z`} fill={INK} />
      {/* Fasad */}
      <path d={`M${L} ${y} L${L} ${T} L${x} ${T - peak + 10} L${R} ${T} L${R} ${y} Z`} fill={BONE} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {/* Taklist som en grov svart kant */}
      <path d={`M${L - 16} ${T + 6} L${x} ${T - peak} L${R + 16} ${T + 6}`} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      {/* Skugga under takfoten */}
      <path d={`M${L} ${T} L${x} ${T - peak + 10} L${R} ${T} L${R} ${T + 16} L${x} ${T - peak + 26} L${L} ${T + 16} Z`} fill={INK} opacity={0.85} />
      {/* Fönster */}
      {wx.map((px) => (
        <g key={px}>
          {lit && <rect x={px - 6} y={T + h * 0.3 - 6} width={34} height={36} fill={RED} opacity={0.18} />}
          <rect x={px} y={T + h * 0.3} width={22} height={24} fill={win} stroke={INK} strokeWidth={SW} />
          <path d={`M${px + 11} ${T + h * 0.3} V${T + h * 0.3 + 24}`} stroke={INK} strokeWidth={2.4} />
        </g>
      ))}
      {/* Dörr */}
      <rect x={x + w * 0.16} y={y - h * 0.55} width={28} height={h * 0.55} fill={INK} />
      {/* Skorsten och rök */}
      <rect x={x + w * 0.26} y={T - peak * 0.75} width={16} height={peak * 0.6} fill={INK} />
      {smoke &&
        [0, 1, 2].map((i) => (
          <circle key={i} cx={x + w * 0.26 + 8} cy={T - peak * 0.75 - 10} r={9 - i * 1.5} fill={BONE_DIM} className="hq-smoke" style={{ animationDelay: `${i * 0.9}s` }} />
        ))}
      <Sign x={x - w * 0.02} y={T - peak * 0.32}>
        {label}
      </Sign>
      {children}
    </g>
  );
}

export function Sign({ x, y, children }: { x: number; y: number; children: string }) {
  const w = children.length * 7.4 + 22;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-12} width={w} height={22} fill={INK} />
      <rect x={-w / 2 + 3} y={-9} width={w - 6} height={16} fill="none" stroke={BONE_DIM} strokeWidth={1} />
      <text textAnchor="middle" y={3.5} fontSize={11} fontWeight={700} fill={BONE} letterSpacing={1.6} style={{ textTransform: "uppercase" }}>
        {children}
      </text>
    </g>
  );
}

export function Workshop({ x, y, lit, smoking }: { x: number; y: number; lit: boolean; smoking: boolean }) {
  return (
    <House x={x} y={y} w={196} h={100} lit={lit} smoke={smoking} label="Verkstaden">
      <path d={`M${x - 140} ${y + 4} L${x - 132} ${y - 10} L${x - 118} ${y - 10} L${x - 110} ${y + 4} Z M${x - 146} ${y - 10} L${x - 104} ${y - 10} Q${x - 98} ${y - 16} ${x - 104} ${y - 22} L${x - 140} ${y - 22} Z`} fill={INK} />
    </House>
  );
}

export function TownHall({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g>
      <g transform={`translate(${x} ${y - 150})`}>
        <rect x={-16} y={-46} width={32} height={60} fill={BONE} stroke={INK} strokeWidth={SW} />
        <rect x={0} y={-46} width={16} height={60} fill={INK} />
        <path d="M-22 -44 L0 -80 L22 -44 Z" fill={INK} />
        <circle cx={-2} cy={-24} r={8} fill={lit ? RED : INK} stroke={INK} strokeWidth={2} />
        <path d="M-2 -24 V-30 M-2 -24 H3" stroke={BONE} strokeWidth={1.6} />
      </g>
      <House x={x} y={y} w={220} h={102} lit={lit} label="Rådhuset" roof="gable" />
    </g>
  );
}

export function Studio({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <House x={x} y={y} w={186} h={92} lit={lit} label="Studion" roof="steep">
      <path d={`M${x - 140} ${y + 2} L${x - 128} ${y - 46} L${x - 116} ${y + 2} M${x - 134} ${y - 18} H${x - 122}`} stroke={INK} strokeWidth={3.4} fill="none" />
      <rect x={x - 146} y={y - 50} width={36} height={28} fill={BONE} stroke={INK} strokeWidth={2.6} />
      <path d={`M${x - 140} ${y - 30} L${x - 128} ${y - 44} L${x - 118} ${y - 32}`} stroke={lit ? RED : INK} strokeWidth={3} fill="none" />
    </House>
  );
}

export function Tower({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M34 0 L160 50 L140 60 L-20 6 Z" fill="#000" opacity={0.45} />
      <path d="M-32 0 L-24 -170 L24 -170 L32 0 Z" fill={BONE} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M2 0 L2 -170 L24 -170 L32 0 Z" fill={INK} />
      <rect x={-38} y={-182} width={76} height={14} fill={INK} />
      <path d="M-36 -182 L0 -240 L36 -182 Z" fill={INK} />
      {[-150, -106].map((wy) => (
        <g key={wy}>
          {lit && <rect x={-24} y={wy - 6} width={24} height={34} fill={RED} opacity={0.2} />}
          <rect x={-19} y={wy} width={13} height={22} fill={lit ? RED : INK} />
        </g>
      ))}
      <rect x={-14} y={-36} width={24} height={36} fill={INK} />
      <line x1={0} y1={-240} x2={0} y2={-268} stroke={INK} strokeWidth={3} />
      <path d="M0 -268 L26 -260 L0 -252 Z" fill={lit ? RED : BONE_DIM} className="hq-flag" />
      <g transform="translate(34 -176) rotate(-18)">
        <rect x={0} y={-5} width={28} height={9} fill={INK} />
        <circle cx={28} cy={-0.5} r={5} fill={BONE} stroke={INK} strokeWidth={2} />
      </g>
      <Sign x={-4} y={-62}>Utkikstornet</Sign>
    </g>
  );
}

export function Tent({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M60 0 L170 40 L150 50 L-30 6 Z" fill="#000" opacity={0.45} />
      <path d="M-62 0 L0 -96 L62 0 Z" fill={BONE} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M0 -96 L62 0 L4 0 Z" fill={INK} />
      <path d="M-38 0 L0 -96 L-24 0 Z" fill={INK} opacity={0.85} />
      <path d="M-12 0 L-2 -38 L8 0 Z" fill={lit ? RED : INK} stroke={INK} strokeWidth={2.4} />
      <line x1={0} y1={-96} x2={0} y2={-124} stroke={INK} strokeWidth={3} />
      <path d="M0 -124 L24 -116 L0 -108 Z" fill={lit ? RED : BONE_DIM} className="hq-flag" />
      <Sign x={-10} y={26}>Strategitältet</Sign>
    </g>
  );
}

export function Construction({ x, y, busy }: { x: number; y: number; busy: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-50} y={-34} width={100} height={34} fill={BONE} stroke={INK} strokeWidth={SW} />
      <path d="M0 -34 L50 -34 L50 0 L0 0 Z" fill={INK} />
      <path d="M-50 -34 L-36 -46 L-12 -40 L2 -50 L28 -44 L50 -34" fill="none" stroke={INK} strokeWidth={4} />
      <path d="M-58 0 V-88 M58 0 V-88 M-58 -46 H58 M-58 -88 H58 M-58 -46 L58 -88" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <g className={busy ? "hq-crane" : undefined} style={{ transformOrigin: "74px -130px" }}>
        <path d="M74 0 V-130 M74 -130 H0" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <line x1={10} y1={-130} x2={10} y2={-100} stroke={busy ? RED : INK} strokeWidth={2} />
        <rect x={0} y={-100} width={20} height={12} fill={INK} />
      </g>
      <Sign x={-6} y={-104}>Byggplatsen</Sign>
    </g>
  );
}

export function Mailbox({ x, y, count, onClick }: { x: number; y: number; count: number; onClick: () => void }) {
  return (
    <g transform={`translate(${x} ${y})`} onClick={onClick} className="cursor-pointer" role="button" aria-label={`Brevlådan: ${count} förslag väntar`}>
      <rect x={-4} y={-32} width={8} height={34} fill={INK} />
      <path d="M-18 -32 V-48 Q-18 -60 0 -60 Q18 -60 18 -48 V-32 Z" fill={BONE} stroke={INK} strokeWidth={SW} />
      <path d="M0 -60 Q18 -60 18 -48 V-32 L0 -32 Z" fill={INK} />
      <g className={count ? "hq-flag" : undefined} style={{ transformOrigin: "18px -44px" }}>
        <path d={count ? "M18 -44 V-72 H34 V-62 H21" : "M18 -44 H36"} stroke={count ? RED : INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
      {count > 0 && (
        <g transform="translate(-16 -70)">
          <circle r={12} fill={RED} stroke={INK} strokeWidth={2.4} />
          <text textAnchor="middle" y={4.5} fontSize={13} fontWeight={800} fill={BONE}>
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
      <circle r={90} fill="url(#v-fireglow)" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
        const a = (i / 9) * Math.PI * 2;
        return <ellipse key={i} cx={Math.cos(a) * 28} cy={Math.sin(a) * 12 + 2} rx={8} ry={5} fill={INK} />;
      })}
      <path d="M-20 5 L20 -7 M-20 -7 L20 5" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d="M-12 0 Q-15 -26 0 -46 Q15 -26 12 0 Z" fill={RED} className="hq-flame" />
      <path d="M-6 0 Q-7 -16 0 -28 Q7 -16 6 0 Z" fill={BONE} className="hq-flame" style={{ animationDelay: "0.25s" }} />
    </g>
  );
}

export function Cloud({ y, delay, scale = 1 }: { y: number; delay: number; scale?: number }) {
  return (
    <g className="hq-cloud" style={{ animationDelay: `${delay}s` }}>
      <g transform={`translate(0 ${y}) scale(${scale})`}>
        <path d="M-70 14 L-50 -4 L-20 -10 L0 -24 L34 -16 L56 0 L80 14 Z" fill="#28484f" />
      </g>
    </g>
  );
}
