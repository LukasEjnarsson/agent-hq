---
name: setup-project
description: Installerar Agent HQ i det aktuella projektet. Skapar projektprofil, kopierar GitHub Actions-workflows för schemalagda agenter, skapar etiketter och listar vilka secrets som behövs. Använd när användaren säger "sätt upp agent hq", "installera agenterna i det här projektet" eller liknande.
disable-model-invocation: true
---

# Installera Agent HQ i ett projekt

Mallfilerna finns i plugin-katalogen: `${CLAUDE_PLUGIN_ROOT}/templates/project/`.

## Steg

1. **Kontrollera förutsättningar**: git-repo med GitHub-remote (`gh repo view --json nameWithOwner`), och att `gh` är inloggat.
2. **Projektprofil**: saknas `.claude/agent-hq.yaml`, kör skillen `hq:project-profile` först.
3. **Kopiera mallar** (skriv inte över befintliga filer utan att fråga):
   ```bash
   cp -rn "${CLAUDE_PLUGIN_ROOT}/templates/project/.github/." .github/
   chmod +x .github/agent-hq/*.sh
   ```
4. **Anpassa scheman** i `.github/workflows/agent-hq-*.yml` om användaren vill ha andra tider. Cron är i UTC: Stockholm är UTC+1 på vintern och UTC+2 på sommaren.
5. **Etiketter**: `bash .github/agent-hq/setup-labels.sh`
6. **Status-issue**: skapas automatiskt första gången en agent kör.
7. **Berätta vilka secrets och variabler som behövs** (Settings → Secrets and variables → Actions):
   - Secret `CLAUDE_CODE_OAUTH_TOKEN` (skapas med `claude setup-token`, använder din Claude-prenumeration) **eller** `ANTHROPIC_API_KEY`
   - Secret `AGENT_HQ_TOKEN` (valfri, rekommenderas): en fine-grained PAT med Contents, Issues, Pull requests och Actions read/write. Krävs för att agenternas PR:er ska trigga kodgranskning.
   - Secret `LINEAR_API_KEY` och variabel `LINEAR_TEAM_ID` (för Linear-synk av godkända features)
   - Variabel `AGENT_HQ_MARKETPLACE` = `https://github.com/<ägare>/agent-hq.git`
   - Installera Claude GitHub-appen: kör `/install-github-app` i Claude Code
   - **Settings → Actions → General → Workflow permissions**: välj *Read and write permissions* och kryssa i *Allow GitHub Actions to create and approve pull requests*. Annars kan agenterna inte skapa PR:er.
   - Workflow-filerna måste ligga på **default-branchen** (`main` eller `master`) innan schemat och "Kör nu" fungerar
8. **Committa** på en branch och föreslå en PR: `chore: install Agent HQ`.
9. Avsluta med att tipsa om att köra workflowen **Agent HQ – kör agent** manuellt med `chief-of-staff` som första test.
