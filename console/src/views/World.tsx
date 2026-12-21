import { ExternalLink, Moon, Sun, SunMoon } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AGENTS, agentName } from "../lib/agents";
import { agentMode, latestByAgent, type Mode } from "../lib/activity";
import type { Activity, HqData } from "../lib/types";
import type { HqActions } from "../lib/useHq";
import { NoirFigure } from "../components/NoirFigure";
import { Toon } from "../components/Toon";
import { CounterFront, STORE_LOUNGE, STORE_STATION, StoreDefs, StoreRoom } from "../components/store";
import { RunForm } from "../components/RunForm";
import { Card, SectionTitle, timeAgo } from "../components/ui";
import {
  Backdrop,
  Barrel,
  Bush,
  Campfire,
  Cloud,
  Construction,
  INK,
  Mailbox,
  Paths,
  Pond,
  SceneDefs,
  Studio,
  Tent,
  Tower,
  TownHall,
  Tree,
  Workshop,
} from "../components/village";

/* ------------------------------------------------------------------ */
/*  Byns karta (viewBox 1200 × 700)                                    */
/* ------------------------------------------------------------------ */

const W = 1200;
const H = 700;
const FIRE = { x: 600, y: 575 };

/** Arbetsplats (fötternas position) per agent. */
const STATION: Record<string, [number, number]> = {
  "chief-of-staff": [560, 262],
  implementer: [372, 282],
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
  [52, 300, 1.05], [120, 262, 0.9], [36, 420, 1.1], [470, 160, 0.75], [735, 158, 0.75],
  [1150, 420, 1.1], [1130, 610, 1.05], [790, 668, 0.95], [400, 672, 1], [478, 438, 0.8],
  [1175, 300, 0.9], [26, 560, 0.95], [880, 640, 0.85], [300, 268, 0.75],
];
const BUSHES: [number, number, number][] = [
  [96, 490, 1], [372, 405, 0.8], [1110, 470, 0.9], [700, 470, 0.7], [520, 640, 0.9], [1000, 610, 0.9], [258, 660, 0.85],
];

const STARS = Array.from({ length: 38 }, (_, i) => [((i * 337) % 1180) + 10, ((i * 191) % 260) + 10, (i % 3) + 1] as const);

