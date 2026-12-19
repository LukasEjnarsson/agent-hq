import type { Activity, ActivityState, Item, Meta, PullInfo, Run } from "./types";

const API = "https://api.github.com";

export class GitHub {
  constructor(private token: string) {}

  private async req<T>(path: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(path.startsWith("http") ? path : `${API}${path}`, {
      ...init,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${this.token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`${res.status} ${path}: ${text.slice(0, 200)}`);
    }
    return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
  }

  // ---------- Läsning ----------

  async items(repo: string, label: string, state: "open" | "all" = "open", perPage = 100): Promise<Item[]> {
    const raw = await this.req<GhIssue[]>(
      `/repos/${repo}/issues?labels=${encodeURIComponent(label)}&state=${state}&per_page=${perPage}&sort=created&direction=desc`,
    );
    return raw.map((i) => toItem(repo, i));
  }

  async activities(repo: string): Promise<Activity[]> {
    const issues = await this.req<GhIssue[]>(`/repos/${repo}/issues?labels=agent-hq%3Astatus&state=open&per_page=1`);
    if (!issues.length) return [];
    const since = new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString();
    const comments = await this.req<GhComment[]>(
      `/repos/${repo}/issues/${issues[0].number}/comments?since=${since}&per_page=100`,
    );
    return comments.map((c) => parseActivity(repo, c)).filter((a): a is Activity => a !== null);
  }

  async runs(repo: string): Promise<Run[]> {
    const data = await this.req<{ workflow_runs: GhRun[] }>(`/repos/${repo}/actions/runs?per_page=30`);
    return data.workflow_runs
      .filter((r) => r.name.startsWith("Agent HQ"))
      .map((r) => ({
        repo,
        id: r.id,
        name: r.name,
        status: r.status,
        conclusion: r.conclusion,
        createdAt: r.created_at,
        url: r.html_url,
      }));
  }

  async pull(repo: string, number: number): Promise<PullInfo> {
    const p = await this.req<GhPull>(`/repos/${repo}/pulls/${number}`);
    return {
      mergeable: p.mergeable,
      mergeableState: p.mergeable_state,
      additions: p.additions,
      deletions: p.deletions,
      changedFiles: p.changed_files,
      head: p.head.ref,
      draft: p.draft,
    };
  }

  async prFiles(repo: string, number: number): Promise<string[]> {
    const files = await this.req<{ filename: string; status: string }[]>(`/repos/${repo}/pulls/${number}/files?per_page=100`);
    return files.filter((f) => f.status !== "removed").map((f) => f.filename);
  }

  async rawFile(repo: string, path: string, ref: string): Promise<string> {
    const res = await fetch(`${API}/repos/${repo}/contents/${encodeURI(path)}?ref=${encodeURIComponent(ref)}`, {
      headers: { Accept: "application/vnd.github.raw+json", Authorization: `Bearer ${this.token}` },
    });
    if (!res.ok) throw new Error(`${res.status} ${path}`);
    return res.text();
  }

  createIssue(repo: string, title: string, body: string, labels: string[]) {
    return this.req<{ number: number; html_url: string }>(`/repos/${repo}/issues`, {
      method: "POST",
      body: JSON.stringify({ title, body, labels }),
    });
  }

  async defaultBranch(repo: string): Promise<string> {
    const r = await this.req<{ default_branch: string }>(`/repos/${repo}`);
    return r.default_branch;
  }

  // ---------- Beslut ----------

  addLabels(repo: string, number: number, labels: string[]) {
    return this.req(`/repos/${repo}/issues/${number}/labels`, { method: "POST", body: JSON.stringify({ labels }) });
  }

  comment(repo: string, number: number, body: string) {
    return this.req(`/repos/${repo}/issues/${number}/comments`, { method: "POST", body: JSON.stringify({ body }) });
  }

  close(repo: string, number: number, reason: "completed" | "not_planned" = "not_planned") {
    return this.req(`/repos/${repo}/issues/${number}`, {
      method: "PATCH",
      body: JSON.stringify({ state: "closed", state_reason: reason }),
    });
  }

  merge(repo: string, number: number, title: string) {
    return this.req(`/repos/${repo}/pulls/${number}/merge`, {
      method: "PUT",
      body: JSON.stringify({ merge_method: "squash", commit_title: `${title} (#${number})` }),
    });
  }

  async dispatch(repo: string, agent: string, focus: string) {
    const ref = await this.defaultBranch(repo);
    return this.req(`/repos/${repo}/actions/workflows/agent-hq-manual.yml/dispatches`, {
      method: "POST",
      body: JSON.stringify({ ref, inputs: { agent, focus } }),
    });
  }
}

// ---------- Tolkning ----------

type GhIssue = {
  number: number;
  title: string;
  body: string | null;
  html_url: string;
  state: "open" | "closed";
  labels: { name: string }[];
  created_at: string;
  updated_at: string;
  pull_request?: unknown;
};
type GhComment = { body: string; updated_at: string };
type GhRun = { id: number; name: string; status: string; conclusion: string | null; created_at: string; html_url: string };
type GhPull = {
  mergeable: boolean | null;
  mergeable_state: string;
  additions: number;
  deletions: number;
  changed_files: number;
  head: { ref: string };
  draft: boolean;
};

export function parseMeta(body: string): Meta {
  const m = body.match(/<!--\s*agent-hq\s*([\s\S]*?)-->/);
  if (!m) return {};
  try {
    return JSON.parse(m[1].trim());
  } catch {
    return {};
  }
}

export function stripMeta(body: string) {
  return body.replace(/<!--[\s\S]*?-->/g, "").trim();
}

function toItem(repo: string, i: GhIssue): Item {
  const body = i.body ?? "";
  const labels = i.labels.map((l) => l.name);
  const meta = parseMeta(body);
  const typeLabel = labels.find((l) => l.startsWith("type:"))?.slice(5);
  const agentLabel = labels.find((l) => l.startsWith("agent:"))?.slice(6);
  return {
    key: `${repo}#${i.number}`,
    repo,
    number: i.number,
    title: i.title.replace(/^\[[^\]]+\]\s*/, ""),
    body,
    url: i.html_url,
    isPR: Boolean(i.pull_request),
    state: i.state,
    labels,
    type: typeLabel ?? meta.type ?? "feature",
    agent: agentLabel ?? meta.agent ?? "okänd",
    meta,
    createdAt: i.created_at,
    updatedAt: i.updated_at,
  };
}

function parseActivity(repo: string, c: GhComment): Activity | null {
  const m = c.body.match(/<!--\s*agent-hq-status run:(\S+) agent:(\S+) state:(\S+)\s*-->/);
  if (!m) return null;
  const lines = c.body
    .split("\n")
    .filter((l) => l.startsWith("- "))
    .map((l) => {
      const mm = l.match(/^- (\d\d:\d\d) (.*)$/);
      if (!mm) return { time: "", text: l.slice(2) };
      // Statusraderna skrivs i UTC – visa lokal tid.
      const d = new Date(`${c.updated_at.slice(0, 10)}T${mm[1]}:00Z`);
      const time = isNaN(d.getTime()) ? mm[1] : d.toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" });
      return { time, text: mm[2] };
    });
  const known: ActivityState[] = ["running", "success", "failure", "cancelled"];
  const state = (known.includes(m[3] as ActivityState) ? m[3] : "unknown") as ActivityState;
  return { repo, runId: m[1], agent: m[2], state, lines, updatedAt: c.updated_at };
}
