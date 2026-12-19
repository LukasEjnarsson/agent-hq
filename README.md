# 🤖 Agent HQ

Lukas egna team av Claude-agenter. Skills och agenter för att skriva, granska och analysera kod, ta fram design, analysera marknad och konkurrenter och ta fram strategi. Allt kan köras automatiskt på schema, och du godkänner resultatet i en konsol.

```
┌──────────────────────────────┐   installeras som plugin   ┌──────────────────────────┐
│  agent-hq (det här repot)    │ ─────────────────────────▶ │  Ditt projekt-repo       │
│  plugins/dev-crew            │                            │  .claude/agent-hq.yaml   │
│  plugins/product-crew        │                            │  .github/workflows/      │
│  plugins/hq                  │                            │    agent-hq-*.yml        │
│  console/  (webbapp)         │                            └────────────┬─────────────┘
└──────────────────────────────┘                                         │ GitHub Actions (cron)
          ▲                                                              ▼
          │ GitHub API: läser issues/PR:er/status,          Agenter skapar issues, PR:er,
          └──────────── godkänner, avvisar, mergar ──────── rapporter och live-status
```

## Innehåll

| Plugin | Skills (`/plugin:skill`) | Agenter |
|---|---|---|
| **dev-crew** | `code-style`, `review-code`, `analyze-code`, `hunt-bugs`, `write-tests`, `security-audit`, `implement-feature` | code-reviewer, code-analyst, bug-hunter, test-writer, security-auditor, implementer |
| **product-crew** | `design-system`, `ideate-features`, `ux-audit`, `market-analysis`, `competitor-analysis`, `strategy` | designer, feature-ideator, ux-auditor, market-analyst, competitor-analyst, strategist |
| **hq** | `project-profile`, `proposal-protocol`, `morning-brief`, `setup-project` | chief-of-staff |

Varje skill fungerar på två sätt:
- **Interaktivt** när du kodar: `/dev-crew:review-code`, `/product-crew:competitor-analysis inet.se` och så vidare. Resultatet kommer i chatten.
- **Autonomt** med `--auto`: resultatet levereras som GitHub-issue eller PR enligt `hq:proposal-protocol`, och du godkänner det i konsolen.

## Schema (standard, ändras i workflow-filerna)

| När (svensk vintertid) | Vad |
|---|---|
| Varje natt 02:00 | bug-hunter, security-auditor, test-writer |
| Söndag natt 03:00 | market-analyst, competitor-analyst, ux-auditor, code-analyst → strategist → feature-ideator |
| Vardagar 06:30 | chief-of-staff: morgonbrief |
| Vid varje PR | code-reviewer |
| När du klickar *Godkänn & bygg* | implementer bygger och öppnar en PR |
| När du klickar *Godkänn* på en feature | synkas till Linear |
| När du klickar *Begär ändringar* | agenten uppdaterar PR:en |
| *Kör nu* i konsolen | valfri agent, direkt |

## Kom igång

### 1. Lägg upp repot på GitHub
```bash
cd agent-hq
git init && git add . && git commit -m "feat: Agent HQ v0.1"
gh repo create agent-hq --public --source=. --push
```
> Ett **publikt** repo är enklast eftersom GitHub Actions i dina projekt-repon då kan hämta pluginen utan extra token. Repot innehåller bara instruktioner, inga hemligheter.

### 2. Använd skills lokalt i Claude Code
```bash
claude plugin marketplace add <ditt-användarnamn>/agent-hq
claude plugin install dev-crew@lukas-hq
claude plugin install product-crew@lukas-hq
claude plugin install hq@lukas-hq
```

### 3. Installera agenterna i ett projekt (börja med gaming-butiken)
Öppna projektet i Claude Code och kör:
```
/hq:setup-project
```
Skillen skapar `.claude/agent-hq.yaml`, kopierar in workflows, skapar etiketter och listar vad du behöver lägga in under **Settings → Secrets and variables → Actions**:

| Namn | Typ | Vad |
|---|---|---|
| `CLAUDE_CODE_OAUTH_TOKEN` | secret | Från `claude setup-token`. Använder din Claude-prenumeration. Alternativt `ANTHROPIC_API_KEY`. |
| `AGENT_HQ_TOKEN` | secret | Fine-grained PAT (Contents, Issues, Pull requests och Actions: read/write). Gör att agenternas PR:er triggar kodgranskning. |
| `LINEAR_API_KEY` | secret | Linear → Settings → API → Personal API keys |
| `LINEAR_TEAM_ID` | variabel | Teamets UUID i Linear |
| `AGENT_HQ_MARKETPLACE` | variabel | `https://github.com/<du>/agent-hq.git` |

Installera också Claude GitHub-appen: kör `/install-github-app` i Claude Code.

Testa: **Actions → Agent HQ – kör agent → Run workflow → chief-of-staff**.

### 4. Starta konsolen
```bash
cd console
npm install
npm run dev        # http://localhost:5174
```
Utan token visas demodata. Gå till **Inställningar**, klistra in en fine-grained PAT och lägg till dina repon (`lukas/gaming-store`).

## Säkerhet och kontroll

- Agenter pushar **aldrig** till `main`. All kod går via PR och du mergar.
- `rules.never_touch` i projektprofilen skyddar känsliga filer.
- Avvisade förslag med din motivering läses av agenterna, så att de inte föreslår samma sak igen.
- `max_proposals_per_run` håller inkorgen hanterbar.
- `--max-turns` och `timeout-minutes` begränsar kostnad och tid per körning.
- Konsolens token sparas bara i din webbläsare. Kör konsolen lokalt eller bakom inloggning (t.ex. Cloudflare Access), inte öppet på internet.

## Kostnad

Varje agentkörning förbrukar tokens från din prenumeration eller ditt API-konto, och Actions-minuter (gratis upp till en gräns för privata repon, obegränsat för publika). Börja med morgonbrief och nattagenterna i ett projekt, se vad det kostar, och skala upp sedan.

## Lägga till en egen agent

1. Skapa `plugins/<plugin>/skills/<namn>/SKILL.md` med frontmatter (`name`, `description`) och instruktioner. Följ mönstret med `--auto` och `hq:proposal-protocol`.
2. Valfritt: skapa `plugins/<plugin>/agents/<namn>.md` med persona.
3. Lägg till ett jobb i en workflow och ett alternativ i `agent-hq-manual.yml`.
4. Lägg till agenten i `console/src/lib/agents.ts` och i `setup-labels.sh`.
5. Höj `version` i pluginens `plugin.json`.

Mer i [docs/architecture.md](docs/architecture.md).
