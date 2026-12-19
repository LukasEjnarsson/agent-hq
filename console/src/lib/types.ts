export type Settings = {
  token: string;
  repos: string[]; // "owner/repo"
  pollSeconds: number;
};

export type Meta = {
  agent?: string;
  type?: string;
  impact?: number;
  effort?: number;
  confidence?: number;
  area?: string;
  severity?: string;
  scores?: Record<string, number>;
  matrix?: Record<string, Record<string, number>>;
  [key: string]: unknown;
};

export type Item = {
  key: string; // repo#number
  repo: string;
  number: number;
  title: string;
  body: string;
  url: string;
  isPR: boolean;
  state: "open" | "closed";
  labels: string[];
  type: string;
  agent: string;
  meta: Meta;
  createdAt: string;
  updatedAt: string;
};

export type ActivityState = "running" | "success" | "failure" | "cancelled" | "unknown";

export type Activity = {
  repo: string;
  agent: string;
  runId: string;
  state: ActivityState;
  lines: { time: string; text: string }[];
  updatedAt: string;
};

export type Run = {
  repo: string;
  id: number;
  name: string;
  status: string; // queued | in_progress | completed
  conclusion: string | null;
  createdAt: string;
  url: string;
};

export type PullInfo = {
  mergeable: boolean | null;
  mergeableState: string;
  additions: number;
  deletions: number;
  changedFiles: number;
  head: string;
  draft: boolean;
};

export type HqData = {
  items: Item[];
  activities: Activity[];
  runs: Run[];
  errors: string[];
  loadedAt: string | null;
};
