---
name: ideate-features
description: Tar fram och prioriterar nya feature-idéer utifrån kodbasen, målgruppen, marknaden, konkurrentgap och strategin. Varje idé har användarberättelse, acceptanskriterier och impact/effort. Använd för "kom på nya features", "vad borde vi bygga härnäst", "idéer för att växa".
argument-hint: "[--auto] [tema/område]"
---

# Feature-idéer

Argument: `$ARGUMENTS`

## Underlag

1. `.claude/agent-hq.yaml`: mål, målgrupp, stadie (`stage`), fokus.
2. Vad som redan finns: routes, sidor, features och API-endpoints i koden.
3. Senaste rapporterna från `strategist`, `competitor-analyst`, `market-analyst` och `ux-auditor` (`gh issue list --label agent-report --state all --limit 10`).
4. Öppna, godkända och avvisade förslag (undvik dubbletter och respektera avslag, se `hq:proposal-protocol`).

## Generera brett, välj smalt

Ta fram 10–15 kandidater internt med de här linserna:
- **Konkurrentgap**: vad konkurrenterna har som vi saknar, och vad *ingen* har.
- **Målgruppens jobb**: vad försöker kunden få gjort? (T.ex. "bygga en dator som klarar spel X i 144 fps under 15 000 kr".)
- **Tratten**: upptäckt → produktsida → varukorg → checkout → efterköp. Var läcker det?
- **Lojalitet och återkomst**: konton, önskelistor, prisbevakning, bygghistorik.
- **Differentierare**: det som kan bli "vår grej".
- **Snabba vinster**: små saker med stor effekt.

Poängsätt med **RICE-light**: impact (1–5), confidence (0–1), effort (1–5). Prioritet = impact × confidence / effort. Ta hänsyn till `stage`: före lansering går grundfunktioner och förtroende före avancerade features.

Välj de bästa (högst `max_proposals_per_run`).

## Format per idé

- **Titel** som beskriver värdet ("Prisbevakning på komponenter", inte "Notifieringssystem")
- **Problem och evidens**: varför nu, med länkar till rapporter och konkurrenter
- **Användarberättelse**: Som <roll> vill jag <mål> så att <värde>
- **Acceptanskriterier** som checklista
- **Teknisk skiss**: vilka delar av koden berörs, nya endpoints och datamodell
- **Mätvärde**: hur vi vet att det fungerade
- **MVP jämfört med fullversion**

## Leverans

- **Interaktivt**: topplistan i en tabell, sedan detaljer för de 3–5 bästa.
- **`--auto`**: en issue per idé enligt `hq:proposal-protocol`, agent `feature-ideator`, `type:feature`.
