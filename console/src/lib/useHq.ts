import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEMO } from "./demo";
import { GitHub } from "./github";
import type { HqData, Item, Settings } from "./types";

const KEY = "agent-hq-settings";

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { pollSeconds: 20, ...JSON.parse(raw) };
  } catch {
    /* localStorage otillgänglig */
  }
  return { token: "", repos: [], pollSeconds: 20 };
}

export function saveSettings(s: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ignorera */
  }
}

const EMPTY: HqData = { items: [], activities: [], runs: [], errors: [], loadedAt: null };

export function useHq(settings: Settings) {
  const demo = !settings.token || settings.repos.length === 0;
  const gh = useMemo(() => (demo ? null : new GitHub(settings.token)), [demo, settings.token]);
  const [data, setData] = useState<HqData>(demo ? DEMO : EMPTY);
  const [loading, setLoading] = useState(false);
  const busy = useRef(false);

  const refresh = useCallback(async () => {
    if (!gh || busy.current) return;
    busy.current = true;
    setLoading(true);
    const errors: string[] = [];
    const results = await Promise.all(
      settings.repos.map(async (repo) => {
        const safe = async <T,>(p: Promise<T>, fallback: T) => {
          try {
            return await p;
          } catch (e) {
            errors.push(`${repo}: ${(e as Error).message}`);
            return fallback;
          }
        };
        const [proposals, reports, activities, runs] = await Promise.all([
          safe(gh.items(repo, "agent-proposal", "open"), [] as Item[]),
          safe(gh.items(repo, "agent-report", "all", 30), [] as Item[]),
          safe(gh.activities(repo), []),
          safe(gh.runs(repo), []),
        ]);
        return { items: [...proposals, ...reports], activities, runs };
      }),
    );
    setData({
      items: results.flatMap((r) => r.items),
      activities: results.flatMap((r) => r.activities),
      runs: results.flatMap((r) => r.runs),
      errors,
      loadedAt: new Date().toISOString(),
    });
    busy.current = false;
    setLoading(false);
  }, [gh, settings.repos]);

  useEffect(() => {
    if (demo) {
      setData(DEMO);
      return;
    }
    setData(EMPTY);
    refresh();
    const id = setInterval(refresh, Math.max(settings.pollSeconds, 10) * 1000);
    return () => clearInterval(id);
  }, [demo, refresh, settings.pollSeconds]);

  // I demoläge ändras bara lokal state.
  const patchDemo = (key: string, fn: (i: Item) => Item | null) =>
    setData((d) => ({
      ...d,
      items: d.items.map((i) => (i.key === key ? fn(i) : i)).filter((i): i is Item => i !== null),
    }));

  const run = async (fn: () => Promise<unknown>) => {
    await fn();
    setTimeout(refresh, 1500);
  };

  const actions = {
    approve: (it: Item, build: boolean) =>
      demo
        ? patchDemo(it.key, (i) => ({ ...i, labels: [...i.labels, "approved", ...(build ? ["build"] : [])] }))
        : run(() => gh!.addLabels(it.repo, it.number, build ? ["approved", "build"] : ["approved"])),

    reject: (it: Item, reason: string) =>
      demo
        ? patchDemo(it.key, () => null)
        : run(async () => {
            await gh!.comment(it.repo, it.number, `❌ **Avvisad i Agent HQ**${reason ? `\n\n${reason}` : ""}`);
            await gh!.addLabels(it.repo, it.number, ["rejected"]);
            await gh!.close(it.repo, it.number, "not_planned");
          }),

    merge: (it: Item) =>
      demo
        ? patchDemo(it.key, () => null)
        : run(async () => {
            await gh!.merge(it.repo, it.number, it.title);
            await gh!.addLabels(it.repo, it.number, ["approved"]);
          }),

    requestChanges: (it: Item, text: string) =>
      demo ? Promise.resolve() : run(() => gh!.comment(it.repo, it.number, `@claude ${text}`)),

    comment: (it: Item, text: string) =>
      demo ? Promise.resolve() : run(() => gh!.comment(it.repo, it.number, text)),

    dispatch: (repo: string, agent: string, focus: string) =>
      demo ? Promise.resolve() : run(() => gh!.dispatch(repo, agent, focus)),

    pull: (it: Item) => (demo ? Promise.resolve(null) : gh!.pull(it.repo, it.number)),

    /** Designriktningar i en design-PR: mappar under design/ som har en preview.html. */
    designDirections: async (it: Item): Promise<DesignDirection[]> => {
      if (demo) return DEMO_DIRECTIONS;
      const files = await gh!.prFiles(it.repo, it.number);
      const dirs = new Map<string, DesignDirection>();
      for (const f of files) {
        // Valfritt djup: design/<datum>-<namn>/preview.html eller design/<datum>/<namn>/preview.html
        const m = f.match(/^(design\/.+)\/(preview\.html|tokens\.css|README\.md)$/);
        if (!m) continue;
        const d = dirs.get(m[1]) ?? { path: m[1], name: prettyName(m[1]), hasPreview: false };
        if (m[2] === "preview.html") d.hasPreview = true;
        dirs.set(m[1], d);
      }
      return [...dirs.values()].filter((d) => d.hasPreview);
    },

    previewHtml: async (it: Item, dir: DesignDirection) => {
      if (demo) return demoPreview(dir.name);
      const { head } = await gh!.pull(it.repo, it.number);
      return gh!.rawFile(it.repo, `${dir.path}/preview.html`, head);
    },

    /** Mergar design-PR:en och skapar ett bygguppdrag åt implementer för vald riktning. */
    chooseDesign: async (it: Item, dir: DesignDirection, note: string) => {
      if (demo) return patchDemo(it.key, () => null);
      await gh!.merge(it.repo, it.number, it.title);
      await gh!.addLabels(it.repo, it.number, ["approved"]);
      const body = `<!-- agent-hq
${JSON.stringify({ agent: "designer", type: "design", impact: 4, effort: 3, confidence: 0.8, related: [it.number], design_path: dir.path })}
-->
## Sammanfattning
Implementera designriktningen **${dir.name}** från #${it.number} i appens riktiga tema och komponenter.

## Underlag
- Tokens: \`${dir.path}/tokens.css\`
- Förhandsvisning: \`${dir.path}/preview.html\`
- Koncept och beslut: \`${dir.path}/README.md\`
${note ? `\n## Lukas kommentar\n${note}\n` : ""}
## Acceptanskriterier
- [ ] Tokens från \`tokens.css\` är inlagda i appens Tailwind-tema (färger, typsnitt, radier, skuggor)
- [ ] Befintliga komponenter använder tokens, inga hårdkodade färger kvar
- [ ] Typsnitten laddas effektivt (få vikter, \`font-display: swap\`)
- [ ] Knappar, produktkort, navigering och hero följer förhandsvisningen
- [ ] Kontrast uppfyller WCAG AA enligt README
- [ ] Bygg, lint och tester är gröna`;
      await gh!.createIssue(it.repo, `[designer] Implementera designriktning: ${dir.name}`, body, [
        "agent-proposal",
        "type:design",
        "agent:designer",
        "approved",
        "build",
      ]);
      setTimeout(refresh, 1500);
    },
  };

  return { data, loading, demo, refresh, actions };
}

