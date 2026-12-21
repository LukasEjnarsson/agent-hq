import type { ReactNode } from "react";
import type { Mode } from "../lib/activity";

/**
 * Tecknade butiksanställda i 90-talsstil: platta färger, svarta konturer,
 * stora huvuden, små pupiller, tunna ben och stora skor. Egna påhittade figurer.
 * Koordinater: (0,0) är fötterna, figuren ritas uppåt (ca 90 px hög).
 */

const INK = "#1d1713";
const LW = 2.6;

type Build = "tall" | "short" | "wide" | "mid";
type Hair = "slick" | "tuft" | "messy" | "bald" | "bowl" | "spike";
type Hat = "none" | "hardhat" | "cap" | "beret" | "fedora" | "guard" | "captain" | "headphones" | "goggles";
type Prop = "none" | "clipboard" | "wrench" | "pen" | "net" | "flashlight" | "tube" | "lens" | "watch" | "pointer" | "binoculars" | "palette" | "bulb" | "mug";

type Spec = { build: Build; skin: string; shirt: string; pants: string; hair: Hair; hairColor: string; hat: Hat; prop: Prop; extra?: "glasses" | "bowtie" | "tie" | "badge" | "apron" | "coat" };

export const TOONS: Record<string, Spec> = {
  "chief-of-staff": { build: "tall", skin: "#f1c9a0", shirt: "#e9e2cf", pants: "#3c4a6b", hair: "slick", hairColor: "#3a2a1e", hat: "none", prop: "clipboard", extra: "bowtie" },
  implementer: { build: "wide", skin: "#d9a074", shirt: "#e07b39", pants: "#4f6a8c", hair: "bald", hairColor: "#000", hat: "hardhat", prop: "wrench", extra: "apron" },
  "code-reviewer": { build: "mid", skin: "#f4d3b0", shirt: "#7c9a6e", pants: "#5b4a3a", hair: "bowl", hairColor: "#8a5a2b", hat: "none", prop: "pen", extra: "glasses" },
  "bug-hunter": { build: "tall", skin: "#e8b98e", shirt: "#c9463d", pants: "#2f3e55", hair: "tuft", hairColor: "#d9a441", hat: "cap", prop: "net" },
  "security-auditor": { build: "wide", skin: "#b9805a", shirt: "#5a6f8f", pants: "#2c3544", hair: "bald", hairColor: "#000", hat: "guard", prop: "flashlight", extra: "badge" },
  "test-writer": { build: "mid", skin: "#f6dcc0", shirt: "#f2f0e8", pants: "#6a7b52", hair: "messy", hairColor: "#c2502e", hat: "goggles", prop: "tube", extra: "coat" },
  "code-analyst": { build: "short", skin: "#e9c19a", shirt: "#4d6b8a", pants: "#3b3b3b", hair: "spike", hairColor: "#2a2a2a", hat: "none", prop: "lens" },
  "ux-auditor": { build: "mid", skin: "#c98f62", shirt: "#e3c34a", pants: "#4a4a6a", hair: "tuft", hairColor: "#1f1f1f", hat: "headphones", prop: "watch" },
  "market-analyst": { build: "tall", skin: "#f0c9a6", shirt: "#d8d0b8", pants: "#5a5f3a", hair: "slick", hairColor: "#c9a24a", hat: "none", prop: "pointer", extra: "tie" },
  "competitor-analyst": { build: "mid", skin: "#e2b48c", shirt: "#a8874f", pants: "#4a3a2a", hair: "bald", hairColor: "#000", hat: "fedora", prop: "binoculars", extra: "coat" },
  strategist: { build: "short", skin: "#f3cfae", shirt: "#3f5a46", pants: "#2c2c2c", hair: "bald", hairColor: "#000", hat: "captain", prop: "pointer" },
  "feature-ideator": { build: "short", skin: "#f5d6b6", shirt: "#d16a8a", pants: "#3d5a6b", hair: "messy", hairColor: "#6b3a1e", hat: "none", prop: "bulb" },
  designer: { build: "mid", skin: "#e0a982", shirt: "#2f2f2f", pants: "#6b2f3f", hair: "bowl", hairColor: "#1a1a1a", hat: "beret", prop: "palette" },
};

const BUILD: Record<Build, { legH: number; bodyW: number; bodyH: number; head: number }> = {
  tall: { legH: 30, bodyW: 22, bodyH: 30, head: 15 },
  mid: { legH: 24, bodyW: 26, bodyH: 26, head: 16 },
  short: { legH: 18, bodyW: 26, bodyH: 24, head: 17 },
  wide: { legH: 20, bodyW: 36, bodyH: 28, head: 15 },
};

