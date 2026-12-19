import { Hammer, Maximize2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { Item, PullInfo } from "../lib/types";
import type { DesignDirection, HqActions } from "../lib/useHq";
import { Button } from "./ui";

/**
 * Visar designriktningarna i en design-PR med live-förhandsvisning,
 * och låter Lukas välja en riktning. Valet mergar PR:en och skapar ett
 * bygguppdrag (approved + build) så att implementer tar över direkt.
 */
export function DesignPicker({ item, pull, actions, onDone }: { item: Item; pull: PullInfo | null; actions: HqActions; onDone: (msg: string) => void }) {
  const [dirs, setDirs] = useState<DesignDirection[] | null>(null);
  const [active, setActive] = useState(0);
  const [html, setHtml] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    actions.designDirections(item).then(setDirs).catch((e) => setErr((e as Error).message));
  }, [item.key]);

  const dir = dirs?.[active];

  useEffect(() => {
    if (!dir) return;
    setHtml("");
    actions
      .previewHtml(item, dir)
      .then(setHtml)
      .catch((e) => setErr((e as Error).message));
  }, [dir?.path]);

  if (err) return <p className="mb-4 font-mono text-xs text-alert">{err}</p>;
  if (!dirs) return <p className="mb-4 font-mono text-xs text-ink-500">Hämtar designriktningar…</p>;
  if (dirs.length === 0)
    return <p className="mb-4 font-mono text-xs text-ink-500">Hittade inga design/*/preview.html i PR:en.</p>;

  const openFull = () => {
    const w = window.open("", "_blank");
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
    }
  };

  return (
    <div className="mb-6 space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        {dirs.map((d, i) => (
          <button
            key={d.path}
            onClick={() => setActive(i)}
            className={`rounded-md px-3 py-1.5 text-sm ring-1 ring-inset ${
              i === active ? "bg-ink-100 text-ink-950 ring-ink-100" : "text-ink-300 ring-ink-700 hover:ring-ink-500"
            }`}
          >
            {d.name}
          </button>
        ))}
        <Button className="ml-auto !px-2" onClick={openFull} disabled={!html} title="Öppna i ny flik" aria-label="Öppna förhandsvisning i ny flik">
          <Maximize2 size={14} />
        </Button>
      </div>

      <div className="overflow-hidden rounded-lg ring-1 ring-ink-700">
        {html ? (
          <iframe title={`Förhandsvisning ${dir?.name}`} srcDoc={html} sandbox="allow-scripts" className="h-[520px] w-full bg-white" />
        ) : (
          <div className="grid h-[520px] place-items-center font-mono text-xs text-ink-500">Laddar förhandsvisning…</div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Valfritt: justeringar till implementer, t.ex. 'använd accentfärgen sparsamt'"
          className="min-w-64 flex-1 rounded-md bg-ink-850 px-3 py-2 text-sm ring-1 ring-ink-700 placeholder:text-ink-500"
        />
        <Button
          variant="primary"
          disabled={busy || !dir || pull?.mergeable === false}
          onClick={async () => {
            if (!dir) return;
            setBusy(true);
            setErr("");
            try {
              await actions.chooseDesign(item, dir, note);
              onDone(`${dir.name} vald – PR mergad och implementer bygger`);
            } catch (e) {
              setErr((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <Hammer size={15} /> Välj {dir?.name} & bygg
        </Button>
      </div>
    </div>
  );
}