export type HqActions = ReturnType<typeof useHq>["actions"];

export type DesignDirection = { path: string; name: string; hasPreview: boolean };

function prettyName(path: string) {
  // design/2026-12-19-pro-workshop → Pro Workshop
  const slug = (path.split("/").pop() ?? path).replace(/^\d{4}-\d{2}-\d{2}-?/, "");
  return slug
    .split("-")
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

const DEMO_DIRECTIONS: DesignDirection[] = [
  { path: "design/2026-12-19-neon-arena", name: "Neon Arena", hasPreview: true },
  { path: "design/2026-12-19-pro-workshop", name: "Pro Workshop", hasPreview: true },
  { path: "design/2026-12-19-nordic-build", name: "Nordic Build", hasPreview: true },
];

function demoPreview(name: string) {
  const t: Record<string, [string, string, string, string]> = {
    "Neon Arena": ["#0b0d14", "#f2f4ff", "#ff2e88", "#28f0ff"],
    "Pro Workshop": ["#f4f6f8", "#14202e", "#1f6feb", "#f59e0b"],
    "Nordic Build": ["#faf8f5", "#1d1d1b", "#2f5d50", "#c8a97e"],
  };
  const [bg, fg, primary, accent] = t[name] ?? t["Pro Workshop"];
  return `<!doctype html><html><body style="margin:0;font-family:system-ui;background:${bg};color:${fg}">
<nav style="display:flex;justify-content:space-between;padding:18px 32px;border-bottom:1px solid ${fg}22"><b>GAMING STORE</b><span>Datorer · Komponenter · Guider</span></nav>
<section style="padding:56px 32px"><h1 style="font-size:44px;margin:0 0 12px">${name}</h1><p style="opacity:.7;max-width:520px">Demoförhandsvisning. Den riktiga kommer från designerns preview.html i PR:en.</p>
<button style="background:${primary};color:${bg};border:0;padding:12px 20px;border-radius:8px;font-weight:600">Hitta din dator</button>
<button style="background:transparent;color:${fg};border:1px solid ${fg}44;padding:12px 20px;border-radius:8px;margin-left:8px">Se alla</button></section>
<section style="display:flex;gap:16px;padding:0 32px 40px">${[1, 2, 3]
    .map(
      (i) => `<div style="flex:1;border:1px solid ${fg}22;border-radius:12px;padding:16px"><div style="height:90px;border-radius:8px;background:${accent}33"></div><p style="margin:12px 0 4px;font-weight:600">Gaming PC ${i}</p><p style="margin:0;color:${primary};font-weight:700">${12 + i * 3} 990 kr</p></div>`,
    )
    .join("")}</section></body></html>`;
}
