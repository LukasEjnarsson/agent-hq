---
name: analyze-code
description: Analyserar en kodbas på arkitektur, teknisk skuld, komplexitet, hotspots, beroenden och testtäckning och ger en prioriterad förbättringsplan. Använd för "analysera koden", "hur mår kodbasen", "teknisk skuld", "vad borde vi refaktorera", "förklara arkitekturen".
argument-hint: "[--auto] [område/mapp]"
---

# Kodanalys

Argument: `$ARGUMENTS`. Är ett område eller en mapp angivet: fokusera där.

## 1. Kartlägg (rapportera status)

- Struktur: `git ls-files | head -500`, mappträd, entrypoints, routing, DI-registrering.
- Stack och beroenden: `package.json`, `*.csproj`, lockfiler. Notera gamla major-versioner.
- Storlek: rader per mapp (`git ls-files | xargs wc -l 2>/dev/null | sort -n | tail -30`).
- **Hotspots**: filer som ändras ofta *och* är stora. Det är där buggar bor:
  ```bash
  git log --since="6 months ago" --name-only --pretty=format: | sort | uniq -c | sort -rn | head -25
  ```
- Tester: var de finns, ungefärlig täckning (kör `commands.test` med coverage om det går snabbt).

## 2. Bedöm

| Dimension | Titta efter |
|---|---|
| Arkitektur | Lagerbrott, cirkulära beroenden, features som importerar varandras internals, affärslogik i UI eller controllers |
| Komplexitet | Funktioner > 60 rader, djup nästling, god-komponenter och god-klasser, långa parameterlistor |
| Duplicering | Samma logik på flera ställen (validering, prisberäkning, formatering) |
| Robusthet | Felhantering, loggning, timeouts och retries mot externa tjänster |
| Testbarhet | Hårdkodade beroenden, saknade tester på kritiska flöden (betalning, auth, order) |
| Drift | Konfiguration, hälsokontroller, migrationer, build-tid, bundle-storlek |

## 3. Prioritera

Bedöm varje fynd med **impact** (risk/kostnad om det lämnas) och **effort**. Ge en plan i tre nivåer: *snabba vinster (< 1 h)*, *nästa sprint*, *större förändringar*.

## Leverans

- **Interaktivt**: en rapport med arkitekturöversikt (gärna ett Mermaid-diagram), topp-10-fynd och plan.
- **`--auto`**: en rapport (`type:report`, agent `code-analyst`) enligt `hq:proposal-protocol`, plus **högst** `max_proposals_per_run` förslag för de viktigaste fynden (`type:refactor` via issue; inga PR:er från analysagenten).
