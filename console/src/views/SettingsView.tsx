import { useState } from "react";
import type { Settings } from "../lib/types";
import { Button, Card, SectionTitle } from "../components/ui";

export function SettingsView({ settings, onSave }: { settings: Settings; onSave: (s: Settings) => void }) {
  const [token, setToken] = useState(settings.token);
  const [repos, setRepos] = useState(settings.repos.join("\n"));
  const [poll, setPoll] = useState(settings.pollSeconds);
  const [saved, setSaved] = useState(false);

  return (
    <div className="max-w-2xl space-y-6">
      <Card className="p-6">
        <SectionTitle>Anslutning till GitHub</SectionTitle>
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            onSave({
              token: token.trim(),
              repos: repos
                .split(/[\n,]/)
                .map((r) => r.trim().replace(/^https:\/\/github\.com\//, "").replace(/\/$/, ""))
                .filter(Boolean),
              pollSeconds: poll,
            });
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
          }}
        >
          <label className="block">
            <span className="text-sm font-medium">Personal access token (fine-grained)</span>
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              autoComplete="off"
              placeholder="github_pat_…"
              className="mt-1.5 w-full rounded-md bg-ink-850 px-3 py-2 font-mono text-sm ring-1 ring-ink-700"
            />
            <span className="mt-1.5 block text-xs text-ink-500">
              Ge den bara tillgång till dina projekt-repon: Issues och Pull requests (read/write), Contents (read/write, för merge),
              Actions (read/write, för "Kör nu"). Token sparas bara i den här webbläsaren.
            </span>
          </label>

          <label className="block">
            <span className="text-sm font-medium">Projekt-repon (ett per rad)</span>
            <textarea
              value={repos}
              onChange={(e) => setRepos(e.target.value)}
              rows={4}
              placeholder="lukas/gaming-store"
              className="mt-1.5 w-full rounded-md bg-ink-850 px-3 py-2 font-mono text-sm ring-1 ring-ink-700"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium">Uppdatera var {poll}:e sekund</span>
            <input type="range" min={10} max={120} step={5} value={poll} onChange={(e) => setPoll(Number(e.target.value))} className="mt-2 w-full accent-[var(--color-signal)]" />
            <span className="block text-xs text-ink-500">GitHub tillåter 5 000 anrop i timmen. Varje uppdatering kostar cirka 4 anrop per repo.</span>
          </label>

          <Button variant="primary" type="submit">
            {saved ? "Sparat ✓" : "Spara"}
          </Button>
        </form>
      </Card>

      <Card className="p-6 text-sm text-ink-300">
        <SectionTitle>Så fungerar det</SectionTitle>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Agenterna kör i GitHub Actions i varje projekt-repo och levererar som issues och PR:er.</li>
          <li><b>Godkänn</b> lägger etiketten <code>approved</code>. Features synkas till Linear.</li>
          <li><b>Godkänn & bygg</b> lägger även <code>build</code>, och då bygger implementer-agenten och öppnar en PR.</li>
          <li><b>Avvisa</b> stänger med din motivering. Agenterna läser den och föreslår inte samma sak igen.</li>
          <li><b>Begär ändringar</b> på en PR skickar en <code>@claude</code>-kommentar som agenten agerar på.</li>
          <li>Utan token visas demodata.</li>
        </ul>
      </Card>
    </div>
  );
}
