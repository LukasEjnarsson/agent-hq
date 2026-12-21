/**
 * PC-butiken inifrån, i tecknad 90-talsstil: platta lite smutsiga färger,
 * svarta konturer som "kokar" (darrar) och knasiga proportioner.
 * Sedd rakt framifrån. viewBox 1200 × 700.
 */
import type { ReactNode } from "react";

const INK = "#1d1713";
const LW = 3;

/* ------------------------------------------------------------------ */
/*  Var agenterna står och var lediga agenter hänger                    */
/* ------------------------------------------------------------------ */

/** Arbetsplats (fötterna) per agent. Bakre raden står framför väggen, främre raden ute på golvet. */
export const STORE_STATION: Record<string, [number, number]> = {
  "competitor-analyst": [128, 528],
  "market-analyst": [304, 530],
  strategist: [446, 530],
  "chief-of-staff": [640, 436], // bakom disken – huvud och axlar syns ovanför
  "code-analyst": [784, 532],
  "code-reviewer": [856, 532],
  "security-auditor": [954, 530],
  "bug-hunter": [1052, 532],
  "test-writer": [1140, 532],
  implementer: [140, 676],
  designer: [318, 676],
  "feature-ideator": [990, 676],
  "ux-auditor": [1112, 676],
};

/** Platser i soffhörnan för lediga agenter (fylls i ordning). */
export const STORE_LOUNGE: [number, number][] = [
  [522, 652], [582, 652], [642, 652], [700, 652],
  [452, 664], [770, 670], [862, 662],
  [424, 694], [508, 696], [592, 696], [676, 696], [760, 696], [842, 694],
];

/* ------------------------------------------------------------------ */
/*  Kokande linjer: tre filter med olika brus, växlas några gånger/sek   */
/* ------------------------------------------------------------------ */

export function StoreDefs() {
  return (
    <defs>
      {[0, 1, 2].map((i) => (
        <filter key={i} id={`boil-${i}`} x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="1" seed={i * 7 + 3} />
          <feDisplacementMap in="SourceGraphic" scale="2.4" />
        </filter>
      ))}
      <pattern id="s-tiles" width="60" height="30" patternUnits="userSpaceOnUse">
        <rect width="60" height="30" fill="#d8cfb4" />
        <rect width="30" height="15" fill="#8fa3a6" />
        <rect x="30" y="15" width="30" height="15" fill="#8fa3a6" />
      </pattern>
      <pattern id="s-wall" width="40" height="40" patternUnits="userSpaceOnUse">
        <rect width="40" height="40" fill="#d6b066" />
        <rect width="8" height="40" fill="#cba25a" />
        <circle cx="26" cy="20" r="2" fill="#cba25a" />
      </pattern>
    </defs>
  );
}

/* ------------------------------------------------------------------ */
/*  Rummet                                                              */
/* ------------------------------------------------------------------ */

type Lit = (ids: string[]) => boolean;

export function StoreRoom({ night, working, pending, onOpenInbox }: { night: boolean; working: Lit; pending: number; onOpenInbox: () => void }) {
  return (
    <g>
      {/* Tak, vägg, golv */}
      <rect width={1200} height={700} fill="url(#s-wall)" />
      <rect width={1200} height={44} fill="#6b4f3a" stroke={INK} strokeWidth={LW} />
      <rect y={470} width={1200} height={230} fill="url(#s-tiles)" />
      <rect y={462} width={1200} height={14} fill="#7a5a3c" stroke={INK} strokeWidth={LW} />
      {/* Taklampor */}
      {[200, 600, 1000].map((x) => (
        <g key={x}>
          <line x1={x} y1={44} x2={x} y2={70} stroke={INK} strokeWidth={2.4} />
          <path d={`M${x - 26} 92 Q${x} 62 ${x + 26} 92 Z`} fill="#3f6b5a" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          <ellipse cx={x} cy={93} rx={10} ry={4} fill={night ? "#fff2b0" : "#f6e7b5"} stroke={INK} strokeWidth={2} />
          {night && <path d={`M${x - 20} 96 L${x - 90} 470 L${x + 90} 470 L${x + 20} 96 Z`} fill="#fff2b0" opacity={0.08} />}
        </g>
      ))}

      <ShopWindow x={22} y={86} night={night} watching={working(["competitor-analyst"])} />
      <ChartBoard x={246} y={150} active={working(["market-analyst"])} />
      <Whiteboard x={378} y={120} active={working(["strategist"])} />
      <Shelves x={748} y={70} />
      <CodeDesk x={742} y={380} active={working(["code-analyst", "code-reviewer"])} />
      <ServerRack x={914} y={190} active={working(["security-auditor"])} />
      <Workbench x={998} y={370} active={working(["bug-hunter", "test-writer"])} />
      <Posters night={night} />

      {/* Golvet: fristående saker */}
      <AssemblyTable x={140} y={642} active={working(["implementer"])} />
      <Easel x={318} y={646} active={working(["designer"])} />
      <IdeaBoard x={990} y={644} active={working(["feature-ideator"])} />
      <DeviceStand x={1112} y={646} active={working(["ux-auditor"])} />
      <Lounge />
      <InboxTray x={706} y={384} count={pending} onClick={onOpenInbox} />
    </g>
  );
}