function Hairdo({ hair, color, hy, r }: { hair: Hair; color: string; hy: number; r: number }) {
  const s = { fill: color, stroke: INK, strokeWidth: LW, strokeLinejoin: "round" as const };
  switch (hair) {
    case "slick":
      return <path d={`M${-r} ${hy - 2} Q${-r} ${hy - r - 4} 0 ${hy - r - 3} Q${r + 2} ${hy - r - 3} ${r} ${hy - 4} Q${r * 0.2} ${hy - r * 0.6} ${-r} ${hy - 2} Z`} {...s} />;
    case "tuft":
      return <path d={`M-4 ${hy - r + 1} L-2 ${hy - r - 9} L1 ${hy - r} L4 ${hy - r - 8} L6 ${hy - r + 2}`} {...s} />;
    case "messy":
      return <path d={`M${-r - 2} ${hy - 2} L${-r + 2} ${hy - r - 4} L${-6} ${hy - r - 2} L${-2} ${hy - r - 9} L${3} ${hy - r - 3} L${8} ${hy - r - 8} L${r} ${hy - r} L${r + 3} ${hy - 4} Q0 ${hy - r * 0.5} ${-r - 2} ${hy - 2} Z`} {...s} />;
    case "bowl":
      return <path d={`M${-r - 1} ${hy + 1} Q${-r - 1} ${hy - r - 3} 0 ${hy - r - 3} Q${r + 1} ${hy - r - 3} ${r + 1} ${hy + 1} L${r - 3} ${hy - 4} L${-r + 3} ${hy - 4} Z`} {...s} />;
    case "spike":
      return <path d={`M${-r} ${hy - 3} L${-r + 2} ${hy - r - 6} L${-4} ${hy - r - 1} L0 ${hy - r - 10} L4 ${hy - r - 1} L${r - 2} ${hy - r - 6} L${r} ${hy - 3} Z`} {...s} />;
    default:
      return null;
  }
}

function Hat({ hat, hy, r }: { hat: Hat; hy: number; r: number }) {
  const s = { stroke: INK, strokeWidth: LW, strokeLinejoin: "round" as const };
  const top = hy - r;
  switch (hat) {
    case "hardhat":
      return (
        <g>
          <path d={`M${-r} ${hy - 3} Q${-r} ${top - 8} 0 ${top - 8} Q${r} ${top - 8} ${r} ${hy - 3} Z`} fill="#f2c230" {...s} />
          <rect x={-r - 5} y={hy - 5} width={2 * r + 10} height={5} rx={2} fill="#f2c230" {...s} />
        </g>
      );
    case "cap":
      return (
        <g>
          <path d={`M${-r} ${hy - 3} Q${-r} ${top - 5} 0 ${top - 5} Q${r} ${top - 5} ${r} ${hy - 3} Z`} fill="#2f6fa8" {...s} />
          <path d={`M${r - 4} ${hy - 4} L${r + 12} ${hy - 2} L${r} ${hy + 1} Z`} fill="#2f6fa8" {...s} />
        </g>
      );
    case "beret":
      return <ellipse cx={-3} cy={top + 1} rx={r + 2} ry={6} fill="#b8312f" transform={`rotate(-12 -3 ${top + 1})`} {...s} />;
    case "fedora":
      return (
        <g>
          <path d={`M${-r + 2} ${hy - 6} L${-r + 4} ${top - 8} Q0 ${top - 4} ${r - 4} ${top - 8} L${r - 2} ${hy - 6} Z`} fill="#6b5a44" {...s} />
          <path d={`M${-r - 9} ${hy - 5} Q0 ${hy - 10} ${r + 9} ${hy - 5} Q0 ${hy - 1} ${-r - 9} ${hy - 5} Z`} fill="#6b5a44" {...s} />
          <rect x={-r + 3} y={hy - 11} width={2 * r - 6} height={4} fill="#2a2a2a" />
        </g>
      );
    case "guard":
      return (
        <g>
          <path d={`M${-r} ${hy - 4} L${-r + 2} ${top - 4} L${r - 2} ${top - 4} L${r} ${hy - 4} Z`} fill="#2c3544" {...s} />
          <path d={`M${-r - 2} ${hy - 4} L${r + 8} ${hy - 4} L${r + 2} ${hy} L${-r} ${hy} Z`} fill="#1a1f29" {...s} />
          <circle cx={0} cy={top + 2} r={3} fill="#e3c34a" stroke={INK} strokeWidth={1.4} />
        </g>
      );
    case "captain":
      return (
        <g>
          <path d={`M${-r - 2} ${hy - 6} Q${-r} ${top - 6} 0 ${top - 7} Q${r} ${top - 6} ${r + 2} ${hy - 6} Z`} fill="#f2f0e8" {...s} />
          <path d={`M${-r} ${hy - 6} L${r + 10} ${hy - 6} L${r + 4} ${hy - 1} L${-r} ${hy - 1} Z`} fill="#1a1a1a" {...s} />
          <path d={`M-5 ${top - 1} L5 ${top - 1}`} stroke="#d9a441" strokeWidth={3} />
        </g>
      );
    case "headphones":
      return (
        <g>
          <path d={`M${-r - 1} ${hy} Q${-r - 1} ${top - 6} 0 ${top - 6} Q${r + 1} ${top - 6} ${r + 1} ${hy}`} fill="none" stroke={INK} strokeWidth={4} />
          <rect x={-r - 6} y={hy - 6} width={8} height={13} rx={3} fill="#d9363e" {...s} />
          <rect x={r - 2} y={hy - 6} width={8} height={13} rx={3} fill="#d9363e" {...s} />
        </g>
      );
    case "goggles":
      return (
        <g>
          <path d={`M${-r} ${top + 6} L${r} ${top + 6}`} stroke="#5a5a5a" strokeWidth={3} />
          <circle cx={-5} cy={top + 5} r={5} fill="#9fd3e6" {...s} />
          <circle cx={6} cy={top + 5} r={5} fill="#9fd3e6" {...s} />
        </g>
      );
    default:
      return null;
  }
}

