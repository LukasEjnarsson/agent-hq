import { useId } from "react";
import type { Mode } from "../lib/activity";

/**
 * Noir-figurer: silhuetter med split-belysning (ljus vänstersida, svart högersida),
 * ögonslitsar och en tydlig siluett per agent. Rött används bara för status:
 * röda ögon = jobbar.
 * Koordinater: (0,0) är fötterna, figuren ritas uppåt (ca 70 px hög).
 */

export const BONE = "#cdc3a5";
export const BLACK = "#0a0a0a";
export const RED = "#d32f2f";

type Body = "hood" | "coat" | "brute" | "slim" | "cloak";
type Head = "none" | "tophat" | "horns" | "helm" | "bowler" | "beret" | "bicorne" | "mask" | "wide";
type Prop = "none" | "net" | "shield" | "vial" | "lens" | "hammer" | "ledger" | "brush" | "lantern" | "watch" | "chart" | "spyglass" | "flag" | "pen";

type Spec = { body: Body; head: Head; prop: Prop; scarf?: boolean };

export const NOIR: Record<string, Spec> = {
  "chief-of-staff": { body: "coat", head: "tophat", prop: "ledger", scarf: true },
  implementer: { body: "brute", head: "mask", prop: "hammer" },
  "code-reviewer": { body: "hood", head: "none", prop: "pen" },
  "bug-hunter": { body: "cloak", head: "wide", prop: "net" },
  "security-auditor": { body: "brute", head: "helm", prop: "shield" },
  "test-writer": { body: "slim", head: "mask", prop: "vial" },
  "code-analyst": { body: "hood", head: "none", prop: "lens" },
  "ux-auditor": { body: "slim", head: "bowler", prop: "watch" },
  "market-analyst": { body: "coat", head: "bowler", prop: "chart" },
  "competitor-analyst": { body: "cloak", head: "none", prop: "spyglass" },
  strategist: { body: "coat", head: "bicorne", prop: "flag", scarf: true },
  "feature-ideator": { body: "slim", head: "horns", prop: "lantern" },
  designer: { body: "hood", head: "beret", prop: "brush" },
};

// Kroppens kontur och var ögonen sitter
const BODY: Record<Body, { d: string; eye: number; top: number }> = {
  hood: { d: "M-17 0 L-16 -34 Q-15 -60 0 -68 Q15 -60 16 -34 L17 0 Z", eye: -46, top: -66 },
  coat: { d: "M-18 0 L-14 -40 L-11 -46 Q-11 -62 0 -62 Q11 -62 11 -46 L14 -40 L18 0 Z", eye: -52, top: -62 },
  brute: { d: "M-22 0 L-22 -36 Q-22 -46 -12 -48 L-12 -54 Q-12 -62 0 -62 Q12 -62 12 -54 L12 -48 Q22 -46 22 -36 L22 0 Z", eye: -55, top: -62 },
  slim: { d: "M-12 0 L-11 -44 Q-12 -64 0 -66 Q12 -64 11 -44 L12 0 Z", eye: -54, top: -66 },
  cloak: { d: "M-22 0 Q-20 -24 -14 -40 Q-14 -62 0 -66 Q14 -62 14 -40 Q20 -24 22 0 Z", eye: -50, top: -66 },
};

function Eyes({ y, mode }: { y: number; mode: Mode }) {
  if (mode === "failed") {
    return (
      <g stroke={RED} strokeWidth={2.4} strokeLinecap="round">
        <path d={`M-9 ${y - 3} L-3 ${y + 3} M-3 ${y - 3} L-9 ${y + 3}`} />
        <path d={`M3 ${y - 3} L9 ${y + 3} M9 ${y - 3} L3 ${y + 3}`} />
      </g>
    );
  }
  if (mode === "idle") {
    return <path d={`M-9 ${y + 1} L-3 ${y + 1} M3 ${y + 1} L9 ${y + 1}`} stroke="#77705e" strokeWidth={2.4} strokeLinecap="round" />;
  }
  const c = mode === "working" ? RED : "#f4efe0";
  return (
    <g className={mode === "working" ? "noir-eyes" : undefined}>
      {mode === "working" && <ellipse cx={0} cy={y} rx={14} ry={5} fill={RED} opacity={0.25} />}
      <path d={`M-11 ${y - 2} L-3 ${y + 1.5} M3 ${y + 1.5} L11 ${y - 2}`} stroke={c} strokeWidth={3.6} strokeLinecap="round" />
    </g>
  );
}