/** Diskens framsida ritas EFTER figurerna så att stabschefen står bakom den. */
export function CounterFront({ night }: { night: boolean }) {
  return (
    <g>
      <rect x={520} y={392} width={232} height={80} fill="#b5533c" stroke={INK} strokeWidth={LW} />
      <rect x={510} y={380} width={252} height={16} fill="#e8d9b5" stroke={INK} strokeWidth={LW} />
      <path d="M540 410 H732 M540 440 H732" stroke="#8f3f2c" strokeWidth={3} />
      <rect x={598} y={406} width={76} height={26} rx={4} fill="#1d1713" />
      <text x={636} y={424} textAnchor="middle" fontSize={12} fontWeight={800} fill={night ? "#d9363e" : "#7cd44a"} style={{ fontFamily: "var(--font-mono)" }}>
        {night ? "STÄNGT" : "ÖPPET"}
      </text>
      {/* Kassaapparat */}
      <g transform="translate(548 380)">
        <path d="M0 0 L4 -26 L40 -26 L44 0 Z" fill="#8a8f98" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
        <rect x={8} y={-38} width={28} height={13} fill="#2a2f36" stroke={INK} strokeWidth={2.4} />
        <text x={22} y={-28} textAnchor="middle" fontSize={9} fill="#7cd44a" style={{ fontFamily: "var(--font-mono)" }}>
          kr
        </text>
        <path d="M10 -18 H34 M10 -10 H34" stroke={INK} strokeWidth={2} strokeDasharray="4 3" />
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/*  Delar                                                               */
/* ------------------------------------------------------------------ */

function Frame({ x, y, w, h, fill, children }: { x: number; y: number; w: number; h: number; fill: string; children?: ReactNode }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={fill} stroke={INK} strokeWidth={LW} />
      {children}
    </g>
  );
}

function Label({ x, y, children, rot = 0 }: { x: number; y: number; children: string; rot?: number }) {
  const w = children.length * 7.4 + 16;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2} y={-11} width={w} height={20} fill="#f4ecd4" stroke={INK} strokeWidth={2.2} />
      <text textAnchor="middle" y={4} fontSize={11.5} fontWeight={800} fill={INK}>
        {children}
      </text>
    </g>
  );
}

