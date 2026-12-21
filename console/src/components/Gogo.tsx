import { useId } from "react";
import type { Mode } from "../lib/activity";

const INK = "#17110c";

/**
 * Små samlarfigurer i Gogo's-stil. Varje agent har egen kroppsform, färg och pryl.
 * Koordinater: (0,0) är fötterna, figuren ritas uppåt (ca 50 px hög).
 */

type Shape = "bean" | "cube" | "dome" | "drop" | "pear" | "tri";

type Avatar = { color: string; shape: Shape };

export const AVATARS: Record<string, Avatar> = {
  "chief-of-staff": { color: "#f4b942", shape: "dome" },
  implementer: { color: "#ff8a3d", shape: "cube" },
  "code-reviewer": { color: "#5ec8e6", shape: "bean" },
  "bug-hunter": { color: "#e85d75", shape: "drop" },
  "security-auditor": { color: "#7d8ce8", shape: "cube" },
  "test-writer": { color: "#6fd08c", shape: "pear" },
  "code-analyst": { color: "#3fb6a8", shape: "tri" },
  "ux-auditor": { color: "#ffd166", shape: "bean" },
  "market-analyst": { color: "#9ad14b", shape: "dome" },
  "competitor-analyst": { color: "#ff6f59", shape: "pear" },
  strategist: { color: "#9b7bea", shape: "tri" },
  "feature-ideator": { color: "#ffb3c7", shape: "drop" },
  designer: { color: "#f06bd1", shape: "bean" },
};

// Ansiktets höjd och huvudets topp per form
const GEO: Record<Shape, { face: number; top: number }> = {
  bean: { face: -27, top: -45 },
  cube: { face: -24, top: -42 },
  dome: { face: -21, top: -42 },
  drop: { face: -16, top: -46 },
  pear: { face: -17, top: -44 },
  tri: { face: -13, top: -44 },
};

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, v + amt));
  const r = c(n >> 16), g = c((n >> 8) & 255), b = c(n & 255);
  return `rgb(${r},${g},${b})`;
}

function Body({ shape, fill, stroke }: { shape: Shape; fill: string; stroke: string }) {
  const p = { fill, stroke, strokeWidth: 2.6, strokeLinejoin: "round" as const };
  switch (shape) {
    case "bean":
      return <ellipse cx={0} cy={-24} rx={16} ry={21} {...p} />;
    case "cube":
      return <rect x={-15} y={-42} width={30} height={38} rx={9} {...p} />;
    case "dome":
      return <path d="M-17 -7 Q-17 -42 0 -42 Q17 -42 17 -7 Q17 -3 13 -3 L-13 -3 Q-17 -3 -17 -7Z" {...p} />;
    case "drop":
      return <path d="M0 -46 C10 -32 18 -24 18 -15 C18 -6 10 -2 0 -2 C-10 -2 -18 -6 -18 -15 C-18 -24 -10 -32 0 -46Z" {...p} />;
    case "pear":
      return (
        <path
          d="M0 -44 C9 -44 11 -36 10 -30 C18 -26 19 -16 17 -10 C15 -3 8 -2 0 -2 C-8 -2 -15 -3 -17 -10 C-19 -16 -18 -26 -10 -30 C-11 -36 -9 -44 0 -44Z"
          {...p}
        />
      );
    case "tri":
      return <path d="M0 -44 C4 -44 19 -12 19 -7 C19 -3 16 -2 12 -2 L-12 -2 C-16 -2 -19 -3 -19 -7 C-19 -12 -4 -44 0 -44Z" {...p} />;
  }
}

