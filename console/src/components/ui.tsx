import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { TYPE_STYLE } from "../lib/agents";
import type { ActivityState, Item } from "../lib/types";

export function timeAgo(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "nyss";
  if (s < 3600) return `${Math.floor(s / 60)} min sedan`;
  if (s < 86400) return `${Math.floor(s / 3600)} h sedan`;
  return `${Math.floor(s / 86400)} d sedan`;
}

export function TypePill({ type }: { type: string }) {
  const t = TYPE_STYLE[type] ?? { label: type, cls: "bg-ink-700/40 text-ink-300 ring-ink-500/30" };
  return (
    <span className={`inline-flex items-center rounded px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-wide ring-1 ring-inset ${t.cls}`}>
      {t.label}
    </span>
  );
}

const DOT: Record<ActivityState | "idle", string> = {
  running: "bg-signal live-dot",
  success: "bg-emerald-500/70",
  failure: "bg-alert",
  cancelled: "bg-ink-500",
  unknown: "bg-ink-500",
  idle: "bg-ink-700",
};

export function StatusDot({ state }: { state: ActivityState | "idle" }) {
  return <span className={`inline-block h-2 w-2 shrink-0 rounded-full ${DOT[state]}`} aria-hidden />;
}

export function Button({
  variant = "ghost",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" | "outline" }) {
  const styles = {
    primary: "bg-signal text-ink-950 hover:bg-signal/90 font-semibold",
    outline: "ring-1 ring-inset ring-ink-700 text-ink-100 hover:bg-ink-800",
    ghost: "text-ink-300 hover:text-ink-100 hover:bg-ink-800",
    danger: "ring-1 ring-inset ring-alert/40 text-alert hover:bg-alert/10",
  }[variant];
  return (
    <button
      {...props}
      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${styles} ${className}`}
    />
  );
}

export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose prose-invert prose-sm max-w-none prose-headings:font-semibold prose-headings:tracking-tight prose-h2:mt-6 prose-h2:text-base prose-a:text-signal prose-code:rounded prose-code:bg-ink-800 prose-code:px-1 prose-code:py-0.5 prose-code:before:content-none prose-code:after:content-none prose-table:text-xs prose-th:text-ink-300">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-ink-800 bg-ink-900/80 backdrop-blur ${className}`}>{children}</div>;
}

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-ink-500">{children}</h2>
      {aside}
    </div>
  );
}

/** Prioritet för sortering: säkerhet först, sedan impact × confidence / effort. */
export function priority(it: Item) {
  const sec = it.type === "security" || ["critical", "high"].includes(String(it.meta.severity)) ? 10 : 0;
  const impact = it.meta.impact ?? 3;
  const effort = Math.max(it.meta.effort ?? 3, 1);
  const conf = it.meta.confidence ?? 0.6;
  return sec + (impact * conf) / effort;
}

export function Meter({ label, value, max = 5 }: { label: string; value?: number; max?: number }) {
  if (value === undefined) return null;
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="min-w-32">
      <div className="mb-1 flex justify-between font-mono text-[11px] text-ink-500">
        <span>{label}</span>
        <span className="text-ink-300">{max === 1 ? `${Math.round(value * 100)}%` : `${value}/${max}`}</span>
      </div>
      <div className="h-1 rounded bg-ink-800">
        <div className="h-1 rounded bg-ink-300" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