function ShopWindow({ x, y, night, watching }: { x: number; y: number; night: boolean; watching: boolean }) {
  const sky = night ? "#22304d" : "#9fd3e6";
  return (
    <g>
      <Frame x={x} y={y} w={212} h={280} fill={sky} />
      {night && [30, 80, 150, 180].map((sx, i) => <circle key={i} cx={x + sx} cy={y + 20 + (i % 2) * 22} r={1.6} fill="#fff" />)}
      <circle cx={x + 170} cy={y + 48} r={18} fill={night ? "#efe6c4" : "#f6d35b"} stroke={INK} strokeWidth={2.4} />
      {/* Gatan utanför */}
      <path d={`M${x} ${y + 200} L${x + 40} ${y + 200} L${x + 40} ${y + 140} L${x + 70} ${y + 118} L${x + 100} ${y + 140} L${x + 100} ${y + 200} L${x + 130} ${y + 200} L${x + 130} ${y + 160} L${x + 190} ${y + 160} L${x + 190} ${y + 200} L${x + 212} ${y + 200} L${x + 212} ${y + 280} L${x} ${y + 280} Z`} fill={night ? "#3a3f55" : "#b7a58a"} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <rect x={x + 56} y={y + 158} width={14} height={14} fill={night ? "#f2c04a" : "#5a6f8f"} stroke={INK} strokeWidth={2} />
      <rect x={x + 150} y={y + 172} width={14} height={14} fill={night ? "#f2c04a" : "#5a6f8f"} stroke={INK} strokeWidth={2} />
      <rect x={x} y={y + 236} width={212} height={44} fill={night ? "#2c2f3a" : "#6f6a60"} />
      {/* Fönsterkors och spegelvänd skylt */}
      <path d={`M${x + 106} ${y} V${y + 280} M${x} ${y + 140} H${x + 212}`} stroke="#7a5a3c" strokeWidth={8} />
      <path d={`M${x + 106} ${y} V${y + 280} M${x} ${y + 140} H${x + 212}`} stroke={INK} strokeWidth={1.4} />
      <text x={x + 106} y={y + 96} textAnchor="middle" fontSize={22} fontWeight={900} fill="#b8312f" opacity={0.85} transform={`scale(-1 1) translate(${-2 * (x + 106)} 0)`} style={{ letterSpacing: 2 }}>
        PC SERVICE
      </text>
      <rect x={x - 8} y={y + 280} width={228} height={12} fill="#7a5a3c" stroke={INK} strokeWidth={LW} />
      {watching && <path d={`M${x + 120} ${y + 210} L${x + 30} ${y + 150} L${x + 60} ${y + 230} Z`} fill="#fff" opacity={0.18} />}
      <Label x={x + 106} y={y + 312}>Utkiken</Label>
    </g>
  );
}

function ChartBoard({ x, y, active }: { x: number; y: number; active: boolean }) {
  return (
    <g>
      <Frame x={x} y={y} w={118} h={150} fill="#c89a5e" />
      <rect x={x + 10} y={y + 12} width={46} height={38} fill="#fbf7ea" stroke={INK} strokeWidth={2} transform={`rotate(-4 ${x + 33} ${y + 31})`} />
      <path d={`M${x + 16} ${y + 44} V${y + 34} M${x + 26} ${y + 44} V${y + 26} M${x + 36} ${y + 44} V${y + 30} M${x + 46} ${y + 44} V${y + 20}`} stroke="#2f6fa8" strokeWidth={5} />
      <rect x={x + 62} y={y + 16} width={46} height={44} fill="#fbf7ea" stroke={INK} strokeWidth={2} transform={`rotate(5 ${x + 85} ${y + 38})`} />
      <path d={`M${x + 68} ${y + 52} L${x + 80} ${y + 40} L${x + 90} ${y + 46} L${x + 104} ${y + 24}`} stroke={active ? "#d9363e" : "#3f6b5a"} strokeWidth={3} fill="none" />
      <circle cx={x + 40} cy={y + 96} r={24} fill="#fbf7ea" stroke={INK} strokeWidth={2} />
      <path d={`M${x + 40} ${y + 96} L${x + 40} ${y + 72} A24 24 0 0 1 ${x + 62} ${y + 104} Z`} fill="#e3c34a" stroke={INK} strokeWidth={2} />
      <rect x={x + 72} y={y + 80} width={36} height={52} fill="#f6d35b" stroke={INK} strokeWidth={2} transform={`rotate(-6 ${x + 90} ${y + 106})`} />
      {[x + 33, x + 85, x + 90].map((px, i) => <circle key={i} cx={px} cy={y + [14, 18, 84][i]} r={3} fill="#d9363e" stroke={INK} strokeWidth={1.2} />)}
      <Label x={x + 59} y={y + 172}>Marknaden</Label>
    </g>
  );
}

function Whiteboard({ x, y, active }: { x: number; y: number; active: boolean }) {
  return (
    <g>
      <Frame x={x} y={y} w={132} h={150} fill="#f6f4ec" />
      <rect x={x} y={y + 150} width={132} height={8} fill="#9aa1ab" stroke={INK} strokeWidth={2.4} />
      <circle cx={x + 30} cy={y + 40} r={14} fill="none" stroke="#2f6fa8" strokeWidth={3} />
      <path d={`M${x + 44} ${y + 44} Q${x + 70} ${y + 70} ${x + 96} ${y + 38} M${x + 90} ${y + 34} L${x + 96} ${y + 38} L${x + 92} ${y + 46}`} stroke="#d9363e" strokeWidth={3} fill="none" />
      <path d={`M${x + 20} ${y + 92} l8 8 m0 -8 l-8 8 M${x + 60} ${y + 96} l8 8 m0 -8 l-8 8 M${x + 98} ${y + 90} a6 6 0 1 0 0.1 0`} stroke={INK} strokeWidth={2.4} fill="none" />
      <path d={`M${x + 18} ${y + 124} H${x + 112}`} stroke={active ? "#d9363e" : "#3f6b5a"} strokeWidth={3} strokeDasharray="8 6" />
      <Label x={x + 66} y={y + 180}>Planen</Label>
    </g>
  );
}

