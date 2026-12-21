---
name: project-profile
description: Skapar eller uppdaterar projektets Agent HQ-profil (.claude/agent-hq.yaml) med mål, målgrupp, marknad, konkurrenter, stack och regler. Använd när ett projekt saknar profil, när användaren vill ändra mål/konkurrenter, eller säger "sätt upp projektprofil".
---

# Projektprofil

Alla Agent HQ-agenter läser `.claude/agent-hq.yaml` för att förstå projektet. En bra profil ger mycket bättre resultat från marknads-, konkurrent-, design- och strategiagenterna.

## Gör så här

1. Läs om `.claude/agent-hq.yaml` redan finns. Läs också `README`, `package.json`, `*.csproj` och mappstrukturen så att du kan fylla i stack och kommandon själv.
2. Fråga användaren bara om det du inte kan lista ut från koden, i en enda omgång:
   - Vad är produkten (en mening) och vem är målgruppen?
   - Vilken marknad, region och vilket språk?
   - Vilka 3–6 konkurrenter (namn och URL)? Föreslå gärna egna om användaren inte vet: sök på webben.
   - Mål för de kommande 3 månaderna?
   - Ton och känsla för varumärket?
   - Filer eller mappar agenterna aldrig får röra?
3. Skriv filen efter mallen nedan. Behåll befintliga värden som användaren inte bett dig ändra.
4. Visa en kort sammanfattning och påminn om att committa filen.

## Mall

```yaml
version: 1
project:
  name: ""            # visningsnamn
  slug: ""            # kort id, t.ex. gaming-store
  pitch: ""           # en mening
  stage: idea | building | pre-launch | live
  audience: ""
  market:
    region: ""
    language: ""
    currency: ""
  goals:
    - ""
  brand:
    tone: ""
    keywords: []
  urls:
    production: ""
    staging: ""

stack:
  frontend: ""
  backend: ""
  hosting: ""

commands:            # används av agenter för att bygga och testa
  install: ""
  build: ""
  test: ""
  lint: ""

related_repos:       # andra repon i samma projekt som agenterna får LÄSA, t.ex. backend
  - ""               # "ägare/repo" – kräver secreten AGENT_HQ_TOKEN med läsåtkomst

competitors:
  - name: ""
    url: ""
    notes: ""

agents:
  max_proposals_per_run: 3
  enabled: [bug-hunter, code-analyst, security-auditor, test-writer, ux-auditor,
            market-analyst, competitor-analyst, strategist, feature-ideator,
            designer, chief-of-staff, implementer, code-reviewer]
  focus: []          # områden att prioritera just nu, t.ex. [checkout, seo]

rules:
  never_touch: []    # globs, t.ex. ["infra/**", ".env*"]
  require_tests_for_code_changes: true
  max_files_changed_per_pr: 15

style:               # projektspecifika avvikelser från dev-crew:code-style
  notes: []
```