function Face({ y, mode }: { y: number; mode: Mode }) {
  const ink = "#2b2233";
  if (mode === "idle") {
    // sover
    return (
      <g stroke={ink} strokeWidth={1.6} fill="none" strokeLinecap="round">
        <path d={`M-8 ${y} Q-5.5 ${y + 2.2} -3 ${y}`} />
        <path d={`M3 ${y} Q5.5 ${y + 2.2} 8 ${y}`} />
        <circle cx={0} cy={y + 6} r={1.6} fill={ink} stroke="none" />
      </g>
    );
  }
  const sad = mode === "failed";
  return (
    <g>
      <ellipse cx={-5.5} cy={y} rx={2.3} ry={2.9} fill={ink} />
      <ellipse cx={5.5} cy={y} rx={2.3} ry={2.9} fill={ink} />
      <circle cx={-4.8} cy={y - 1} r={0.8} fill="#fff" />
      <circle cx={6.2} cy={y - 1} r={0.8} fill="#fff" />
      {sad ? (
        <>
          <path d={`M-9 ${y - 6} L-3 ${y - 4.5}`} stroke={ink} strokeWidth={1.4} strokeLinecap="round" />
          <path d={`M9 ${y - 6} L3 ${y - 4.5}`} stroke={ink} strokeWidth={1.4} strokeLinecap="round" />
          <path d={`M-4 ${y + 8} Q0 ${y + 4.5} 4 ${y + 8}`} stroke={ink} strokeWidth={1.6} fill="none" strokeLinecap="round" />
        </>
      ) : mode === "working" ? (
        <path d={`M-2.5 ${y + 6} L2.5 ${y + 6}`} stroke={ink} strokeWidth={1.6} strokeLinecap="round" />
      ) : (
        <>
          <path d={`M-4 ${y + 5} Q0 ${y + 9} 4 ${y + 5}`} stroke={ink} strokeWidth={1.6} fill="none" strokeLinecap="round" />
        </>
      )}
    </g>
  );
}