function Shelves({ x, y }: { x: number; y: number }) {
  const boxes = ["#b8312f", "#2f6fa8", "#3f6b5a", "#e3c34a", "#6b4a8c", "#d9733a"];
  return (
    <g>
      {[0, 1].map((row) => (
        <g key={row}>
          <rect x={x} y={y + 52 + row * 64} width={152} height={9} fill="#7a5a3c" stroke={INK} strokeWidth={LW} />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={x + 6 + i * 36} y={y + 16 + row * 64} width={30} height={36} fill={boxes[(i + row * 2) % 6]} stroke={INK} strokeWidth={2.4} />
              <text x={x + 21 + i * 36} y={y + 38 + row * 64} textAnchor="middle" fontSize={9} fontWeight={800} fill="#fbf7ea">
                {["GPU", "CPU", "RAM", "SSD"][(i + row) % 4]}
              </text>
            </g>
          ))}
        </g>
      ))}
    </g>
  );
}

function Crt({ x, y, on, text }: { x: number; y: number; on: boolean; text: string }) {
  return (
    <g>
      <rect x={x} y={y} width={56} height={46} rx={6} fill="#d7cfb8" stroke={INK} strokeWidth={LW} />
      <rect x={x + 6} y={y + 6} width={44} height={32} rx={4} fill={on ? "#16301f" : "#2a2f36"} stroke={INK} strokeWidth={2} />
      {on && (
        <text x={x + 10} y={y + 20} fontSize={7} fill="#7cd44a" style={{ fontFamily: "var(--font-mono)" }}>
          <tspan x={x + 10}>{text}</tspan>
          <tspan x={x + 10} dy={9} className="hq-twinkle">
            _
          </tspan>
        </text>
      )}
      <rect x={x + 18} y={y + 46} width={20} height={8} fill="#b9b19a" stroke={INK} strokeWidth={2} />
    </g>
  );
}

function CodeDesk({ x, y, active }: { x: number; y: number; active: boolean }) {
  return (
    <g>
      <Crt x={x + 14} y={y - 46} on={active} text="if (x)" />
      <Crt x={x + 86} y={y - 46} on={active} text="git log" />
      <rect x={x} y={y + 8} width={160} height={12} fill="#9c7a4e" stroke={INK} strokeWidth={LW} />
      <path d={`M${x + 10} ${y + 20} V${y + 84} M${x + 150} ${y + 20} V${y + 84}`} stroke={INK} strokeWidth={6} />
      <rect x={x + 40} y={y + 22} width={34} height={8} fill="#cfc6ae" stroke={INK} strokeWidth={2} />
      <Label x={x + 80} y={y - 66}>Kodhörnan</Label>
    </g>
  );
}

function ServerRack({ x, y, active }: { x: number; y: number; active: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={78} height={276} fill="#4b5563" stroke={INK} strokeWidth={LW} />
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i}>
          <rect x={x + 8} y={y + 14 + i * 32} width={62} height={22} fill="#2f3640" stroke={INK} strokeWidth={2} />
          <circle cx={x + 18} cy={y + 25 + i * 32} r={3} fill={i % 3 === 0 && active ? "#d9363e" : "#7cd44a"} className={active ? "hq-twinkle" : undefined} style={{ animationDelay: `${i * 0.2}s` }} />
          <path d={`M${x + 28} ${y + 25 + i * 32} H${x + 62}`} stroke="#6b7280" strokeWidth={2} strokeDasharray="3 3" />
        </g>
      ))}
      <g transform={`translate(${x + 39} ${y - 18})`}>
        <path d="M-9 0 V-8 Q-9 -16 0 -16 Q9 -16 9 -8 V0" fill="none" stroke={INK} strokeWidth={3.4} />
        <rect x={-13} y={-2} width={26} height={20} rx={3} fill="#e3c34a" stroke={INK} strokeWidth={LW} />
      </g>
      <Label x={x + 39} y={y - 46}>Valvet</Label>
    </g>
  );
}

