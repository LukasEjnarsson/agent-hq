---
name: design-system
description: Tar fram designriktning och designsystem anpassat till projektet (målgrupp, varumärke, konkurrenter). 2–3 riktningar med färger, typografi, tokens för Tailwind, komponentstil och en HTML-förhandsvisning. Använd för "ta fram en design", "designförslag", "designsystem", "ny look", "färgpalett".
argument-hint: "[--auto] [riktning/brief] [sida/komponent]"
---

# Designsystem per projekt

Argument: `$ARGUMENTS`

## 1. Förstå sammanhanget

- `.claude/agent-hq.yaml`: målgrupp, `brand.tone`, `brand.keywords`, marknad, konkurrenter.
- Befintlig design: Tailwind-tema (`@theme` i CSS eller `tailwind.config`), globala stilar, befintliga komponenter. Finns det redan ett designsystem: **utveckla det** i stället för att börja om, om inte annat begärs.
- Senaste konkurrentrapporten (`gh issue list --label agent-report --label agent:competitor-analyst --state all --limit 1`): hur ser konkurrenterna ut? Målet är att **sticka ut** men fortfarande kännas rätt för målgruppen.

## 2. Ta fram 2–3 tydligt olika riktningar

Varje riktning ska ha ett namn och en tydlig idé, inte bara olika färger. Exempel för en gamingbutik: *"Neon Arena"* (mörk, energisk, RGB-accenter), *"Pro Workshop"* (ren, teknisk, specfokuserad, förtroende), *"Nordic Build"* (ljus, premium, minimalistisk).

Per riktning:
- **Koncept**: 2–3 meningar. Vem tilltalas, och varför det skiljer sig från konkurrenterna.
- **Färger**: bas/yta, text, primär, accent, status (success/warning/danger). Kontroll av WCAG AA-kontrast för text (≥ 4.5:1) och UI (≥ 3:1). Ange kvoterna.
- **Typografi**: rubrik- och brödtypsnitt (gratis, t.ex. Google Fonts), skala (t.ex. 12/14/16/20/24/32/48), vikter.
- **Form**: radier, skuggor, spacing-skala, densitet.
- **Komponentkänsla**: knappar, kort, produktkort, navigering, formulär.
- **Bild och ikoner**: stil på produktbilder och ikonbibliotek (t.ex. Lucide).
- **Motion**: subtil, med respekt för `prefers-reduced-motion`.

## 3. Leverabler (per riktning, i `design/<ÅÅÅÅ-MM-DD>-<slug>/`)

- `tokens.css`: Tailwind v4 `@theme { --color-...; --font-...; --radius-... }` (eller `tailwind.config`-utdrag om projektet kör v3)
- `preview.html`: **fristående** sida (Tailwind via CDN eller inline-CSS) som visar palett, typografi, knappar, ett produktkort, en navbar och en hero, så att Lukas kan öppna den direkt i webbläsaren
- `README.md`: koncept, beslut, kontrastkvoter, hur riktningen implementeras

Läs [references/principles.md](references/principles.md) innan du designar.

## Leverans

- **Interaktivt**: beskriv riktningarna och skapa filerna. Fråga vilken Lukas gillar och iterera.
- **`--auto`** enligt `hq:proposal-protocol`, agent `designer`: **en** PR med etiketterna `agent-proposal`, `type:design` och `agent:designer`, som innehåller alla riktningar. Konsolen hittar riktningarna via sökvägen `design/<ÅÅÅÅ-MM-DD>-<slug>/preview.html`, så håll exakt den strukturen. Lista dem också i metadata:
  `"directions":[{"name":"Pro Workshop","path":"design/2026-12-19-pro-workshop"},...],"recommended":"Pro Workshop"`
  I PR-texten finns en jämförelsetabell och din rekommendation med motivering. Ändra **inte** appens riktiga tema i samma PR. När Lukas väljer en riktning i konsolen mergas PR:en och implementer får ett bygguppdrag.
- **Budget**: skriv alla filer för en riktning innan du börjar på nästa, och committa efter varje riktning, så att arbetet inte går förlorat om körningen når sin stegräkning.