type Sky = "auto" | "day" | "night";
type Scene = "store" | "village";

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
  const [scene, setScene] = useState<Scene>(() => {
    try {
      return (localStorage.getItem("agent-hq-scene") as Scene) || "store";
    } catch {
      return "store";
    }
  });
  const store = scene === "store";
  // "Kokande" linjer: byt mellan tre brusfilter några gånger i sekunden.
  const [boil, setBoil] = useState(0);
  useEffect(() => {
    if (!store) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setBoil((b) => (b + 1) % 3), 140);
    return () => clearInterval(id);
  }, [store]);
  const switchScene = (next: Scene) => {
    setScene(next);
    try {
      localStorage.setItem("agent-hq-scene", next);
    } catch {
      /* ignorera */
    }
  };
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
    seat.set(a.id, [FIRE.x + Math.cos(angle) * 205, FIRE.y + Math.sin(angle) * 70]);
  });

  // I butiken hänger lediga agenter i fikahörnan.
  const lounge = new Map<string, [number, number]>();
  idle.forEach((a, i) => lounge.set(a.id, STORE_LOUNGE[i % STORE_LOUNGE.length]));

  const figures = AGENTS.map((a) => {
    const mode = modes.get(a.id)!;
    const [x, y] = store
      ? mode === "idle"
        ? lounge.get(a.id)!
        : STORE_STATION[a.id]
      : mode === "idle"
        ? seat.get(a.id)!
        : STATION[a.id];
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
          aria-label={store ? `PC-butiken: ${working.length} agenter jobbar, ${idle.length} tar fika` : `Agentbyn: ${working.length} agenter jobbar, ${idle.length} vilar vid lägerelden`}
          style={{ fontFamily: "var(--font-sans)", background: store ? "#d6b066" : "#1f3a40" }}
        >
          {store ? (
            <>
              <StoreDefs />
              <g filter={`url(#boil-${boil})`}>
                <StoreRoom night={night} working={anyWorking} pending={pending} onOpenInbox={onOpenInbox} />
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
                    {selected === f.id && <ellipse cx={0} cy={1} rx={30} ry={8} fill="none" stroke="#cdc3a5" strokeWidth={2.5} strokeDasharray="5 4" className="hq-spin" />}
                    {store ? <Toon id={f.id} mode={f.mode} scale={1.08} /> : <NoirFigure id={f.id} mode={f.mode} scale={1.32} />}
                    {f.mode === "idle" && (
                      <text x={16} y={-96} fontSize={14} fontWeight={700} fill={store ? "#1d1713" : "#9d957e"} className="hq-zzz">
                        z
                      </text>
                    )}
                    {f.mode === "done" && <Badge>✓</Badge>}
                    {f.mode === "failed" && <Smoke />}
                  </g>
                ))}

                <CounterFront night={night} />
              </g>
              {night && <rect width={W} height={H} fill="#0d1630" opacity={0.28} pointerEvents="none" />}
            </>
          ) : (
            <>
          <SceneDefs />

              {/* Statisk miljö */}
              <g>
                <Backdrop />
                <Paths
                  d={[
                    `M${FIRE.x} ${FIRE.y} Q 520 390 600 236`,
                    `M${FIRE.x} ${FIRE.y} Q 380 530 262 430`,
                    `M${FIRE.x} ${FIRE.y} Q 800 570 930 486`,
                    "M600 240 Q 700 266 808 268",
                    "M808 268 Q 930 280 1048 290",
                    "M600 240 Q 500 262 400 262",
                    `M${FIRE.x} ${FIRE.y} Q 640 650 700 700`,
                  ]}
                />
                <Pond x={175} y={618} />
                {TREES.map(([x, y, sc], i) => (
                  <Tree key={i} x={x} y={y} s={sc} />
                ))}
                {BUSHES.map(([x, y, sc], i) => (
                  <Bush key={`b${i}`} x={x} y={y} s={sc} />
                ))}
                <Barrel x={330} y={478} />
                <Barrel x={1090} y={518} />
              </g>

              {/* Byggnader (ritas utan filter så att text och fönster blir skarpa) */}
              <Construction x={378} y={240} busy={anyWorking(["implementer"])} />
              <TownHall x={600} y={222} lit={night || anyWorking(["chief-of-staff"])} />
              <Tent x={808} y={246} lit={night || anyWorking(["strategist"])} />
              <Tower x={1048} y={276} lit={lit(TOWER_TEAM)} />
              <Workshop x={215} y={410} lit={lit(CODE_TEAM)} smoking={anyWorking(CODE_TEAM)} />
              <Studio x={958} y={466} lit={lit(STUDIO_TEAM)} />
              <Mailbox x={722} y={234} count={pending} onClick={onOpenInbox} />


              {/* Natt */}
              {night && (
                <g pointerEvents="none">
                  <rect width={W} height={H} fill="#000" opacity={0.42} />
                  {STARS.map(([x, y, r], i) => (
                    <circle key={i} cx={x} cy={y * 0.45} r={r * 0.7} fill="#cdc3a5" className="hq-twinkle" style={{ animationDelay: `${(i % 7) * 0.4}s` }} />
                  ))}
                  <circle cx={FIRE.x} cy={FIRE.y - 10} r={230} fill="url(#v-fireglow)" />
                </g>
              )}

              {/* Lägerelden ritas ovanför nattmörkret så att den lyser */}
              <Campfire x={FIRE.x} y={FIRE.y} />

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
                  {selected === f.id && <ellipse cx={0} cy={1} rx={30} ry={8} fill="none" stroke="#cdc3a5" strokeWidth={2.5} strokeDasharray="5 4" className="hq-spin" />}
                  {store ? <Toon id={f.id} mode={f.mode} scale={1.08} /> : <NoirFigure id={f.id} mode={f.mode} scale={1.32} />}
                  {f.mode === "idle" && (
                    <text x={16} y={-96} fontSize={14} fontWeight={700} fill={store ? "#1d1713" : "#9d957e"} className="hq-zzz">
                      z
                    </text>
                  )}
                  {f.mode === "done" && <Badge>✓</Badge>}
                  {f.mode === "failed" && <Smoke />}
                </g>
              ))}

          {/* Moln */}
              <g pointerEvents="none" opacity={night ? 0.25 : 0.9}>
                <Cloud y={70} delay={0} />
                <Cloud y={140} delay={-45} scale={0.7} />
              </g>
            </>
          )}

          {/* Pratbubblor överst */}
          {figures
            .filter((f) => f.mode === "working" || f.mode === "failed")
            .map((f) => (
              <Bubble
                key={`b-${f.id}`}
                x={f.x}
                y={f.y - 118}
                text={f.mode === "failed" ? "Aj! Något gick fel…" : (f.activity?.lines.at(-1)?.text ?? "Startar…")}
                tone={f.mode === "failed" ? "bad" : "normal"}
              />
            ))}

        </svg>
      </div>

      <aside className="space-y-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <SectionTitle>{store ? "Butiken" : "Byn"}</SectionTitle>
            <button
              onClick={() => setSky(sky === "auto" ? "day" : sky === "day" ? "night" : "auto")}
              className="mb-3 inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[11px] text-ink-500 ring-1 ring-ink-700 hover:text-ink-300"
              title="Växla dag/natt"
            >
              {sky === "auto" ? <SunMoon size={12} /> : sky === "day" ? <Sun size={12} /> : <Moon size={12} />}
              {sky === "auto" ? "auto" : sky === "day" ? "dag" : "natt"}
            </button>
          </div>
          <div className="mb-3 flex gap-1 rounded-lg bg-ink-850 p-1">
            {(
              [
                ["store", "Butiken"],
                ["village", "Byn"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => switchScene(id)}
                aria-pressed={scene === id}
                className={`flex-1 rounded-md px-2 py-1 text-xs ${scene === id ? "bg-ink-700 text-ink-100" : "text-ink-500 hover:text-ink-300"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat value={working.length} label="jobbar" accent="text-signal" />
            <Stat value={idle.length} label="vilar" />
            <Stat value={pending} label="brev" accent={pending ? "text-amber" : undefined} />
          </div>
          <p className="mt-3 text-xs text-ink-500">Klicka på en figur för att se vad den gör. {store ? "Inkorgsbrickan på disken" : "Brevlådan vid rådhuset"} tar dig till Inkorgen.</p>
        </Card>

        {sel ? (
          <AgentPanel id={sel.id} mode={sel.mode} activity={sel.activity} repos={repos} actions={actions} store={store} onClose={() => setSelected(null)} />
        ) : (
          <Card className="p-4">
            <SectionTitle>Jobbar just nu</SectionTitle>
            {working.length === 0 ? (
              <p className="text-sm text-ink-500">{store ? "Alla tar fika i soffhörnan. ☕" : "Alla vilar vid lägerelden. 🔥"}</p>
            ) : (
              <ul className="space-y-3">
                {working.map((a) => (
                  <li key={a.id}>
                    <button onClick={() => setSelected(a.id)} className="flex w-full items-start gap-3 text-left">
                      <Mini id={a.id} mode="working" store={store} />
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

function Mini({ id, mode, size = 44, store = false }: { id: string; mode: Mode; size?: number; store?: boolean }) {
  return (
    <svg viewBox="-38 -92 76 98" width={size} height={size * 1.2} className="shrink-0" aria-hidden>
      {store ? <Toon id={id} mode={mode} scale={0.82} /> : <NoirFigure id={id} mode={mode} />}
    </svg>
  );
}

function AgentPanel({
  id,
  mode,
  activity,
  repos,
  actions,
  store,
  onClose,
}: {
  store: boolean;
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
        <div className={`rounded-xl px-1 pt-1 ring-1 ring-ink-700 ${store ? "bg-[#d6b066]" : "bg-[#1f3a40]"}`}>
          <Mini id={id} mode={mode} size={64} store={store} />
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

function Badge({ children }: { children: ReactNode }) {
  return (
    <g transform="translate(20 -104)">
     <g className="hq-pop">
      <circle r={10} fill="#cdc3a5" stroke="#0a0a0a" strokeWidth={2.5} />
      <text textAnchor="middle" y={4.5} fontSize={13} fontWeight={800} fill="#0a0a0a">
        {children}
      </text>
     </g>
    </g>
  );
}

function Smoke() {
  return (
    <g fill="#9d957e" opacity={0.8}>
      <circle cx={-6} cy={-96} r={6} className="hq-smoke" />
      <circle cx={4} cy={-100} r={5} className="hq-smoke" style={{ animationDelay: "0.7s" }} />
    </g>
  );
}

function Bubble({ x, y, text, tone }: { x: number; y: number; text: string; tone: "normal" | "bad" }) {
  const t = text.length > 40 ? `${text.slice(0, 38)}…` : text;
  const line = `› ${t}`;
  const w = Math.min(310, line.length * 7.1 + 22);
  const bx = Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, x));
  const bg = "#0a0a0a";
  const fg = tone === "bad" ? "#ff8a8a" : "#cdc3a5";
  return (
    <g transform={`translate(${bx} ${y})`} pointerEvents="none">
      <g className="hq-pop">
        <path d={`M${x - bx - 7} 12 L${x - bx} 22 L${x - bx + 7} 12 Z`} fill={bg} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
        <rect x={-w / 2} y={-14} width={w} height={27} rx={4} fill={bg} stroke={INK} strokeWidth={2.6} />
        <rect x={-w / 2 + 6} y={12.5} width={14} height={2} fill={bg} />
        <text textAnchor="middle" y={4.5} fontSize={12} fontWeight={600} fill={fg} style={{ fontFamily: "var(--font-mono)" }}>
          <tspan fill="#d32f2f">›</tspan> {t}
        </text>
      </g>
    </g>
  );
}
