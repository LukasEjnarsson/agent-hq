import type { Activity } from "./types";

const STALE_MS = 90 * 60_000; // en "running" som inte uppdaterats på 90 min räknas som död
const DONE_MS = 3 * 3600_000; // hur länge en lyckad körning visas som "klar"
const FAILED_MS = 24 * 3600_000; // hur länge en misslyckad körning syns

export function latestByAgent(activities: Activity[]) {
  const map = new Map<string, Activity>();
  for (const a of activities) {
    const cur = map.get(a.agent);
    if (!cur || a.updatedAt > cur.updatedAt) map.set(a.agent, a);
  }
  return map;
}

export function isLive(a?: Activity) {
  return !!a && a.state === "running" && Date.now() - new Date(a.updatedAt).getTime() < STALE_MS;
}

export type Mode = "working" | "done" | "failed" | "idle";

/** Vad en agent "gör" i världen just nu. */
export function agentMode(a?: Activity): Mode {
  if (!a) return "idle";
  if (isLive(a)) return "working";
  const age = Date.now() - new Date(a.updatedAt).getTime();
  if (a.state === "failure" && age < FAILED_MS) return "failed";
  if (a.state === "success" && age < DONE_MS) return "done";
  return "idle";
}