function Workbench({ x, y, active }: { x: number; y: number; active: boolean }) {
  return (
    <g>
      {/* Lampa */}
      <path d={`M${x + 172} ${y + 10} L${x + 172} ${y - 120} L${x + 112} ${y - 150}`} stroke={INK} strokeWidth={4} fill="none" />
      <path d={`M${x + 96} ${y - 160} L${x + 128} ${y - 144} L${x + 112} ${y - 128} Z`} fill="#3f6b5a" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      {active && <path d={`M${x + 112} ${y - 136} L${x + 40} ${y + 6} L${x + 150} ${y + 6} Z`} fill="#fff2b0" opacity={0.25} />}
      {/* Öppen dator */}
      <rect x={x + 30} y={y - 84} width={70} height={92} fill="#5a5f6b" stroke={INK} strokeWidth={LW} />
      <rect x={x + 38} y={y - 76} width={54} height={76} fill="#2a2f36" stroke={INK} strokeWidth={2} />
      <rect x={x + 44} y={y - 66} width={40} height={10} fill="#3f6b5a" stroke={INK} strokeWidth={1.6} />
      <rect x={x + 44} y={y - 48} width={22} height={22} fill="#9aa1ab" stroke={INK} strokeWidth={1.6} />
      <circle cx={x + 77} cy={y - 18} r={7} fill="#2f3640" stroke={INK} strokeWidth={1.6} className={active ? "toon-fan" : undefined} />
      {active && <path d={`M${x + 100} ${y - 70} l8 -6 l-2 8 l8 -4`} stroke="#e3c34a" strokeWidth={2.4} fill="none" />}
      <path d={`M${x + 118} ${y + 6} l14 -12 l6 6 l-14 12 Z`} fill="#9aa1ab" stroke={INK} strokeWidth={2} />
      {/* Bänken */}
      <rect x={x} y={y + 8} width={190} height={14} fill="#9c7a4e" stroke={INK} strokeWidth={LW} />
      <path d={`M${x + 12} ${y + 22} V${y + 92} M${x + 178} ${y + 22} V${y + 92}`} stroke={INK} strokeWidth={6} />
      <rect x={x + 20} y={y + 52} width={150} height={10} fill="#8a6a48" stroke={INK} strokeWidth={2.4} />
      <Label x={x + 70} y={y - 104}>Verkstaden</Label>
    </g>
  );
}

function Posters({ night }: { night: boolean }) {
  return (
    <g>
      <g transform="translate(560 120) rotate(-3)">
        <rect width={110} height={150} fill="#2f6fa8" stroke={INK} strokeWidth={LW} />
        <circle cx={55} cy={62} r={30} fill="#e3c34a" stroke={INK} strokeWidth={2.4} />
        <path d="M40 62 L50 72 L72 50" stroke={INK} strokeWidth={5} fill="none" />
        <text x={55} y={124} textAnchor="middle" fontSize={13} fontWeight={900} fill="#fbf7ea">
          VI FIXAR
        </text>
        <text x={55} y={140} textAnchor="middle" fontSize={11} fontWeight={700} fill="#fbf7ea">
          DIN DATOR
        </text>
      </g>
      <g transform="translate(686 150)">
        <circle r={22} fill="#fbf7ea" stroke={INK} strokeWidth={LW} />
        <path d={night ? "M0 0 L0 -14 M0 0 L9 6" : "M0 0 L0 -15 M0 0 L-10 4"} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
      </g>
    </g>
  );
}

function AssemblyTable({ x, y, active }: { x: number; y: number; active: boolean }) {
  return (
    <g>
      <rect x={x - 96} y={y - 12} width={192} height={14} fill="#9c7a4e" stroke={INK} strokeWidth={LW} />
      <path d={`M${x - 84} ${y + 2} V${y + 36} M${x + 84} ${y + 2} V${y + 36}`} stroke={INK} strokeWidth={6} />
      {/* Halvbyggd dator */}
      <rect x={x + 18} y={y - 76} width={56} height={64} fill="#4b5563" stroke={INK} strokeWidth={LW} />
      <rect x={x + 26} y={y - 68} width={40} height={30} fill="#2a2f36" stroke={INK} strokeWidth={2} />
      {active && <path d={`M${x + 30} ${y - 54} H${x + 62}`} stroke="#7cd44a" strokeWidth={3} className="hq-twinkle" />}
      <rect x={x - 70} y={y - 30} width={40} height={18} fill="#b8312f" stroke={INK} strokeWidth={2.4} />
      <text x={x - 50} y={y - 17} textAnchor="middle" fontSize={8} fontWeight={800} fill="#fbf7ea">
        GPU
      </text>
      <circle cx={x - 12} cy={y - 18} r={5} fill="#9aa1ab" stroke={INK} strokeWidth={1.8} />
      <Label x={x} y={y + 52}>Byggbänken</Label>
    </g>
  );
}