function Headgear({ head, top }: { head: Head; top: number }) {
  const s = { stroke: BLACK, strokeWidth: 2.4, strokeLinejoin: "round" as const };
  switch (head) {
    case "tophat":
      return (
        <g>
          <rect x={-10} y={top - 20} width={20} height={20} fill={BLACK} {...s} />
          <rect x={-17} y={top - 2} width={34} height={5} fill={BLACK} {...s} />
          <rect x={-10} y={top - 7} width={20} height={3} fill={BONE} />
        </g>
      );
    case "horns":
      return <path d={`M-9 ${top + 6} Q-20 ${top - 4} -16 ${top - 20} Q-12 ${top - 6} -3 ${top + 2} Z M9 ${top + 6} Q20 ${top - 4} 16 ${top - 20} Q12 ${top - 6} 3 ${top + 2} Z`} fill={BONE} {...s} />;
    case "helm":
      return (
        <g>
          <path d={`M-14 ${top + 18} L-14 ${top + 4} Q-14 ${top - 8} 0 ${top - 8} Q14 ${top - 8} 14 ${top + 4} L14 ${top + 18} Z`} fill={BONE} {...s} />
          <path d={`M0 ${top - 8} Q14 ${top - 8} 14 ${top + 4} L14 ${top + 18} L0 ${top + 18} Z`} fill={BLACK} />
          <rect x={-11} y={top + 6} width={22} height={4} fill={BLACK} />
          <path d={`M0 ${top - 8} L0 ${top - 18}`} stroke={BLACK} strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case "bowler":
      return (
        <g>
          <path d={`M-10 ${top + 2} Q-10 ${top - 14} 0 ${top - 14} Q10 ${top - 14} 10 ${top + 2} Z`} fill={BLACK} {...s} />
          <rect x={-15} y={top} width={30} height={4} rx={2} fill={BLACK} {...s} />
        </g>
      );
    case "beret":
      return <ellipse cx={-3} cy={top + 1} rx={15} ry={5.5} fill={BLACK} transform={`rotate(-14 -3 ${top + 1})`} {...s} />;
    case "bicorne":
      return (
        <g>
          <path d={`M-22 ${top + 6} Q0 ${top - 18} 22 ${top + 6} Q0 ${top} -22 ${top + 6} Z`} fill={BLACK} {...s} />
          <circle cx={0} cy={top - 2} r={2.6} fill={BONE} />
        </g>
      );
    case "wide":
      return (
        <g>
          <path d={`M-26 ${top + 10} Q0 ${top} 26 ${top + 10} Q0 ${top + 6} -26 ${top + 10} Z`} fill={BLACK} {...s} />
          <path d={`M-10 ${top + 6} Q-9 ${top - 8} 0 ${top - 9} Q9 ${top - 8} 10 ${top + 6} Z`} fill={BLACK} {...s} />
        </g>
      );
    case "mask":
      return null; // ritas i ansiktet
    default:
      return null;
  }
}

function Prop({ prop, active }: { prop: Prop; active: boolean }) {
  const s = { stroke: BLACK, strokeWidth: 2.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  switch (prop) {
    case "net":
      return (
        <g>
          <line x1={16} y1={-24} x2={32} y2={-58} stroke={BLACK} strokeWidth={3} strokeLinecap="round" />
          <circle cx={35} cy={-64} r={9} fill="none" stroke={BONE} strokeWidth={2.4} />
          <path d="M29 -64 H41 M35 -70 V-58" stroke={BONE} strokeWidth={1} opacity={0.6} />
        </g>
      );
    case "shield":
      return <path d="M-34 -40 L-18 -40 L-18 -26 Q-18 -14 -26 -10 Q-34 -14 -34 -26 Z" fill={BONE} {...s} />;
    case "vial":
      return (
        <g transform="translate(20 -34) rotate(18)">
          <rect x={-4} y={-14} width={8} height={24} rx={4} fill={BONE} {...s} />
          <rect x={-3} y={0} width={6} height={9} rx={3} fill={active ? RED : "#5a5a5a"} />
        </g>
      );
    case "lens":
      return (
        <g>
          <line x1={20} y1={-22} x2={28} y2={-30} stroke={BLACK} strokeWidth={3.4} strokeLinecap="round" />
          <circle cx={32} cy={-35} r={7.5} fill={BLACK} stroke={BONE} strokeWidth={2.4} />
        </g>
      );
    case "hammer":
      return (
        <g transform="translate(24 -26)">
          <g className={active ? "hq-hammer" : undefined} style={active ? undefined : { transform: "rotate(-25deg)", transformBox: "fill-box", transformOrigin: "50% 100%" }}>
            <line x1={0} y1={0} x2={0} y2={-22} stroke={BLACK} strokeWidth={3.4} strokeLinecap="round" />
            <rect x={-7} y={-28} width={14} height={7} fill={BONE} {...s} />
          </g>
        </g>
      );
    case "ledger":
      return (
        <g>
          <rect x={-32} y={-40} width={14} height={18} fill={BONE} {...s} />
          <path d="M-29 -34 H-21 M-29 -30 H-21" stroke={BLACK} strokeWidth={1.4} />
        </g>
      );
    case "brush":
      return (
        <g transform="translate(20 -28)">
          <g className={active ? "hq-wiggle" : undefined} style={active ? undefined : { transform: "rotate(20deg)", transformBox: "fill-box", transformOrigin: "50% 100%" }}>
            <line x1={0} y1={0} x2={0} y2={-22} stroke={BLACK} strokeWidth={2.8} strokeLinecap="round" />
            <path d="M-3 -22 Q0 -32 3 -22 Z" fill={active ? RED : BONE} {...s} />
          </g>
        </g>
      );
    case "lantern":
      return (
        <g transform="translate(24 -30)">
          <line x1={0} y1={-12} x2={0} y2={-18} stroke={BLACK} strokeWidth={2} />
          {active && <circle r={13} fill={RED} opacity={0.22} />}
          <rect x={-6} y={-12} width={12} height={16} rx={2} fill={active ? RED : "#3a3a3a"} {...s} />
          <path d="M-6 -4 H6" stroke={BLACK} strokeWidth={1.4} />
        </g>
      );
    case "watch":
      return (
        <g>
          <circle cx={25} cy={-30} r={7} fill={BONE} {...s} />
          <line x1={25} y1={-30} x2={25} y2={-35} stroke={active ? RED : BLACK} strokeWidth={1.8} className={active ? "hq-tick" : undefined} />
        </g>
      );
    case "chart":
      return (
        <g>
          <line x1={24} y1={-6} x2={24} y2={-44} stroke={BLACK} strokeWidth={3} strokeLinecap="round" />
          <rect x={13} y={-64} width={24} height={20} fill={BONE} {...s} />
          <path d="M17 -48 V-52 M23 -48 V-56 M29 -48 V-60" stroke={BLACK} strokeWidth={3} />
          <path d="M16 -52 L24 -57 L33 -61" stroke={active ? RED : BLACK} strokeWidth={1.6} fill="none" />
        </g>
      );
    case "spyglass":
      return (
        <g transform="translate(8 -50) rotate(-14)">
          <rect x={0} y={-4} width={24} height={8} fill={BLACK} stroke={BONE} strokeWidth={1.6} />
          <rect x={20} y={-6} width={8} height={12} fill={BONE} stroke={BLACK} strokeWidth={2} />
        </g>
      );
    case "flag":
      return (
        <g>
          <line x1={-24} y1={-4} x2={-24} y2={-60} stroke={BLACK} strokeWidth={2.6} strokeLinecap="round" />
          <path d="M-24 -60 L-8 -55 L-24 -50 Z" fill={active ? RED : BONE} stroke={BLACK} strokeWidth={1.8} />
        </g>
      );
    case "pen":
      return <line x1={18} y1={-16} x2={28} y2={-36} stroke={BONE} strokeWidth={3.4} strokeLinecap="round" />;
    default:
      return null;
  }
}

export function NoirFigure({ id, mode, scale = 1 }: { id: string; mode: Mode; scale?: number }) {
  const spec = NOIR[id] ?? { body: "hood" as Body, head: "none" as Head, prop: "none" as Prop };
  const b = BODY[spec.body];
  const clip = `noir-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const active = mode === "working";
  const dim = mode === "idle";
  return (
    <g transform={`scale(${scale})`}>
      <ellipse cx={4} cy={2} rx={22} ry={5} fill="#000" opacity={0.6} />
      <g className={active ? "noir-sway" : undefined} opacity={dim ? 0.82 : 1}>
        <defs>
          <clipPath id={clip}>
            <path d={b.d} />
          </clipPath>
        </defs>
        {/* Split-belysning: ljus vänstersida, svart högersida */}
        <path d={b.d} fill={BONE} />
        <g clipPath={`url(#${clip})`}>
          <rect x={-2} y={-90} width={40} height={92} fill={BLACK} />
          {spec.head === "mask" && <rect x={-16} y={b.eye - 9} width={32} height={16} fill={BLACK} />}
          {spec.scarf && <path d={`M-20 ${b.eye + 14} L20 ${b.eye + 18} L20 ${b.eye + 24} L-20 ${b.eye + 20} Z`} fill={active ? RED : "#7a1f1f"} />}
          {spec.body === "hood" && <path d={`M-11 ${b.eye - 4} Q0 ${b.eye - 16} 11 ${b.eye - 4} L10 ${b.eye + 8} Q0 ${b.eye + 12} -10 ${b.eye + 8} Z`} fill={BLACK} />}
        </g>
        <path d={b.d} fill="none" stroke={BLACK} strokeWidth={2.6} strokeLinejoin="round" />
        <Headgear head={spec.head} top={b.top} />
        <Eyes y={b.eye} mode={mode} />
        <Prop prop={spec.prop} active={active} />
      </g>
    </g>
  );
}
