import { FileText, Inbox as InboxIcon, Map as MapIcon, Radio, RefreshCw, Settings as SettingsIcon } from "lucide-react";
import { useState } from "react";
import { loadSettings, saveSettings, useHq } from "./lib/useHq";
import type { Settings } from "./lib/types";
import { Now } from "./views/Now";
import { Inbox } from "./views/Inbox";
import { Reports } from "./views/Reports";
import { SettingsView } from "./views/SettingsView";
import { World } from "./views/World";
import { timeAgo } from "./components/ui";

type View = "world" | "now" | "inbox" | "reports" | "settings";

export default function App() {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [view, setView] = useState<View>("now");
  const { data, loading, demo, refresh, actions } = useHq(settings);

  const pending = data.items.filter(
    (i) => i.labels.includes("agent-proposal") && i.state === "open" && !i.labels.includes("approved") && !i.labels.includes("rejected"),
  ).length;

  const nav: { id: View; label: string; icon: typeof Radio; badge?: number }[] = [
    { id: "now", label: "Just nu", icon: Radio },
    { id: "world", label: "Världen", icon: MapIcon },
    { id: "inbox", label: "Inkorg", icon: InboxIcon, badge: pending },
    { id: "reports", label: "Rapporter", icon: FileText },
    { id: "settings", label: "Inställningar", icon: SettingsIcon },
  ];

  const titles: Record<View, string> = {
    now: "Vad agenterna gör just nu",
    world: "Agentbyn",
    inbox: "Väntar på ditt beslut",
    reports: "Rapporter och läget",
    settings: "Inställningar",
  };

  return (
    <div className="flex min-h-full">
      <nav className="sticky top-0 flex h-screen w-16 shrink-0 flex-col items-center gap-2 border-r border-ink-800 bg-ink-950/80 py-5 md:w-56 md:items-stretch md:px-3">
        <div className="mb-6 flex items-center gap-2.5 md:px-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-signal font-mono text-sm font-bold text-ink-950">HQ</div>
          <div className="hidden md:block">
            <div className="font-semibold leading-tight">Agent HQ</div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-ink-500">{demo ? "demoläge" : `${settings.repos.length} projekt`}</div>
          </div>
        </div>
        {nav.map((n) => (
          <button
            key={n.id}
            onClick={() => setView(n.id)}
            className={`relative flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition ${
              view === n.id ? "bg-ink-800 text-ink-100" : "text-ink-500 hover:bg-ink-900 hover:text-ink-300"
            }`}
            aria-current={view === n.id ? "page" : undefined}
          >
            <n.icon size={17} />
            <span className="hidden md:inline">{n.label}</span>
            {!!n.badge && (
              <span className="absolute -right-1 -top-1 rounded-full bg-amber px-1.5 font-mono text-[10px] font-semibold text-ink-950 md:static md:ml-auto">
                {n.badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      <main className="min-w-0 flex-1 px-5 py-6 md:px-8">
        <header className="mb-6 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">{titles[view]}</h1>
          {demo && view !== "settings" && (
            <button onClick={() => setView("settings")} className="rounded-full bg-amber/10 px-3 py-1 font-mono text-[11px] text-amber ring-1 ring-amber/30 hover:bg-amber/20">
              Demodata · anslut GitHub →
            </button>
          )}
          {!demo && (
            <button onClick={refresh} className="ml-auto inline-flex items-center gap-2 font-mono text-[11px] text-ink-500 hover:text-ink-300">
              <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
              {data.loadedAt ? `uppdaterad ${timeAgo(data.loadedAt)}` : "laddar…"}
            </button>
          )}
        </header>

        {data.errors.length > 0 && (
          <div className="mb-4 rounded-lg border border-alert/30 bg-alert/5 p-3 font-mono text-xs text-alert">
            {data.errors.slice(0, 3).map((e) => (
              <div key={e}>{e}</div>
            ))}
          </div>
        )}

        {view === "now" && <Now data={data} repos={demo ? ["lukas/gaming-store"] : settings.repos} actions={actions} pending={pending} />}
        {view === "world" && (
          <World
            data={data}
            repos={demo ? ["lukas/gaming-store"] : settings.repos}
            actions={actions}
            pending={pending}
            onOpenInbox={() => setView("inbox")}
          />
        )}
        {view === "inbox" && <Inbox items={data.items} actions={actions} />}
        {view === "reports" && <Reports items={data.items} />}
        {view === "settings" && (
          <SettingsView
            settings={settings}
            onSave={(s) => {
              saveSettings(s);
              setSettings(s);
            }}
          />
        )}
      </main>
    </div>
  );
}
