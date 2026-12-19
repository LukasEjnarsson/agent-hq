// Agent HQ – skapar en Linear-issue av en godkänd GitHub-issue.
// Körs av agent-hq-approvals.yml. Kräver LINEAR_API_KEY (secret) och LINEAR_TEAM_ID (variabel).
import { execFileSync } from "node:child_process";

const {
  LINEAR_API_KEY,
  LINEAR_TEAM_ID,
  REPO,
  ISSUE_NUMBER,
  ISSUE_TITLE = "",
  ISSUE_URL = "",
  ISSUE_BODY = "",
} = process.env;

if (!LINEAR_API_KEY || !LINEAR_TEAM_ID) {
  console.log("LINEAR_API_KEY eller LINEAR_TEAM_ID saknas – hoppar över Linear-synk.");
  process.exit(0);
}

// Metadata-blocket från agenten: <!-- agent-hq {...} -->
const metaMatch = ISSUE_BODY.match(/<!--\s*agent-hq\s*([\s\S]*?)-->/);
let meta = {};
try {
  meta = metaMatch ? JSON.parse(metaMatch[1].trim()) : {};
} catch {
  meta = {};
}

// Linear-prioritet: 1 = Urgent, 2 = High, 3 = Medium, 4 = Low
const ratio = (meta.impact ?? 3) / Math.max(meta.effort ?? 3, 1);
const severityUrgent = ["critical", "high"].includes(meta.severity);
const priority = severityUrgent ? 1 : ratio >= 2 ? 2 : ratio >= 1 ? 3 : 4;

const cleanBody = ISSUE_BODY.replace(/<!--[\s\S]*?-->/g, "").trim();
const description = [
  `**Från Agent HQ** · ${meta.agent ?? "agent"} · [GitHub #${ISSUE_NUMBER}](${ISSUE_URL})`,
  meta.impact ? `Impact ${meta.impact}/5 · Effort ${meta.effort ?? "?"}/5 · Confidence ${meta.confidence ?? "?"}` : "",
  "",
  cleanBody,
]
  .filter((l) => l !== undefined)
  .join("\n");

const title = ISSUE_TITLE.replace(/^\[[^\]]+\]\s*/, "");

const res = await fetch("https://api.linear.app/graphql", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: LINEAR_API_KEY },
  body: JSON.stringify({
    query: `mutation Create($input: IssueCreateInput!) {
      issueCreate(input: $input) { success issue { identifier url } }
    }`,
    variables: { input: { teamId: LINEAR_TEAM_ID, title, description, priority } },
  }),
});

const json = await res.json();
const issue = json?.data?.issueCreate?.issue;
if (!res.ok || !issue) {
  console.error("Linear svarade med fel:", JSON.stringify(json));
  process.exit(1);
}

console.log(`Skapade ${issue.identifier}: ${issue.url}`);

const gh = (...args) => execFileSync("gh", args, { stdio: "inherit" });
gh("issue", "comment", ISSUE_NUMBER, "-R", REPO, "--body", `📋 Tillagd i Linear som [${issue.identifier}](${issue.url}).`);
gh("issue", "edit", ISSUE_NUMBER, "-R", REPO, "--add-label", "in-linear");