function Easel({ x, y, active }: { x: number; y: number; active: boolean }) {
  return (
    <g>
      <path d={`M${x - 30} ${y + 34} L${x} ${y - 96} L${x + 30} ${y + 34} M${x} ${y - 96} L${x + 8} ${y + 34}`} stroke="#7a5a3c" strokeWidth={6} fill="none" />
      <path d={`M${x - 30} ${y + 34} L${x} ${y - 96} L${x + 30} ${y + 34}`} stroke={INK} strokeWidth={1.4} fill="none" />
      <rect x={x - 40} y={y - 82} width={80} height={62} fill="#fbf7ea" stroke={INK} strokeWidth={LW} />
      <rect x={x - 34} y={y - 76} width={22} height={50} fill="#d9363e" />
      <rect x={x - 10} y={y - 76} width={22} height={50} fill="#2f6fa8" />
      <rect x={x + 14} y={y - 76} width={20} height={50} fill={active ? "#e3c34a" : "#d8cfb4"} />
      <rect x={x - 46} y={y - 20} width={92} height={7} fill="#7a5a3c" stroke={INK} strokeWidth={2.4} />
      <Label x={x} y={y + 52}>Ateljén</Label>
    </g>
  );
}

function IdeaBoard({ x, y, active }: { x: number; y: number; active: boolean }) {
  const notes = ["#f6d35b", "#f2a3b8", "#9fd3e6", "#b9e0a5", "#f6d35b", "#f2a3b8"];
  return (
    <g>
      <path d={`M${x - 46} ${y + 34} V${y - 100} M${x + 46} ${y + 34} V${y - 100}`} stroke={INK} strokeWidth={5} />
      <rect x={x - 56} y={y - 104} width={112} height={86} fill="#c89a5e" stroke={INK} strokeWidth={LW} />
      {notes.map((c, i) => (
        <rect key={i} x={x - 48 + (i % 3) * 34} y={y - 96 + Math.floor(i / 3) * 38} width={28} height={28} fill={c} stroke={INK} strokeWidth={2} transform={`rotate(${(i % 2 ? 6 : -5)} ${x - 34 + (i % 3) * 34} ${y - 82 + Math.floor(i / 3) * 38})`} />
      ))}
      {active && <text x={x + 40} y={y - 108} fontSize={22} fontWeight={900} fill="#d9363e">!</text>}
      <Label x={x} y={y + 52}>Idéväggen</Label>
    </g>
  );
}

function DeviceStand({ x, y, active }: { x: number; y: number; active: boolean }) {
  return (
    <g>
      <rect x={x - 6} y={y - 40} width={12} height={74} fill="#6b7280" stroke={INK} strokeWidth={2.4} />
      <rect x={x - 42} y={y + 30} width={84} height={8} fill="#6b7280" stroke={INK} strokeWidth={2.4} />
      <rect x={x - 46} y={y - 92} width={60} height={46} rx={4} fill="#2a2f36" stroke={INK} strokeWidth={LW} />
      <rect x={x - 41} y={y - 87} width={50} height={36} rx={2} fill={active ? "#9fd3e6" : "#3a4250"} />
      <rect x={x + 18} y={y - 96} width={24} height={44} rx={4} fill="#2a2f36" stroke={INK} strokeWidth={LW} />
      <rect x={x + 21} y={y - 92} width={18} height={34} rx={2} fill={active ? "#f6d35b" : "#3a4250"} />
      <Label x={x} y={y + 52}>Testlabbet</Label>
    </g>
  );
}