function Accessory({ id, top, face, active }: { id: string; top: number; face: number; active: boolean }) {
  const wood = "#8a5a35";
  switch (id) {
    case "bug-hunter": // håv
      return (
        <g>
          <line x1={14} y1={-18} x2={30} y2={-48} stroke={wood} strokeWidth={2.4} strokeLinecap="round" />
          <circle cx={33} cy={-54} r={8} fill="#ffffff55" stroke="#5b4636" strokeWidth={1.8} />
          <path d="M27 -54 L39 -54 M33 -60 L33 -48" stroke="#5b463666" strokeWidth={1} />
        </g>
      );
    case "security-auditor": // riddarhjälm + sköld
      return (
        <g>
          <path d={`M-14 ${top + 12} Q-14 ${top - 4} 0 ${top - 4} Q14 ${top - 4} 14 ${top + 12} Z`} fill="#c9d1dc" stroke="#6b7685" strokeWidth={1.4} />
          <rect x={-8} y={top + 5} width={16} height={2.4} rx={1.2} fill="#3a4250" />
          <path d={`M0 ${top - 4} L0 ${top - 11}`} stroke="#e85d75" strokeWidth={3} strokeLinecap="round" />
          <path d="M-27 -30 L-15 -30 L-15 -20 Q-15 -11 -21 -8 Q-27 -11 -27 -20 Z" fill="#4a5bd6" stroke="#2c3a99" strokeWidth={1.2} />
          <path d="M-21 -27 L-21 -12" stroke="#ffd166" strokeWidth={1.6} />
        </g>
      );
    case "test-writer": // provrör
      return (
        <g transform="translate(20 -30) rotate(20)">
          <rect x={-3.5} y={-12} width={7} height={22} rx={3.5} fill="#ffffffcc" stroke="#4d7a5b" strokeWidth={1.2} />
          <rect x={-3.5} y={0} width={7} height={10} rx={3.5} fill="#7cf2c4" />
          {active && <circle cx={0} cy={-16} r={2} fill="#7cf2c4" className="hq-bubble" />}
        </g>
      );
    case "code-analyst": // förstoringsglas
      return (
        <g>
          <line x1={20} y1={-18} x2={28} y2={-24} stroke={wood} strokeWidth={3} strokeLinecap="round" />
          <circle cx={31} cy={-29} r={7} fill="#bfe9ff88" stroke="#2f5d66" strokeWidth={2} />
        </g>
      );
    case "code-reviewer": // runda glasögon + röd penna
      return (
        <g>
          <circle cx={-5.5} cy={face} r={4.8} fill="none" stroke="#2b2233" strokeWidth={1.3} />
          <circle cx={5.5} cy={face} r={4.8} fill="none" stroke="#2b2233" strokeWidth={1.3} />
          <path d={`M-0.7 ${face} L0.7 ${face}`} stroke="#2b2233" strokeWidth={1.3} />
          <line x1={16} y1={-12} x2={26} y2={-30} stroke="#d9363e" strokeWidth={3.4} strokeLinecap="round" />
        </g>
      );
    case "implementer": // bygghjälm + hammare
      return (
        <g>
          <path d={`M-15 ${top + 3} Q-15 ${top - 10} 0 ${top - 10} Q15 ${top - 10} 15 ${top + 3} Z`} fill="#ffcf33" stroke="#b38900" strokeWidth={1.3} />
          <rect x={-18} y={top + 1} width={36} height={4} rx={2} fill="#ffcf33" stroke="#b38900" strokeWidth={1.2} />
          <g transform="translate(20 -22)">
            <g className={active ? "hq-hammer" : undefined} style={active ? undefined : { transform: "rotate(-30deg)", transformBox: "fill-box", transformOrigin: "50% 100%" }}>
              <line x1={0} y1={0} x2={0} y2={-18} stroke={wood} strokeWidth={3} strokeLinecap="round" />
              <rect x={-6} y={-23} width={12} height={6} rx={1.5} fill="#7a8290" />
            </g>
          </g>
        </g>
      );
    case "chief-of-staff": // hög hatt + skrivplatta
      return (
        <g>
          <rect x={-10} y={top - 15} width={20} height={16} rx={2} fill="#2b2233" />
          <rect x={-16} y={top - 1} width={32} height={4} rx={2} fill="#2b2233" />
          <rect x={-10} y={top - 5} width={20} height={3.5} fill="#e85d75" />
          <rect x={-29} y={-32} width={13} height={17} rx={2} fill="#f5e6c8" stroke="#8a5a35" strokeWidth={1.4} />
          <path d="M-26 -26 L-19 -26 M-26 -22 L-19 -22 M-26 -18 L-21 -18" stroke="#8a5a35" strokeWidth={1} />
        </g>
      );
    case "designer": // basker + pensel
      return (
        <g>
          <ellipse cx={-2} cy={top + 1} rx={15} ry={6} fill="#c1121f" transform={`rotate(-12 -2 ${top + 1})`} />
          <circle cx={-2} cy={top - 5} r={2} fill="#c1121f" />
          <g transform="translate(20 -22)">
            <g className={active ? "hq-wiggle" : undefined} style={active ? undefined : { transform: "rotate(25deg)", transformBox: "fill-box", transformOrigin: "50% 100%" }}>
              <line x1={0} y1={0} x2={0} y2={-18} stroke={wood} strokeWidth={2.4} strokeLinecap="round" />
              <path d="M-2.5 -18 Q0 -27 2.5 -18 Z" fill="#7cf2c4" />
            </g>
          </g>
        </g>
      );
    case "feature-ideator": // glödlampa
      return (
        <g transform={`translate(0 ${top - 14})`} className={active ? "hq-bulb" : undefined}>
          {active && <circle r={11} fill="#ffe58a" opacity={0.45} />}
          <circle r={6.5} fill={active ? "#ffe066" : "#e6e1d3"} stroke="#9c8a4a" strokeWidth={1.2} />
          <rect x={-3} y={6} width={6} height={4} rx={1} fill="#9aa1ab" />
        </g>
      );
    case "ux-auditor": // stoppur
      return (
        <g>
          <circle cx={25} cy={-24} r={7} fill="#fff" stroke="#3a4250" strokeWidth={1.8} />
          <rect x={23.5} y={-34} width={3} height={3.5} rx={1} fill="#3a4250" />
          <line x1={25} y1={-24} x2={25} y2={-28.5} stroke="#e85d75" strokeWidth={1.4} strokeLinecap="round" className={active ? "hq-tick" : undefined} />
        </g>
      );
    case "market-analyst": // skylt med stapeldiagram
      return (
        <g>
          <line x1={22} y1={-6} x2={22} y2={-40} stroke={wood} strokeWidth={2.4} strokeLinecap="round" />
          <rect x={12} y={-58} width={22} height={18} rx={2.5} fill="#fff8e6" stroke="#8a5a35" strokeWidth={1.4} />
          <rect x={15.5} y={-48} width={3.5} height={6} fill="#9ad14b" />
          <rect x={21} y={-52} width={3.5} height={10} fill="#4aa3df" />
          <rect x={26.5} y={-55} width={3.5} height={13} fill="#e85d75" />
        </g>
      );
    case "competitor-analyst": // kikare/tubkikare
      return (
        <g>
          <rect x={6} y={face - 4.5} width={20} height={7} rx={2} fill="#6b4f2e" transform={`rotate(-14 6 ${face})`} />
          <rect x={22} y={face - 9} width={7} height={9} rx={2} fill="#c9a227" transform={`rotate(-14 6 ${face})`} />
        </g>
      );
    case "strategist": // tvåkantig hatt + liten flagga
      return (
        <g>
          <path d={`M-19 ${top + 6} Q0 ${top - 16} 19 ${top + 6} Q0 ${top} -19 ${top + 6} Z`} fill="#2d2a5a" stroke="#1a183a" strokeWidth={1.2} />
          <circle cx={0} cy={top - 1} r={2.4} fill="#ffd166" />
          <line x1={-22} y1={-8} x2={-22} y2={-38} stroke={wood} strokeWidth={2} strokeLinecap="round" />
          <path d="M-22 -38 L-10 -34 L-22 -30 Z" fill="#e85d75" />
        </g>
      );
    default:
      return null;
  }
}

