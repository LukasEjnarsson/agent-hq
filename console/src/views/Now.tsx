import { Play, ExternalLink } from "lucide-react";
import { useState } from "react";
import { AGENTS, CREWS, agentName, type AgentDef } from "../lib/agents";
import type { Activity, HqData } from "../lib/types";
import type { HqActions } from "../lib/useHq";
import { Button, Card, SectionTitle, StatusDot, timeAgo } from "../components/ui";

const STALE_MS = 90 * 60_000; // en "running" som inte uppdaterats på 90 min räknas som död

function latestByAgent(activities: Activity[]) {
  const map = new Map<string, Activity>();
  for (const a of activities) {
    const cur = map.get(a.agent);
    if (!cur || a.updatedAt > cur.updatedAt) map.set(a.agent, a);
  }
  return map;
}

function isLive(a?: Activity) {
  return !!a && a.state === "running" && Date.now() - new Date(a.updatedAt).getTime() < STALE_MS;
}

export function Now({
  data,
  repos,
  actions,
  pending,
}: {
  data: HqData;
  repos: string[];
  actions: HqActions;
  pending: number;
}) {
  const latest = latestByAgent(data.activities);
  const live = [...latest.values()].filter(isLive);
  const today = new Date().toISOString().slice(0, 10);
  const runsToday = data.runs.filter((r) => r.createdAt.startsWith(today));
  const failed = [...latest.values()].filter((a) => a.state === "failure").length;

  const feed = data.activities
    .flatMap((a) => a.lines.map((l, i) => ({ ...l, agent: a.agent, key: `${a.runId}-${a.agent}-${i}`, at: a.updatedAt, live: isLive(a) })))
    .reverse()
    .sort((x, y) => (y.at > x.at ? 1 : y.at < x.at ? -1 : 0))
    .slice(0, 40);

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <div className="space-y-8">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Jobbar nu" value={live.length} accent={live.length ? "text-signal" : undefined} />
          <Stat label="Väntar på dig" value={pending} accent={pending ? "text-amber" : undefined} />
          <Stat label="Körningar idag" value={runsToday.length} />
          <Stat label="Senaste misslyckade" value={failed} accent={failed ? "text-alert" : undefined} />
        </div>

        {CREWS.map((crew) => (
          <section key={crew}>
            <SectionTitle>{crew}</SectionTitle>
            <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
              {AGENTS.filter((a) => a.crew === crew).map((a) => (
                <AgentCard key={a.id} def={a} activity={latest.get(a.id)} repos={repos} actions={actions} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <aside>
        <SectionTitle>Live-logg</SectionTitle>
        <Card className="max-h-[calc(100vh-9rem)] overflow-y-auto p-4 xl:sticky xl:top-6">
          {feed.length === 0 && <p className="text-sm text-ink-500">Ingen aktivitet de senaste tre dygnen.</p>}
          <ol className="space-y-3">
            {feed.map((l) => (
              <li key={l.key} className="flex gap-3 text-sm">
                <span className="w-10 shrink-0 pt-0.5 font-mono text-[11px] text-ink-500">{l.time}</span>
                <div className="min-w-0">
                  <span className={`font-mono text-[11px] uppercase tracking-wide ${l.live ? "text-signal" : "text-ink-500"}`}>
                    {agentName(l.agent)}
                  </span>
                  <p className="text-ink-300">{l.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </aside>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: string }) {
  return (
    <Card className="px-4 py-3">
      <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-500">{label}</div>
      <div className={`mt-1 text-3xl font-semibold tabular-nums ${accent ?? "text-ink-100"}`}>{value}</div>
    </Card>
  );
}

function AgentCard({
  def,
  activity,
  repos,
  actions,
}: {
  def: AgentDef;
  activity?: Activity;
  repos: string[];
  actions: HqActions;
}) {
  const live = isLive(activity);
  const state = live ? "running" : activity ? (activity.state === "running" ? "unknown" : activity.state) : "idle";
  const current = activity?.lines.at(-1)?.text;
  const [open, setOpen] = useState(false);
  const [repo, setRepo] = useState(repos[0] ?? "");
  const [focus, setFocus] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  return (
    <Card className={`p-4 transition ${live ? "border-signal/40 shadow-[0_0_0_1px_rgb(124_242_196/0.15),0_0_30px_-10px_rgb(124_242_196/0.4)]" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <StatusDot state={state} />
            <h3 className="truncate font-semibold">{def.name}</h3>
          </div>
          <p className="mt-0.5 text-xs text-ink-500">{def.role}</p>
        </div>
        {def.dispatchable && (
          <Button variant="ghost" className="!px-2" onClick={() => setOpen((o) => !o)} aria-label={`Kör ${def.name} nu`} title="Kör nu">
            <Play size={14} />
          </Button>
        )}
      </div>

      <div className={`mt-3 min-h-10 rounded-md px-3 py-2 font-mono text-xs ${live ? "bg-signal/5 text-signal" : "bg-ink-850 text-ink-500"}`}>
        {live ? `› ${current ?? "Startar…"}` : activity ? current : "Har inte kört än"}
      </div>

      <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-ink-500">
        <span>{def.schedule}</span>
        {activity && (
          <a
            href={`https://github.com/${activity.repo}/actions/runs/${activity.runId}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-ink-300"
          >
            {timeAgo(activity.updatedAt)} <ExternalLink size={10} />
          </a>
        )}
      </div>

      {open && (
        <form
          className="mt-3 space-y-2 border-t border-ink-800 pt-3"
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            try {
              await actions.dispatch(repo, def.id, focus);
              setSent(true);
              setTimeout(() => {
                setSent(false);
                setOpen(false);
              }, 2000);
            } catch (err) {
              const msg = (err as Error).message;
              setError(
                msg.startsWith("404")
                  ? "Hittar inte agent-hq-manual.yml på default-branchen. Kör /hq:setup-project och merga."
                  : msg,
              );
            }
          }}
        >
          {repos.length > 1 && (
            <select value={repo} onChange={(e) => setRepo(e.target.value)} className="w-full rounded-md bg-ink-850 px-2 py-1.5 text-sm ring-1 ring-ink-700">
              {repos.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          )}
          <input
            value={focus}
            onChange={(e) => setFocus(e.target.value)}
            placeholder="Fokus (valfritt), t.ex. checkout"
            className="w-full rounded-md bg-ink-850 px-2 py-1.5 text-sm ring-1 ring-ink-700 placeholder:text-ink-500"
          />
          <Button variant="primary" type="submit" className="w-full justify-center" disabled={sent}>
            {sent ? "Startad ✓" : "Starta körning"}
          </Button>
          {error && <p className="font-mono text-[11px] text-alert">{error}</p>}
        </form>
      )}
    </Card>
  );
}
