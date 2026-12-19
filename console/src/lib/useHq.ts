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
  };

  return { data, loading, demo, refresh, actions };
}

export type HqActions = ReturnType<typeof useHq>["actions"];