function Lounge() {
  return (
    <g>
      {/* Matta */}
      <ellipse cx={610} cy={676} rx={250} ry={34} fill="#8a4a5a" stroke={INK} strokeWidth={LW} />
      <ellipse cx={610} cy={676} rx={220} ry={24} fill="none" stroke="#b56a7a" strokeWidth={4} strokeDasharray="10 8" />
      {/* Soffa sedd framifrån */}
      <rect x={490} y={588} width={240} height={44} rx={10} fill="#6d8f5a" stroke={INK} strokeWidth={LW} />
      <rect x={498} y={626} width={224} height={30} rx={6} fill="#7fa36a" stroke={INK} strokeWidth={LW} />
      <rect x={474} y={604} width={30} height={56} rx={8} fill="#6d8f5a" stroke={INK} strokeWidth={LW} />
      <rect x={716} y={604} width={30} height={56} rx={8} fill="#6d8f5a" stroke={INK} strokeWidth={LW} />
      <path d="M570 630 V654 M650 630 V654" stroke={INK} strokeWidth={2} />
      {/* Kaffebryggare på ett litet bord */}
      <rect x={772} y={606} width={70} height={10} fill="#9c7a4e" stroke={INK} strokeWidth={LW} />
      <path d="M780 616 V660 M834 616 V660" stroke={INK} strokeWidth={5} />
      <rect x={786} y={560} width={40} height={46} rx={4} fill="#9aa1ab" stroke={INK} strokeWidth={LW} />
      <rect x={794} y={584} width={22} height={18} rx={3} fill="#5a3a24" stroke={INK} strokeWidth={2} />
      <path d="M800 556 q4 -10 0 -18 M810 556 q4 -10 0 -18" stroke="#9aa1ab" strokeWidth={2.4} fill="none" className="hq-smoke" />
      {/* Arkadmaskin */}
      <g transform="translate(404 520)">
        <path d="M-28 100 L-28 -78 L-20 -88 L20 -88 L28 -78 L28 100 Z" fill="#3a4f8f" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
        <rect x={-24} y={-86} width={48} height={14} fill="#d9363e" stroke={INK} strokeWidth={2.4} />
        <text x={0} y={-75} textAnchor="middle" fontSize={9} fontWeight={900} fill="#fbf7ea">ARKAD</text>
        <rect x={-20} y={-66} width={40} height={32} fill="#16301f" stroke={INK} strokeWidth={2.4} />
        <circle cx={-8} cy={-50} r={3} fill="#e3c34a" className="hq-twinkle" />
        <circle cx={8} cy={-44} r={3} fill="#d9363e" className="hq-twinkle" style={{ animationDelay: "0.6s" }} />
        <rect x={-22} y={-22} width={44} height={10} fill="#2a2f36" stroke={INK} strokeWidth={2} />
        <circle cx={-8} cy={-17} r={3} fill="#d9363e" stroke={INK} strokeWidth={1.4} />
        <circle cx={8} cy={-17} r={3} fill="#e3c34a" stroke={INK} strokeWidth={1.4} />
      </g>
      <Label x={610} y={572}>Fikahörnan</Label>
    </g>
  );
}

function InboxTray({ x, y, count, onClick }: { x: number; y: number; count: number; onClick: () => void }) {
  return (
    <g onClick={onClick} className="cursor-pointer" role="button" aria-label={`Inkorgen: ${count} förslag väntar`}>
      {Array.from({ length: Math.min(count, 6) }).map((_, i) => (
        <rect key={i} x={x - 2 + (i % 2) * 3} y={y - 12 - i * 4} width={36} height={14} fill="#fbf7ea" stroke={INK} strokeWidth={1.8} transform={`rotate(${i % 2 ? 4 : -3} ${x + 16} ${y - 6 - i * 4})`} />
      ))}
      <path d={`M${x - 6} ${y - 6} L${x - 6} ${y + 2} L${x + 40} ${y + 2} L${x + 40} ${y - 6}`} fill="none" stroke={INK} strokeWidth={LW} />
      <rect x={x - 6} y={y - 6} width={46} height={8} fill="#8a6a48" stroke={INK} strokeWidth={2.4} />
      {count > 0 && (
        <g transform={`translate(${x + 44} ${y - 40})`}>
          <circle r={12} fill="#d9363e" stroke={INK} strokeWidth={2.4} />
          <text textAnchor="middle" y={4.5} fontSize={13} fontWeight={900} fill="#fbf7ea">
            {count}
          </text>
        </g>
      )}
    </g>
  );
}
