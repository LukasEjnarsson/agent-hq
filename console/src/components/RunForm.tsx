import { useState } from "react";
import type { HqActions } from "../lib/useHq";
import { Button } from "./ui";

/** Formulär för att starta en agent nu (workflow_dispatch). */
export function RunForm({ agentId, repos, actions, onDone }: { agentId: string; repos: string[]; actions: HqActions; onDone?: () => void }) {
  const [repo, setRepo] = useState(repos[0] ?? "");
  const [focus, setFocus] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  return (
    <form
      className="space-y-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        try {
          await actions.dispatch(repo, agentId, focus);
          setSent(true);
          setTimeout(() => {
            setSent(false);
            onDone?.();
          }, 2000);
        } catch (err) {
          const msg = (err as Error).message;
          setError(
            msg.startsWith("404") ? "Hittar inte agent-hq-manual.yml på default-branchen. Kör /hq:setup-project och merga." : msg,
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
  );
}