function Face({ hy, mode, big }: { hy: number; mode: Mode; big: boolean }) {
  // Två olika stora ögon med små pupiller – typiskt 90-tal
  const ey = hy - 2;
  if (mode === "idle") {
    return (
      <g stroke={INK} strokeWidth={2} fill="none" strokeLinecap="round">
        <path d={`M-9 ${ey} q3 2 6 0`} />
        <path d={`M3 ${ey} q3.5 2 7 0`} />
        <path d={`M-4 ${hy + 7} q4 3 8 0`} />
      </g>
    );
  }
  const failed = mode === "failed";
  return (
    <g>
      <ellipse cx={-5.5} cy={ey} rx={5} ry={big ? 6.5 : 5.5} fill="#fff" stroke={INK} strokeWidth={2} />
      <ellipse cx={6} cy={ey - 1} rx={6} ry={big ? 7.5 : 6.5} fill="#fff" stroke={INK} strokeWidth={2} />
      {failed ? (
        <g stroke={INK} strokeWidth={1.4} fill="none">
          <path d={`M-7.5 ${ey - 1.5} a2 2 0 1 1 3 2`} />
          <path d={`M4 ${ey - 2.5} a2 2 0 1 1 3 2`} />
        </g>
      ) : (
        <>
          <circle cx={mode === "working" ? -4 : -5} cy={ey + 0.5} r={1.5} fill={INK} />
          <circle cx={mode === "working" ? 7.5 : 6} cy={ey - 0.5} r={1.5} fill={INK} />
        </>
      )}
      {mode === "working" && <path d={`M-10 ${ey - 8} L-2 ${ey - 6} M2 ${ey - 8} L11 ${ey - 10}`} stroke={INK} strokeWidth={2} strokeLinecap="round" />}
      {mode === "done" ? (
        <g>
          <path d={`M-8 ${hy + 6} Q1 ${hy + 16} 9 ${hy + 5} Z`} fill="#7a1f1f" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          <rect x={-2} y={hy + 5.5} width={5} height={4} fill="#fff" stroke={INK} strokeWidth={1.2} />
        </g>
      ) : failed ? (
        <path d={`M-6 ${hy + 11} Q0 ${hy + 5} 7 ${hy + 11}`} stroke={INK} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      ) : (
        <path d={`M-5 ${hy + 8} Q1 ${hy + 10} 7 ${hy + 7}`} stroke={INK} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      )}
      {mode === "working" && <path d={`M${13} ${hy - 6} q3 5 0 7 q-3 -2 0 -7 Z`} fill="#9fd3e6" stroke={INK} strokeWidth={1.2} />}
    </g>
  );
}

