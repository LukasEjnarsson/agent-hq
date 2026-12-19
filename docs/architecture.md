# Arkitektur

## Varför GitHub som "databas"?

Allt agenterna producerar blir **issues, PR:er, etiketter och kommentarer** i projektets repo. Det ger:
- ingen egen server eller databas att drifta,
- historik och spårbarhet gratis,
- att du kan godkänna från GitHub-appen i mobilen också,
- att konsolen bara är ett tunt gränssnitt ovanpå GitHub API.

Nackdelen är att "live" är polling (var 20:e sekund) i stället för push. Behövs riktig realtid senare kan en liten worker (Cloudflare Worker) ta emot GitHub-webhooks och pusha via SSE.

## Dataflöde

```
cron ─▶ agent-hq-nightly/weekly/morning.yml
          └─▶ agent-hq-run.yml (återanvändbar)
                ├─ status.sh "Startar"           ──▶ kommentar i issuen "agent-hq:status"
                ├─ claude-code-action + plugins
                │    └─ /<plugin>:<skill> --auto
                │         ├─ status.sh "Läser X" ──▶ uppdaterar samma kommentar
                │         ├─ gh issue create     ──▶ förslag (agent-proposal) / rapport (agent-report)
                │         └─ gh pr create        ──▶ kodändring (agent-proposal)
                └─ status.sh "Klar (success)"

konsol ─▶ GitHub API
          ├─ läser:   issues?labels=agent-proposal|agent-report, status-kommentarer, actions/runs
          └─ skriver: etiketter (approved/build/rejected), kommentarer (@claude …), merge, workflow_dispatch

etikett approved ─▶ agent-hq-approvals.yml ─▶ linear-sync.mjs ─▶ Linear-issue
etikett build    ─▶ agent-hq-approvals.yml ─▶ implementer      ─▶ PR
PR öppnad        ─▶ agent-hq-review.yml    ─▶ code-reviewer    ─▶ review-kommentar
"@claude …"      ─▶ agent-hq-review.yml    ─▶ claude-code-action uppdaterar PR:en
```

## Kontrakt mellan agenter och konsol

**Etiketter**: `agent-proposal` / `agent-report`, `type:<typ>`, `agent:<namn>`, och statusetiketterna `approved`, `build`, `in-progress`, `rejected`, `in-linear` och `needs-changes`.

**Metadata** först i varje issue/PR:
```
<!-- agent-hq
{"agent":"bug-hunter","type":"bug","impact":4,"effort":2,"confidence":0.8,"area":"checkout"}
-->
```
Rapporter kan lägga till `scores` (Lighthouse) och `matrix` (konkurrentmatris), som konsolen visualiserar.

**Live-status**: en kommentar per (körning, agent) i issuen med etiketten `agent-hq:status`:
```
<!-- agent-hq-status run:123 agent:bug-hunter state:running -->
**bug-hunter** · körning 123 · `running`

- 01:02 Startar bug-hunter
- 01:04 Läser checkout-flödet
```

## Nästa steg (idéer)

- **Kostnadsvy** i konsolen: läs `total_cost_usd` från actionens körlogg och visa per agent och vecka.
- **Lärande**: en veckovis "retro"-agent som läser godkända och avvisade förslag och föreslår ändringar i skills och projektprofil.
- **Fler projekt**: konsolen stöder redan flera repon. Lägg bara till dem i inställningarna.
- **Notiser**: en push eller ett Slack-meddelande när något med `severity: critical` dyker upp.
- **Hosting av konsolen**: Cloudflare Pages + Cloudflare Access (inloggning), plus en Worker som håller GitHub-token på serversidan.
