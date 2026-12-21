import { ExternalLink, Moon, Sun, SunMoon } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { AGENTS, agentName } from "../lib/agents";
import { agentMode, latestByAgent, type Mode } from "../lib/activity";
import type { Activity, HqData } from "../lib/types";
import type { HqActions } from "../lib/useHq";
import { Gogo } from "../components/Gogo";
import { RunForm } from "../components/RunForm";
import { Card, SectionTitle, timeAgo } from "../components/ui";

/* ------------------------------------------------------------------ */
/*  Byns karta (viewBox 1200 × 700)                                    */
/* ------------------------------------------------------------------ */

const W = 1200;
const H = 700;
const FIRE = { x: 600, y: 575 };

/** Arbetsplats (fötternas position) per agent. */
const STATION: Record<string, [number, number]> = {
  "chief-of-staff": [560, 262],
  implementer: [398, 272],
  strategist: [808, 280],
  "competitor-analyst": [1080, 304],
  "market-analyst": [1012, 308],
  "bug-hunter": [118, 456],
  "security-auditor": [178, 462],
  "test-writer": [238, 456],
  "code-analyst": [298, 462],
  "code-reviewer": [362, 448],
  designer: [902, 510],
  "feature-ideator": [966, 516],
  "ux-auditor": [1030, 510],
};

const CODE_TEAM = ["bug-hunter", "security-auditor", "test-writer", "code-analyst", "code-reviewer"];
const STUDIO_TEAM = ["designer", "feature-ideator", "ux-auditor"];
const TOWER_TEAM = ["competitor-analyst", "market-analyst"];

const TREES: [number, number, number][] = [
  [60, 250, 1], [110, 200, 0.85], [40, 360, 0.9], [470, 120, 0.8], [720, 110, 0.75], [900, 120, 0.85],
  [1160, 200, 0.9], [1150, 420, 1], [1120, 600, 0.9], [760, 650, 0.8], [330, 640, 0.85], [470, 430, 0.7],
  [1170, 330, 0.75], [20, 520, 0.8], [880, 640, 0.7],
];

const STARS = Array.from({ length: 38 }, (_, i) => [((i * 337) % 1180) + 10, ((i * 191) % 260) + 10, (i % 3) + 1] as const);

type Sky = "auto" | "day" | "night";

/* ------------------------------------------------------------------ */