function PropItem({ prop, hx, hy, active }: { prop: Prop; hx: number; hy: number; active: boolean }) {
  const s = { stroke: INK, strokeWidth: 2.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const g = (children: ReactNode) => <g transform={`translate(${hx} ${hy})`}>{children}</g>;
  switch (prop) {
    case "clipboard":
      return g(<><rect x={-2} y={-16} width={14} height={18} rx={2} fill="#c99a5b" {...s} /><rect x={1} y={-13} width={8} height={12} fill="#fff" stroke={INK} strokeWidth={1} /></>);
    case "wrench":
      return g(<><path d="M0 0 L12 -16" stroke="#9aa1ab" strokeWidth={4} strokeLinecap="round" /><path d="M0 0 L12 -16" fill="none" {...s} strokeWidth={1.2} /><circle cx={13} cy={-18} r={5} fill="#9aa1ab" {...s} /></>);
    case "pen":
      return g(<path d="M0 0 L10 -14" stroke="#d9363e" strokeWidth={4} strokeLinecap="round" />);
    case "net":
      return g(<><path d="M0 0 L14 -40" {...s} strokeWidth={3} /><ellipse cx={17} cy={-47} rx={9} ry={7} fill="#ffffffaa" {...s} /></>);
    case "flashlight":
      return g(<><rect x={-2} y={-16} width={8} height={18} rx={2} fill="#3a3a3a" {...s} />{active && <path d="M2 -16 L-14 -44 L18 -44 Z" fill="#fff3a6" opacity={0.6} />}</>);
    case "tube":
      return g(<><rect x={-2} y={-18} width={7} height={18} rx={3.5} fill="#fff" {...s} /><rect x={-1} y={-8} width={5} height={7} rx={2.5} fill={active ? "#7cd44a" : "#b9e0a5"} /></>);
    case "lens":
      return g(<><path d="M0 0 L7 -8" {...s} strokeWidth={3.4} /><circle cx={11} cy={-13} r={7} fill="#cfeaf5" {...s} /></>);
    case "watch":
      return g(<><circle cx={4} cy={-6} r={7} fill="#fff" {...s} /><path d="M4 -6 L4 -10" stroke="#d9363e" strokeWidth={1.8} className={active ? "hq-tick" : undefined} /></>);
    case "pointer":
      return g(<path d="M0 0 L22 -26" stroke="#8a5a35" strokeWidth={3} strokeLinecap="round" />);
    case "binoculars":
      return g(<><rect x={-4} y={-10} width={8} height={11} rx={2} fill="#3a3a3a" {...s} /><rect x={5} y={-10} width={8} height={11} rx={2} fill="#3a3a3a" {...s} /></>);
    case "palette":
      return g(<><ellipse cx={6} cy={-6} rx={12} ry={8} fill="#d9b382" {...s} /><circle cx={2} cy={-9} r={2} fill="#d9363e" /><circle cx={8} cy={-10} r={2} fill="#2f6fa8" /><circle cx={12} cy={-5} r={2} fill="#e3c34a" /></>);
    case "mug":
      return g(<><rect x={-2} y={-10} width={10} height={11} rx={2} fill="#f2f0e8" {...s} /><path d="M8 -7 q5 1 0 6" fill="none" {...s} /></>);
    default:
      return null;
  }
}

export function Toon({ id, mode, scale = 1 }: { id: string; mode: Mode; scale?: number }) {
  const spec = TOONS[id] ?? TOONS["code-analyst"];
  const b = BUILD[spec.build];
  const active = mode === "working";
  const hipY = -b.legH;
  const shoulderY = hipY - b.bodyH;
  const hy = shoulderY - b.head + 2; // huvudets mitt
  const hw = b.bodyW / 2;
  const handX = hw + 9;
  const handY = hipY - 6;
  const bulb = spec.prop === "bulb";

  return (
    <g transform={`scale(${scale})`}>
      <ellipse cx={2} cy={2} rx={22} ry={5} fill="#000" opacity={0.22} />
      <g className={active ? "toon-bop" : undefined}>
        {/* Ben och stora skor */}
        <path d={`M-6 ${hipY} L-7 -4 M6 ${hipY} L7 -4`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <path d={`M-6 ${hipY} L-7 -4 M6 ${hipY} L7 -4`} stroke={spec.pants} strokeWidth={3.6} strokeLinecap="round" />
        <path d="M-16 0 Q-16 -7 -7 -7 L-3 -7 L-3 0 Z M16 0 Q16 -7 7 -7 L3 -7 L3 0 Z" fill="#2a2420" stroke={INK} strokeWidth={2} strokeLinejoin="round" />

        {/* Kropp */}
        <path
          d={`M${-hw} ${hipY} L${-hw + 2} ${shoulderY + 4} Q${-hw + 2} ${shoulderY} ${-hw + 7} ${shoulderY} L${hw - 7} ${shoulderY} Q${hw - 2} ${shoulderY} ${hw - 2} ${shoulderY + 4} L${hw} ${hipY} Z`}
          fill={spec.shirt}
          stroke={INK}
          strokeWidth={LW}
          strokeLinejoin="round"
        />
        {spec.extra === "apron" && <path d={`M${-hw + 6} ${shoulderY + 8} L${hw - 6} ${shoulderY + 8} L${hw - 4} ${hipY} L${-hw + 4} ${hipY} Z`} fill="#5b7fa3" stroke={INK} strokeWidth={2} />}
        {spec.extra === "coat" && <path d={`M${-hw - 2} ${hipY + 4} L${-hw + 1} ${shoulderY + 2} L-2 ${hipY + 2} Z M${hw + 2} ${hipY + 4} L${hw - 1} ${shoulderY + 2} L2 ${hipY + 2} Z`} fill={spec.hat === "goggles" ? "#fbfaf4" : "#8a6d3b"} stroke={INK} strokeWidth={2} />}
        {spec.extra === "tie" && <path d={`M0 ${shoulderY + 1} L-3 ${shoulderY + 6} L0 ${shoulderY + 20} L3 ${shoulderY + 6} Z`} fill="#b8312f" stroke={INK} strokeWidth={1.6} />}
        {spec.extra === "bowtie" && <path d={`M-7 ${shoulderY + 1} L0 ${shoulderY + 4} L-7 ${shoulderY + 8} Z M7 ${shoulderY + 1} L0 ${shoulderY + 4} L7 ${shoulderY + 8} Z`} fill="#b8312f" stroke={INK} strokeWidth={1.6} />}
        {spec.extra === "badge" && <path d={`M${-hw + 6} ${shoulderY + 7} l3 -2 l3 2 l-1 4 l-4 0 Z`} fill="#e3c34a" stroke={INK} strokeWidth={1.2} />}

        {/* Armar – den högra rör sig när figuren jobbar */}
        <path d={`M${-hw + 2} ${shoulderY + 5} Q${-hw - 8} ${hipY - 10} ${-hw - 5} ${hipY - 2}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <path d={`M${-hw + 2} ${shoulderY + 5} Q${-hw - 8} ${hipY - 10} ${-hw - 5} ${hipY - 2}`} fill="none" stroke={spec.skin} strokeWidth={2.8} strokeLinecap="round" />
        <g className={active ? "toon-arm" : undefined} style={{ transformOrigin: `${hw - 2}px ${shoulderY + 5}px` }}>
          <path d={`M${hw - 2} ${shoulderY + 5} Q${hw + 10} ${hipY - 12} ${handX} ${handY}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d={`M${hw - 2} ${shoulderY + 5} Q${hw + 10} ${hipY - 12} ${handX} ${handY}`} fill="none" stroke={spec.skin} strokeWidth={2.8} strokeLinecap="round" />
          {!bulb && <PropItem prop={spec.prop} hx={handX} hy={handY} active={active} />}
        </g>

        {/* Hals och huvud */}
        <rect x={-3} y={shoulderY - 5} width={6} height={7} fill={spec.skin} stroke={INK} strokeWidth={2} />
        <ellipse cx={0} cy={hy} rx={b.head} ry={b.head + 2} fill={spec.skin} stroke={INK} strokeWidth={LW} />
        <ellipse cx={-b.head + 1} cy={hy + 2} rx={3} ry={4} fill={spec.skin} stroke={INK} strokeWidth={2} />
        <Hairdo hair={spec.hair} color={spec.hairColor} hy={hy} r={b.head} />
        <Face hy={hy} mode={mode} big={spec.build !== "wide"} />
        {spec.extra === "glasses" && (
          <g fill="none" stroke={INK} strokeWidth={1.8}>
            <circle cx={-5.5} cy={hy - 2} r={6.5} />
            <circle cx={6} cy={hy - 3} r={7.5} />
          </g>
        )}
        <Hat hat={spec.hat} hy={hy} r={b.head} />
        {bulb && (
          <g transform={`translate(4 ${hy - b.head - 18})`} className={active ? "hq-bulb" : undefined}>
            {active && <circle r={12} fill="#ffe58a" opacity={0.5} />}
            <circle r={7} fill={active ? "#ffe066" : "#e9e4d4"} stroke={INK} strokeWidth={2} />
            <rect x={-3.5} y={6} width={7} height={5} fill="#9aa1ab" stroke={INK} strokeWidth={1.4} />
          </g>
        )}
      </g>
    </g>
  );
}
