import { Check, ExternalLink, GitMerge, Hammer, MessageSquare, RotateCcw, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { agentName, TYPE_STYLE } from "../lib/agents";
import { stripMeta } from "../lib/github";
import type { Item, PullInfo } from "../lib/types";
import type { HqActions } from "../lib/useHq";
import { Button, Card, Markdown, Meter, priority, timeAgo, TypePill } from "../components/ui";
import { DesignPicker } from "../components/DesignPicker";

type Tab = "pending" | "approved";

export function Inbox({ items, actions }: { items: Item[]; actions: HqActions }) {
  const [tab, setTab] = useState<Tab>("pending");
  const [type, setType] = useState("alla");
  const [selected, setSelected] = useState<string | null>(null);

  const proposals = items.filter((i) => i.labels.includes("agent-proposal") && i.state === "open");
  const pending = proposals.filter((i) => !i.labels.includes("approved") && !i.labels.includes("rejected"));
  const approved = proposals.filter((i) => i.labels.includes("approved"));
  const list = (tab === "pending" ? pending : approved)
    .filter((i) => type === "alla" || i.type === type)
    .sort((a, b) => priority(b) - priority(a));

  const types = useMemo(() => [...new Set(proposals.map((p) => p.type))], [proposals]);
  const current = list.find((i) => i.key === selected) ?? list[0];

  return (
    <div className="grid gap-4 lg:grid-cols-[380px_1fr]">
      <div className="space-y-3">
        <div className="flex gap-1 rounded-lg bg-ink-900 p-1 ring-1 ring-ink-800">
          {(
            [
              ["pending", `Väntar (${pending.length})`],
              ["approved", `Godkända (${approved.length})`],
            ] as const
          ).map(([t, label]) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 rounded-md px-3 py-1.5 text-sm ${tab === t ? "bg-ink-800 text-ink-100" : "text-ink-500 hover:text-ink-300"}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["alla", ...types].map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`rounded-full px-2.5 py-0.5 text-xs ring-1 ring-inset ${
                type === t ? "bg-ink-100 text-ink-950 ring-ink-100" : "text-ink-300 ring-ink-700 hover:ring-ink-500"
              }`}
            >
              {t === "alla" ? "Alla" : (TYPE_STYLE[t]?.label ?? t)}
            </button>
          ))}
        </div>

        <ul className="space-y-2">
          {list.length === 0 && (
            <Card className="p-6 text-center text-sm text-ink-500">
              {tab === "pending" ? "Inget väntar på dig. 🎉" : "Inga godkända förslag är öppna."}
            </Card>
          )}
          {list.map((it) => (
            <li key={it.key}>
              <button
                onClick={() => setSelected(it.key)}
                className={`w-full rounded-xl border p-3 text-left transition ${
                  current?.key === it.key ? "border-ink-500 bg-ink-850" : "border-ink-800 bg-ink-900/80 hover:border-ink-700"
                }`}
              >
                <div className="flex items-center gap-2">
                  <TypePill type={it.type} />
                  {it.isPR && <span className="font-mono text-[11px] text-signal">PR</span>}
                  {it.labels.includes("build") && <span className="font-mono text-[11px] text-amber">BYGGS</span>}
                  <span className="ml-auto font-mono text-[11px] text-ink-500">{timeAgo(it.createdAt)}</span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-sm font-medium">{it.title}</p>
                <div className="mt-1.5 flex items-center gap-3 font-mono text-[11px] text-ink-500">
                  <span>{agentName(it.agent)}</span>
                  {it.meta.impact !== undefined && (
                    <span>
                      I{it.meta.impact}·E{it.meta.effort ?? "?"}
                    </span>
                  )}
                  <span className="ml-auto truncate">{it.repo.split("/")[1]}</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {current ? <Detail key={current.key} item={current} actions={actions} /> : <div />}
    </div>
  );
}

function Detail({ item, actions }: { item: Item; actions: HqActions }) {
  const [pull, setPull] = useState<PullInfo | null>(null);
  const [mode, setMode] = useState<null | "reject" | "changes" | "comment">(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState("");

  useEffect(() => {
    if (item.isPR) actions.pull(item).then(setPull).catch(() => setPull(null));
  }, [item.key]);

  const act = async (label: string, fn: () => unknown) => {
    setBusy(true);
    setErr("");
    try {
      await fn();
      setDone(label);
      setMode(null);
      setText("");
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const isApproved = item.labels.includes("approved");
  const buildable = !item.isPR && ["feature", "bug", "security", "refactor", "tests"].includes(item.type);

  return (
    <Card className="flex max-h-[calc(100vh-7rem)] flex-col overflow-hidden">
      <header className="border-b border-ink-800 p-5">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-ink-500">
          <TypePill type={item.type} />
          <span>{agentName(item.agent)}</span>
          <span>·</span>
          <span>{item.repo}</span>
          <a href={item.url} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1 hover:text-ink-100">
            {item.isPR ? "PR" : "Issue"} #{item.number} <ExternalLink size={11} />
          </a>
        </div>
        <h2 className="mt-2 text-xl font-semibold tracking-tight">{item.title}</h2>
        <div className="mt-4 flex flex-wrap gap-6">
          <Meter label="Impact" value={item.meta.impact} />
          <Meter label="Effort" value={item.meta.effort} />
          <Meter label="Träffsäkerhet" value={item.meta.confidence} max={1} />
          {item.meta.severity && (
            <div className="font-mono text-[11px] text-ink-500">
              Allvar <span className="ml-1 uppercase text-alert">{String(item.meta.severity)}</span>
            </div>
          )}
        </div>
        {pull && (
          <div className="mt-3 flex flex-wrap gap-4 font-mono text-[11px] text-ink-500">
            <span className="text-emerald-400">+{pull.additions}</span>
            <span className="text-alert">−{pull.deletions}</span>
            <span>{pull.changedFiles} filer</span>
            <span>branch {pull.head}</span>
            <span className={pull.mergeable === false ? "text-alert" : ""}>
              {pull.mergeable === false ? "konflikt" : `status: ${pull.mergeableState}`}
            </span>
          </div>
        )}
      </header>

      <div className="flex-1 overflow-y-auto p-5">
        {item.isPR && item.type === "design" && !done && (
          <DesignPicker item={item} pull={pull} actions={actions} onDone={setDone} />
        )}
        <Markdown>{stripMeta(item.body)}</Markdown>
      </div>

      <footer className="border-t border-ink-800 p-4">
        {done ? (
          <p className="text-sm text-signal">✓ {done}. Listan uppdateras strax.</p>
        ) : mode ? (
          <form
            className="space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (mode === "reject") act("Avvisad", () => actions.reject(item, text));
              if (mode === "changes") act("Ändringar begärda – agenten jobbar på det", () => actions.requestChanges(item, text));
              if (mode === "comment") act("Kommentar skickad", () => actions.comment(item, text));
            }}
          >
            <textarea
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              placeholder={
                mode === "reject"
                  ? "Varför? Agenterna läser detta och föreslår inte samma sak igen."
                  : mode === "changes"
                    ? "Vad ska ändras? Skickas till agenten som @claude-kommentar."
                    : "Kommentar"
              }
              className="w-full rounded-md bg-ink-850 p-3 text-sm ring-1 ring-ink-700 placeholder:text-ink-500"
            />
            <div className="flex gap-2">
              <Button type="submit" variant={mode === "reject" ? "danger" : "primary"} disabled={busy || (mode !== "reject" && !text.trim())}>
                {mode === "reject" ? "Avvisa" : "Skicka"}
              </Button>
              <Button type="button" onClick={() => setMode(null)}>
                Avbryt
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {item.isPR ? (
              <>
                <Button variant="primary" disabled={busy || pull?.mergeable === false} onClick={() => act("Mergad", () => actions.merge(item))}>
                  <GitMerge size={15} /> Godkänn & merga
                </Button>
                <Button variant="outline" disabled={busy} onClick={() => setMode("changes")}>
                  <RotateCcw size={15} /> Begär ändringar
                </Button>
              </>
            ) : (
              !isApproved && (
                <>
                  {buildable && (
                    <Button variant="primary" disabled={busy} onClick={() => act("Godkänd – implementer bygger", () => actions.approve(item, true))}>
                      <Hammer size={15} /> Godkänn & bygg
                    </Button>
                  )}
                  <Button variant={buildable ? "outline" : "primary"} disabled={busy} onClick={() => act("Godkänd", () => actions.approve(item, false))}>
                    <Check size={15} /> Godkänn
                  </Button>
                </>
              )
            )}
            {isApproved && buildable && !item.labels.includes("build") && (
              <Button variant="primary" disabled={busy} onClick={() => act("Implementer bygger", () => actions.approve(item, true))}>
                <Hammer size={15} /> Bygg nu
              </Button>
            )}
            <Button disabled={busy} onClick={() => setMode("comment")}>
              <MessageSquare size={15} /> Kommentera
            </Button>
            <Button variant="danger" className="ml-auto" disabled={busy} onClick={() => setMode("reject")}>
              <X size={15} /> Avvisa
            </Button>
          </div>
        )}
        {err && <p className="mt-2 font-mono text-xs text-alert">{err}</p>}
      </footer>
    </Card>
  );
}