export function Gogo({ id, mode, scale = 1 }: { id: string; mode: Mode; scale?: number }) {
  const av = AVATARS[id] ?? { color: "#cccccc", shape: "bean" as Shape };
  const g = GEO[av.shape];
  const active = mode === "working";
  const clip = `gogo-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  return (
    <g transform={`scale(${scale})`}>
      <ellipse cx={2} cy={2} rx={18} ry={5} fill="#000" opacity={0.35} />
      <g className={active ? "hq-bounce" : mode === "idle" ? "hq-breathe" : undefined}>
        <defs>
          <clipPath id={clip}>
            <Body shape={av.shape} fill="#000" stroke="none" />
          </clipPath>
        </defs>
        <ellipse cx={-7} cy={-2} rx={5.5} ry={3.2} fill={shade(av.color, -60)} stroke={INK} strokeWidth={2} />
        <ellipse cx={7} cy={-2} rx={5.5} ry={3.2} fill={shade(av.color, -60)} stroke={INK} strokeWidth={2} />
        <Body shape={av.shape} fill={av.color} stroke="none" />
        {/* Skuggsida och plastglans */}
        <g clipPath={`url(#${clip})`}>
          <ellipse cx={20} cy={-18} rx={16} ry={34} fill={shade(av.color, -75)} opacity={0.55} />
          <ellipse cx={-22} cy={-24} rx={8} ry={30} fill="#fff" opacity={0.12} />
        </g>
        <Body shape={av.shape} fill="none" stroke={INK} />
        <ellipse cx={-7} cy={g.top + 12} rx={3.2} ry={7} fill="#fff" opacity={0.7} transform={`rotate(25 -7 ${g.top + 12})`} />
        <circle cx={-2} cy={g.top + 5} r={1.5} fill="#fff" opacity={0.85} />
        <Face y={g.face} mode={mode} />
        <Accessory id={id} top={g.top} face={g.face} active={active} />
      </g>
    </g>
  );
}
