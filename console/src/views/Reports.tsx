import { ExternalLink } from "lucide-react";
import { useState } from "react";
import { agentName } from "../lib/agents";
import { stripMeta } from "../lib/github";
import type { Item } from "../lib/types";
import { Card, Markdown, SectionTitle, timeAgo, TypePill } from "../components/ui";

export function Reports({ items }: { items: Item[] }) {
  const reports = items
    .filter((i) => i.labels.includes("agent-report"))
    .sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
  const brief = reports.find((r) => r.type === "brief");

  // Senaste rapporten per agent (utom brief)
  const latest = new Map<string, Item>();
  for (const r of reports) if (r.type !== "brief" && !latest.has(r.agent)) latest.set(r.agent, r);

  const matrixReport = [...latest.values()].find((r) => r.meta.matrix);
  const scoreReport = [...latest.values()].find((r) => r.meta.scores);
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      {brief && (
        <section>
          <SectionTitle aside={<span className="font-mono text-[11px] text-ink-500">{timeAgo(brief.createdAt)}</span>}>
            Morgonbrief
          </SectionTitle>
          <Card className="border-amber/20 p-6">
            <h2 className="mb-4 text-xl font-semibold tracking-tight">{brief.title}</h2>
            <Markdown>{stripMeta(brief.body)}</Markdown>
          </Card>
        </section>
      )}

      {(matrixReport || scoreReport) && (
        <section className="grid gap-4 lg:grid-cols-2">
          {matrixReport && <Matrix item={matrixReport} />}
          {scoreReport && <Scores item={scoreReport} />}
        </section>
      )}

      <section>
        <SectionTitle>Senaste rapport per agent</SectionTitle>
        {latest.size === 0 && <Card className="p-6 text-sm text-ink-500">Inga rapporter än.</Card>}
        <div className="grid gap-3 md:grid-cols-2">
          {[...latest.values()].map((r) => (
            <Card key={r.key} className="p-4">
              <div className="flex items-center gap-2 font-mono text-[11px] text-ink-500">
                <TypePill type={r.type} />
                <span>{agentName(r.agent)}</span>
                <span className="ml-auto">{timeAgo(r.createdAt)}</span>
                <a href={r.url} target="_blank" rel="noreferrer" aria-label="Öppna på GitHub" className="hover:text-ink-100">
                  <ExternalLink size={11} />
                </a>
              </div>
              <h3 className="mt-2 font-medium">{r.title}</h3>
              <div className={open === r.key ? "mt-3" : "mt-3 line-clamp-6"}>
                <Markdown>{stripMeta(r.body)}</Markdown>
              </div>
              <button onClick={() => setOpen(open === r.key ? null : r.key)} className="mt-2 text-xs text-signal hover:underline">
                {open === r.key ? "Visa mindre" : "Visa hela"}
              </button>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

function cellColor(v: number) {
  // 1–5 → rött till grönt, dämpat
  const colors = ["", "bg-red-500/25", "bg-orange-400/25", "bg-yellow-300/20", "bg-emerald-400/25", "bg-emerald-400/45"];
  return colors[Math.max(1, Math.min(5, Math.round(v)))];
}

function Matrix({ item }: { item: Item }) {
  const m = item.meta.matrix!;
  const players = Object.keys(m);
  const dims = [...new Set(players.flatMap((p) => Object.keys(m[p])))];
  return (
    <Card className="p-5">
      <SectionTitle>Var står vi mot konkurrenterna</SectionTitle>
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-1 text-sm">
          <thead>
            <tr>
              <th />
              {players.map((p) => (
                <th key={p} className={`px-2 pb-1 text-left font-mono text-[11px] font-normal ${p === "Oss" ? "text-signal" : "text-ink-500"}`}>
                  {p}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dims.map((d) => (
              <tr key={d}>
                <td className="pr-2 text-xs text-ink-300">{d}</td>
                {players.map((p) => (
                  <td
                    key={p}
                    className={`rounded px-2 py-1.5 text-center font-mono text-xs tabular-nums ${cellColor(m[p][d] ?? 0)} ${p === "Oss" ? "ring-1 ring-signal/40" : ""}`}
                  >
                    {m[p][d] ?? "–"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 font-mono text-[11px] text-ink-500">Källa: {item.title}</p>
    </Card>
  );
}

const SCORE_LABEL: Record<string, string> = { perf: "Prestanda", a11y: "Tillgänglighet", seo: "SEO", bp: "Best practices" };

function Scores({ item }: { item: Item }) {
  const s = item.meta.scores!;
  return (
    <Card className="p-5">
      <SectionTitle>Lighthouse (mobil)</SectionTitle>
      <div className="grid grid-cols-2 gap-4">
        {Object.entries(s).map(([k, v]) => {
          const pct = Math.round(v * 100);
          const color = pct >= 90 ? "text-signal" : pct >= 50 ? "text-amber" : "text-alert";
          return (
            <div key={k} className="flex items-center gap-3">
              <div className={`grid h-14 w-14 place-items-center rounded-full ring-2 ring-current font-mono text-lg tabular-nums ${color}`}>
                {pct}
              </div>
              <span className="text-sm text-ink-300">{SCORE_LABEL[k] ?? k}</span>
            </div>
          );
        })}
      </div>
      <p className="mt-4 font-mono text-[11px] text-ink-500">Källa: {item.title}</p>
    </Card>
  );
}