export function World({
  data,
  repos,
  actions,
  pending,
  onOpenInbox,
}: {
  data: HqData;
  repos: string[];
  actions: HqActions;
  pending: number;
  onOpenInbox: () => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [sky, setSky] = useState<Sky>("auto");
  const latest = useMemo(() => latestByAgent(data.activities), [data.activities]);

  const hour = new Date().getHours();
  const night = sky === "night" || (sky === "auto" && (hour >= 21 || hour < 6));

  const modes = new Map<string, Mode>(AGENTS.map((a) => [a.id, agentMode(latest.get(a.id))]));
  const working = AGENTS.filter((a) => modes.get(a.id) === "working");
  const idle = AGENTS.filter((a) => modes.get(a.id) === "idle");
  const anyWorking = (ids: string[]) => ids.some((id) => modes.get(id) === "working");

  // Lediga agenter sitter runt lägerelden.
  const seat = new Map<string, [number, number]>();
  idle.forEach((a, i) => {
    const angle = (i / Math.max(idle.length, 1)) * Math.PI * 2 + Math.PI / 2 + 0.3;
    seat.set(a.id, [FIRE.x + Math.cos(angle) * 178, FIRE.y + Math.sin(angle) * 62]);
  });

  const figures = AGENTS.map((a) => {
    const mode = modes.get(a.id)!;
    const [x, y] = mode === "idle" ? seat.get(a.id)! : STATION[a.id];
    return { id: a.id, mode, x, y, activity: latest.get(a.id) };
  }).sort((p, q) => p.y - q.y);

  const sel = selected ? figures.find((f) => f.id === selected) : undefined;
  const lit = (ids: string[]) => night || anyWorking(ids);

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
      <div className="overflow-hidden rounded-2xl ring-1 ring-ink-800">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full select-none"
          role="img"
          aria-label={`Agentbyn: ${working.length} agenter jobbar, ${idle.length} vilar vid lägerelden`}
          style={{ fontFamily: "var(--font-sans)" }}
        >
          <defs>
            <linearGradient id="hq-grass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a6d68a" />
              <stop offset="1" stopColor="#7fbf6a" />
            </linearGradient>
            <radialGradient id="hq-fireglow">
              <stop offset="0" stopColor="#ffb347" stopOpacity="0.75" />
              <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
            </radialGradient>
            <pattern id="hq-dots" width="34" height="34" patternUnits="userSpaceOnUse">
              <circle cx="6" cy="8" r="1.6" fill="#6aa955" opacity="0.5" />
              <circle cx="24" cy="25" r="1.3" fill="#6aa955" opacity="0.45" />
            </pattern>
          </defs>

          {/* Mark */}
          <rect width={W} height={H} fill="url(#hq-grass)" />
          <rect width={W} height={H} fill="url(#hq-dots)" />

          {/* Stigar till lägerelden */}
          <g stroke="#ecdcb0" strokeWidth={26} strokeLinecap="round" fill="none" opacity={0.95}>
            <path d={`M${FIRE.x} ${FIRE.y} Q 520 380 600 230`} />
            <path d={`M${FIRE.x} ${FIRE.y} Q 360 520 240 440`} />
            <path d={`M${FIRE.x} ${FIRE.y} Q 820 560 960 490`} />
            <path d={`M600 240 Q 700 260 805 260`} />
            <path d={`M805 260 Q 940 270 1045 285`} />
            <path d={`M600 240 Q 500 260 400 255`} />
          </g>

          {/* Damm */}
          <ellipse cx={175} cy={618} rx={115} ry={42} fill="#7cc4e4" stroke="#5aa6c8" strokeWidth={3} />
          <path d="M120 612 q12 -6 24 0 M190 628 q12 -6 24 0" stroke="#d7f1fb" strokeWidth={2.4} fill="none" strokeLinecap="round" />
          <g transform="translate(230 600)">
            <ellipse rx={13} ry={7} fill="#4fa36b" />
            <circle cx={-5} cy={-3} r={2} fill="#f7f0a6" />
          </g>

          {/* Träd */}
          {TREES.map(([x, y, s], i) => (
            <Tree key={i} x={x} y={y} s={s} />
          ))}

          {/* Byggnader */}
          <Workshop x={215} y={405} lit={lit(CODE_TEAM)} smoking={anyWorking(CODE_TEAM)} />
          <TownHall x={600} y={215} lit={night || anyWorking(["chief-of-staff"])} />
          <Construction x={398} y={232} busy={anyWorking(["implementer"])} />
          <Tent x={808} y={238} lit={night || anyWorking(["strategist"])} />
          <Tower x={1048} y={268} lit={lit(TOWER_TEAM)} />
          <Studio x={966} y={462} lit={lit(STUDIO_TEAM)} />
          <Mailbox x={716} y={226} count={pending} onClick={onOpenInbox} />

          {/* Lägereld */}
          <Campfire x={FIRE.x} y={FIRE.y} />

          {/* Natt */}
          {night && (
            <g pointerEvents="none">
              <rect width={W} height={H} fill="#0d1838" opacity={0.48} />
              {STARS.map(([x, y, r], i) => (
                <circle key={i} cx={x} cy={y} r={r * 0.7} fill="#fff" className="hq-twinkle" style={{ animationDelay: `${(i % 7) * 0.4}s` }} />
              ))}
              <circle cx={FIRE.x} cy={FIRE.y - 10} r={210} fill="url(#hq-fireglow)" />
            </g>
          )}

          {/* Figurer */}
          {figures.map((f) => (
            <g
              key={f.id}
              style={{ transform: `translate(${f.x}px, ${f.y}px)`, transition: "transform 2.4s cubic-bezier(.45,.05,.35,1)" }}
              onClick={() => setSelected(f.id === selected ? null : f.id)}
              className="cursor-pointer"
              role="button"
              aria-label={`${agentName(f.id)}: ${modeLabel(f.mode)}`}
            >
              {selected === f.id && <ellipse cx={0} cy={1} rx={24} ry={7} fill="none" stroke="#fff" strokeWidth={2.5} strokeDasharray="5 4" className="hq-spin" />}
              <Gogo id={f.id} mode={f.mode} scale={1.15} />
              {f.mode === "idle" && (
                <text x={10} y={-58} fontSize={14} fontWeight={700} fill="#ffffffcc" className="hq-zzz">
                  z
                </text>
              )}
              {f.mode === "done" && <Badge>✓</Badge>}
              {f.mode === "failed" && <Smoke />}
            </g>
          ))}

          {/* Pratbubblor överst */}
          {figures
            .filter((f) => f.mode === "working" || f.mode === "failed")
            .map((f) => (
              <Bubble
                key={`b-${f.id}`}
                x={f.x}
                y={f.y - 74}
                text={f.mode === "failed" ? "Aj! Något gick fel…" : (f.activity?.lines.at(-1)?.text ?? "Startar…")}
                tone={f.mode === "failed" ? "bad" : "normal"}
              />
            ))}

          {/* Moln */}
          <g pointerEvents="none" opacity={night ? 0.25 : 0.9}>
            <Cloud y={70} delay={0} />
            <Cloud y={140} delay={-45} scale={0.7} />
          </g>
        </svg>
      </div>

      <aside className="space-y-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <SectionTitle>Byn</SectionTitle>
            <button
              onClick={() => setSky(sky === "auto" ? "day" : sky === "day" ? "night" : "auto")}
              className="mb-3 inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[11px] text-ink-500 ring-1 ring-ink-700 hover:text-ink-300"
              title="Växla dag/natt"
            >
              {sky === "auto" ? <SunMoon size={12} /> : sky === "day" ? <Sun size={12} /> : <Moon size={12} />}
              {sky === "auto" ? "auto" : sky === "day" ? "dag" : "natt"}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat value={working.length} label="jobbar" accent="text-signal" />
            <Stat value={idle.length} label="vilar" />
            <Stat value={pending} label="brev" accent={pending ? "text-amber" : undefined} />
          </div>
          <p className="mt-3 text-xs text-ink-500">Klicka på en figur för att se vad den gör. Brevlådan vid rådhuset tar dig till Inkorgen.</p>
        </Card>

        {sel ? (
          <AgentPanel id={sel.id} mode={sel.mode} activity={sel.activity} repos={repos} actions={actions} onClose={() => setSelected(null)} />
        ) : (
          <Card className="p-4">
            <SectionTitle>Jobbar just nu</SectionTitle>
            {working.length === 0 ? (
              <p className="text-sm text-ink-500">Alla vilar vid lägerelden. 🔥</p>
            ) : (
              <ul className="space-y-3">
                {working.map((a) => (
                  <li key={a.id}>
                    <button onClick={() => setSelected(a.id)} className="flex w-full items-start gap-3 text-left">
                      <Mini id={a.id} mode="working" />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium">{a.name}</span>
                        <span className="block truncate font-mono text-[11px] text-signal">{latest.get(a.id)?.lines.at(-1)?.text}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sidopanel                                                           */
/* ------------------------------------------------------------------ */

function modeLabel(m: Mode) {
  return { working: "jobbar", done: "klar", failed: "misslyckades", idle: "vilar" }[m];
}

function Stat({ value, label, accent }: { value: number; label: string; accent?: string }) {
  return (
    <div className="rounded-lg bg-ink-850 py-2">
      <div className={`text-2xl font-semibold tabular-nums ${accent ?? ""}`}>{value}</div>
      <div className="font-mono text-[10px] uppercase tracking-widest text-ink-500">{label}</div>
    </div>
  );
}

function Mini({ id, mode, size = 44 }: { id: string; mode: Mode; size?: number }) {
  return (
    <svg viewBox="-30 -66 60 72" width={size} height={size * 1.2} className="shrink-0" aria-hidden>
      <Gogo id={id} mode={mode} />
    </svg>
  );
}

function AgentPanel({
  id,
  mode,
  activity,
  repos,
  actions,
  onClose,
}: {
  id: string;
  mode: Mode;
  activity?: Activity;
  repos: string[];
  actions: HqActions;
  onClose: () => void;
}) {
  const def = AGENTS.find((a) => a.id === id)!;
  const tone = { working: "text-signal", done: "text-emerald-400", failed: "text-alert", idle: "text-ink-500" }[mode];
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-[#9fd385]/90 px-1 pt-1">
          <Mini id={id} mode={mode} size={64} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">{def.name}</h3>
          <p className="text-xs text-ink-500">{def.role}</p>
          <p className={`mt-1 font-mono text-[11px] uppercase tracking-wide ${tone}`}>{modeLabel(mode)}</p>
        </div>
        <button onClick={onClose} className="text-ink-500 hover:text-ink-100" aria-label="Stäng">
          ✕
        </button>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-ink-500">
          <span>Senaste körningen</span>
          {activity && (
            <a href={`https://github.com/${activity.repo}/actions/runs/${activity.runId}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-ink-300">
              {timeAgo(activity.updatedAt)} <ExternalLink size={10} />
            </a>
          )}
        </div>
        {activity ? (
          <ol className="space-y-1.5 rounded-lg bg-ink-850 p-3">
            {activity.lines.slice(-6).map((l, i) => (
              <li key={i} className="flex gap-2 text-xs">
                <span className="w-9 shrink-0 font-mono text-ink-500">{l.time}</span>
                <span className="text-ink-300">{l.text}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-ink-500">Har inte kört än.</p>
        )}
      </div>

      <p className="mt-3 font-mono text-[11px] text-ink-500">Schema: {def.schedule}</p>

      {def.dispatchable && mode !== "working" && (
        <div className="mt-4 border-t border-ink-800 pt-4">
          <RunForm agentId={id} repos={repos} actions={actions} />
        </div>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  Kartdelar                                                           */
/* ------------------------------------------------------------------ */

function Sign({ x, y, children }: { x: number; y: number; children: string }) {
  const w = children.length * 7.4 + 18;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-11} width={w} height={20} rx={4} fill="#f6e7c1" stroke="#8a5a35" strokeWidth={2} />
      <text textAnchor="middle" y={4} fontSize={12} fontWeight={700} fill="#5b3a22">
        {children}
      </text>
    </g>
  );
}

function Window({ x, y, lit, w = 18, h = 18 }: { x: number; y: number; lit: boolean; w?: number; h?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={3} fill={lit ? "#ffe08a" : "#bfe3f2"} stroke="#6b4a2e" strokeWidth={2} className={lit ? "hq-glow" : undefined} />
      <path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}`} stroke="#6b4a2e" strokeWidth={1.4} />
    </g>
  );
}

function Tree({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={22} ry={6} fill="#000" opacity={0.12} />
      <rect x={-4} y={-14} width={8} height={18} rx={2} fill="#8a5a35" />
      <circle cx={0} cy={-32} r={22} fill="#5fa24f" />
      <circle cx={-10} cy={-24} r={14} fill="#6db45c" />
      <circle cx={9} cy={-40} r={10} fill="#7cc46a" />
    </g>
  );
}

function Workshop({ x, y, lit, smoking }: { x: number; y: number; lit: boolean; smoking: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={4} rx={118} ry={12} fill="#000" opacity={0.12} />
      <rect x={60} y={-132} width={18} height={40} fill="#8b6b55" stroke="#5b4636" strokeWidth={2} />
      {smoking && (
        <g fill="#ffffffcc">
          <circle cx={69} cy={-140} r={7} className="hq-smoke" />
          <circle cx={69} cy={-140} r={6} className="hq-smoke" style={{ animationDelay: "0.9s" }} />
          <circle cx={69} cy={-140} r={5} className="hq-smoke" style={{ animationDelay: "1.8s" }} />
        </g>
      )}
      <rect x={-105} y={-95} width={210} height={95} rx={4} fill="#d9b38c" stroke="#7a5233" strokeWidth={3} />
      <path d="M-118 -92 L0 -150 L118 -92 Z" fill="#5b7fa3" stroke="#3b5674" strokeWidth={3} strokeLinejoin="round" />
      <rect x={-24} y={-52} width={48} height={52} rx={3} fill="#8a5a35" stroke="#5b3a22" strokeWidth={2} />
      <path d="M-24 -40 H24 M-24 -26 H24 M-24 -12 H24" stroke="#6b4428" strokeWidth={1.4} />
      <Window x={-88} y={-72} lit={lit} w={28} h={22} />
      <Window x={60} y={-72} lit={lit} w={28} h={22} />
      <g transform="translate(-60 -8)">
        <rect x={-14} y={-10} width={28} height={10} rx={2} fill="#a0703f" />
        <rect x={-6} y={-16} width={12} height={6} rx={1} fill="#7a8290" />
      </g>
      <Sign x={0} y={-112}>Verkstaden</Sign>
    </g>
  );
}

function TownHall({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={4} rx={108} ry={11} fill="#000" opacity={0.12} />
      <rect x={-95} y={-92} width={190} height={92} rx={4} fill="#f3e3c3" stroke="#8a6a46" strokeWidth={3} />
      <path d="M-108 -88 L0 -138 L108 -88 Z" fill="#c0504d" stroke="#8c3532" strokeWidth={3} strokeLinejoin="round" />
      <rect x={-14} y={-168} width={28} height={34} fill="#f3e3c3" stroke="#8a6a46" strokeWidth={2.5} />
      <path d="M-20 -166 L0 -186 L20 -166 Z" fill="#c0504d" stroke="#8c3532" strokeWidth={2.5} strokeLinejoin="round" />
      <circle cx={0} cy={-151} r={9} fill="#fff" stroke="#8a6a46" strokeWidth={2} />
      <path d="M0 -151 V-157 M0 -151 H5" stroke="#3a2a1a" strokeWidth={1.6} strokeLinecap="round" />
      {[-70, -36, 36, 70].map((wx) => (
        <rect key={wx} x={wx - 4} y={-82} width={8} height={82} fill="#e8d4ad" />
      ))}
      <Window x={-60} y={-70} lit={lit} />
      <Window x={42} y={-70} lit={lit} />
      <path d="M-18 0 V-40 Q0 -56 18 -40 V0 Z" fill="#8a5a35" stroke="#5b3a22" strokeWidth={2} />
      <rect x={-100} y={-4} width={200} height={6} rx={2} fill="#d8c39a" />
      <Sign x={0} y={-108}>Rådhuset</Sign>
    </g>
  );
}

function Construction({ x, y, busy }: { x: number; y: number; busy: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={4} rx={70} ry={9} fill="#000" opacity={0.1} />
      <rect x={-48} y={-30} width={96} height={30} fill="#d97b4f" stroke="#8c4a2b" strokeWidth={2.5} />
      <path d="M-48 -20 H48 M-48 -10 H48 M-32 -30 V-20 M0 -30 V-20 M32 -30 V-20 M-16 -20 V-10 M16 -20 V-10 M-32 -10 V0 M0 -10 V0 M32 -10 V0" stroke="#8c4a2b" strokeWidth={1.4} />
      <g stroke="#a0703f" strokeWidth={4} strokeLinecap="round">
        <path d="M-55 0 V-80 M55 0 V-80 M-55 -40 H55 M-55 -80 H55 M-55 -40 L55 -80" />
      </g>
      <g className={busy ? "hq-crane" : undefined} style={{ transformOrigin: "70px -120px" }}>
        <path d="M70 0 V-120 M70 -120 H0 M70 -120 L95 -120" stroke="#f2b632" strokeWidth={5} strokeLinecap="round" />
        <line x1={10} y1={-120} x2={10} y2={-92} stroke="#333" strokeWidth={1.5} />
        <rect x={2} y={-92} width={16} height={10} fill="#d97b4f" stroke="#8c4a2b" strokeWidth={1.5} />
      </g>
      <Sign x={-10} y={-100}>Byggplatsen</Sign>
    </g>
  );
}

function Tent({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={4} rx={62} ry={9} fill="#000" opacity={0.12} />
      <path d="M-58 0 L0 -86 L58 0 Z" fill="#f4ede0" stroke="#8a6a46" strokeWidth={3} strokeLinejoin="round" />
      <path d="M-29 0 L0 -86 L29 0" fill="#9b7bea" opacity={0.85} />
      <path d="M-12 0 L0 -36 L12 0 Z" fill={lit ? "#ffd98a" : "#5a477f"} />
      <line x1={0} y1={-86} x2={0} y2={-112} stroke="#5b3a22" strokeWidth={2.5} />
      <path d="M0 -112 L22 -105 L0 -98 Z" fill="#e85d75" className="hq-flag" />
      <Sign x={0} y={22}>Strategitältet</Sign>
    </g>
  );
}

function Tower({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={4} rx={48} ry={9} fill="#000" opacity={0.12} />
      <path d="M-32 0 L-24 -150 L24 -150 L32 0 Z" fill="#cfc6b8" stroke="#776b5b" strokeWidth={3} strokeLinejoin="round" />
      <path d="M-30 -40 H30 M-28 -80 H28 M-26 -118 H26" stroke="#b3a898" strokeWidth={2} />
      <rect x={-36} y={-162} width={72} height={14} rx={2} fill="#a08f78" stroke="#6b5c48" strokeWidth={2.5} />
      <path d="M-34 -162 L0 -205 L34 -162 Z" fill="#3f7d6a" stroke="#285445" strokeWidth={3} strokeLinejoin="round" />
      <Window x={-9} y={-136} lit={lit} />
      <Window x={-9} y={-96} lit={lit} />
      <path d="M-12 0 V-28 Q0 -40 12 -28 V0 Z" fill="#8a5a35" stroke="#5b3a22" strokeWidth={2} />
      <line x1={0} y1={-205} x2={0} y2={-232} stroke="#5b3a22" strokeWidth={2.5} />
      <path d="M0 -232 L24 -225 L0 -218 Z" fill="#ffd166" className="hq-flag" />
      <g transform="translate(30 -150) rotate(-20)">
        <rect x={0} y={-4} width={22} height={7} rx={2} fill="#6b4f2e" />
        <circle cx={22} cy={-0.5} r={4} fill="#bfe9ff" stroke="#6b4f2e" strokeWidth={1.4} />
      </g>
      <Sign x={0} y={22}>Utkikstornet</Sign>
    </g>
  );
}

function Studio({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={4} rx={108} ry={11} fill="#000" opacity={0.12} />
      <rect x={-95} y={-88} width={190} height={88} rx={4} fill="#f7d6e0" stroke="#a0607a" strokeWidth={3} />
      <path d="M-108 -84 Q0 -150 108 -84 Z" fill="#7a5ca8" stroke="#55407a" strokeWidth={3} strokeLinejoin="round" />
      <Window x={-78} y={-66} lit={lit} w={36} h={26} />
      <Window x={42} y={-66} lit={lit} w={36} h={26} />
      <path d="M-16 0 V-44 Q0 -56 16 -44 V0 Z" fill="#a0607a" stroke="#6e3f53" strokeWidth={2} />
      <g transform="translate(-58 -18)">
        <ellipse rx={18} ry={11} fill="#fff6e3" stroke="#a0607a" strokeWidth={2} />
        <circle cx={-7} cy={-2} r={3} fill="#e85d75" />
        <circle cx={0} cy={-5} r={3} fill="#4aa3df" />
        <circle cx={7} cy={-1} r={3} fill="#ffd166" />
      </g>
      <Sign x={0} y={-102}>Studion</Sign>
    </g>
  );
}

function Mailbox({ x, y, count, onClick }: { x: number; y: number; count: number; onClick: () => void }) {
  return (
    <g transform={`translate(${x} ${y})`} onClick={onClick} className="cursor-pointer" role="button" aria-label={`Brevlådan: ${count} förslag väntar`}>
      <rect x={-3} y={-28} width={6} height={30} fill="#8a5a35" />
      <path d="M-16 -28 V-44 Q-16 -54 0 -54 Q16 -54 16 -44 V-28 Z" fill="#2f6fb3" stroke="#1d4a7a" strokeWidth={2.2} />
      <g className={count ? "hq-flag" : undefined} style={{ transformOrigin: "16px -40px" }}>
        <path d={count ? "M16 -40 V-66 H30 V-58 H19" : "M16 -40 H34"} stroke="#e8423f" strokeWidth={3.4} fill="none" strokeLinecap="round" />
      </g>
      {count > 0 && (
        <g transform="translate(-12 -62)">
          <circle r={11} fill="#ffc861" stroke="#9c6a00" strokeWidth={2} />
          <text textAnchor="middle" y={4} fontSize={12} fontWeight={800} fill="#3a2a00">
            {count}
          </text>
        </g>
      )}
    </g>
  );
}

function Campfire({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={70} fill="url(#hq-fireglow)" opacity={0.6} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i / 8) * Math.PI * 2;
        return <ellipse key={i} cx={Math.cos(a) * 26} cy={Math.sin(a) * 11 + 2} rx={7} ry={5} fill="#9aa1ab" stroke="#6b7280" strokeWidth={1.4} />;
      })}
      <path d="M-18 4 L18 -6 M-18 -6 L18 4" stroke="#7a4a26" strokeWidth={7} strokeLinecap="round" />
      <g>
        <path d="M-12 0 Q-14 -22 0 -40 Q14 -22 12 0 Z" fill="#ff6b35" className="hq-flame" />
        <path d="M-7 0 Q-8 -16 0 -28 Q8 -16 7 0 Z" fill="#ffb347" className="hq-flame" style={{ animationDelay: "0.2s" }} />
        <path d="M-3.5 0 Q-4 -8 0 -15 Q4 -8 3.5 0 Z" fill="#fff1a8" className="hq-flame" style={{ animationDelay: "0.4s" }} />
      </g>
    </g>
  );
}

function Cloud({ y, delay, scale = 1 }: { y: number; delay: number; scale?: number }) {
  return (
    <g className="hq-cloud" style={{ animationDelay: `${delay}s` }}>
      <g transform={`translate(0 ${y}) scale(${scale})`} fill="#ffffff">
        <ellipse cx={0} cy={0} rx={46} ry={18} />
        <ellipse cx={-26} cy={4} rx={26} ry={14} />
        <ellipse cx={28} cy={5} rx={28} ry={13} />
        <ellipse cx={6} cy={-12} rx={26} ry={16} />
      </g>
    </g>
  );
}

function Badge({ children }: { children: ReactNode }) {
  return (
    <g transform="translate(14 -66)">
     <g className="hq-pop">
      <circle r={10} fill="#34c38f" stroke="#fff" strokeWidth={2.5} />
      <text textAnchor="middle" y={4.5} fontSize={13} fontWeight={800} fill="#fff">
        {children}
      </text>
     </g>
    </g>
  );
}

function Smoke() {
  return (
    <g fill="#6b7280" opacity={0.7}>
      <circle cx={-6} cy={-56} r={6} className="hq-smoke" />
      <circle cx={4} cy={-60} r={5} className="hq-smoke" style={{ animationDelay: "0.7s" }} />
    </g>
  );
}

function Bubble({ x, y, text, tone }: { x: number; y: number; text: string; tone: "normal" | "bad" }) {
  const t = text.length > 42 ? `${text.slice(0, 40)}…` : text;
  const w = Math.min(290, t.length * 6.3 + 22);
  const bx = Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, x));
  return (
    <g transform={`translate(${bx} ${y})`} pointerEvents="none">
     <g className="hq-pop">
      <path d={`M${x - bx - 7} 12 L${x - bx} 24 L${x - bx + 7} 12 Z`} fill={tone === "bad" ? "#ffe3e3" : "#ffffff"} />
      <rect x={-w / 2} y={-14} width={w} height={28} rx={14} fill={tone === "bad" ? "#ffe3e3" : "#ffffff"} stroke={tone === "bad" ? "#e8423f" : "#2b2233"} strokeOpacity={0.25} strokeWidth={1.5} />
      <text textAnchor="middle" y={4.5} fontSize={11.5} fontWeight={600} fill="#2b2233">
        {t}
      </text>
     </g>
    </g>
  );
}
