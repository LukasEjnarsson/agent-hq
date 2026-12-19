---
name: competitor-analysis
description: Analyserar konkurrenters produkter och webbplatser (features, sortiment, priser, UX, prestanda, SEO, marknadsföring, recensioner) och jämför med vårt projekt i en "var står vi"-matris. Kan följa förändringar över tid. Använd för "analysera konkurrenterna", "jämför oss med X", "vad gör Y bättre", "kolla in den här sajten".
argument-hint: "[--auto] [konkurrent/url ...]"
---

# Konkurrentanalys

Argument: `$ARGUMENTS`. Anges konkurrenter eller URL:er: analysera dem. Annars `competitors` i `.claude/agent-hq.yaml`. Saknas listan: hitta 4–6 relevanta konkurrenter via webbsökning och föreslå att de läggs in i profilen.

## Per konkurrent (rapportera status per konkurrent)

Besök sajten med Playwright MCP om den finns (startsida, kategorisida, produktsida, varukorg upp till betalsteget, aldrig vidare), annars WebFetch. Ta skärmdumpar för din egen analys.

| Område | Vad du tittar på |
|---|---|
| Erbjudande | Värdeproposition, målgrupp, sortimentets bredd och djup, unika tjänster (t.ex. PC-byggtjänst, konfigurator, montering, garanti, finansiering) |
| Pris | Prisnivå på 5–10 jämförbara referensprodukter (samma modeller), frakt, fri-frakt-gräns, kampanjer |
| UX | Navigering, sök och filter, produktsidans kvalitet, konfigurator, checkout-steg, betalsätt, mobil |
| Förtroende | Recensioner (Trustpilot, Google, Prisjakt), garantier, returer, kundtjänstkanaler, leveranstider |
| Prestanda och SEO | Lighthouse-poäng för startsida och produktsida (se `product-crew:ux-audit`), strukturerad data, synlighet på viktiga sökord |
| Marknadsföring | Kanaler (YouTube, TikTok, Instagram, nyhetsbrev), innehåll (guider, byggen), community, partnerskap |
| Teknik | Plattform om den syns (headers, generator-taggar), hastighet |
| Svagheter | Vanliga klagomål i recensioner och forum. Det är våra möjligheter |

Respektera robots.txt och användarvillkor. Inga inloggningar, inga köp, inga formulär, inga massförfrågningar.

## Jämför med oss

Läs vår kod och (om den finns) vår sajt. Bygg en matris med konkurrenterna som kolumner och områdena som rader, betyg 1–5 och en kort motivering per cell. Lägg till en kolumn för **oss**.

Sammanfatta:
- **Där vi ligger efter** (med vad som krävs för att komma ikapp)
- **Där vi kan vinna**: luckor som ingen fyller bra
- **Hot**: vad konkurrenterna nyligen lanserat

## Följ förändringar

Hämta föregående rapport från samma agent (`gh issue list --label agent-report --label agent:competitor-analyst --state all --limit 2`). Lyft fram **förändringar** sedan dess: nya features, prisändringar, kampanjer och redesign.

## Leverans

- **Interaktivt**: sammanfattning, matris och detaljer per konkurrent med källor.
- **`--auto`** enligt `hq:proposal-protocol`, agent `competitor-analyst`: en rapport (`type:report`) med matrisen, och i metadata `"matrix":{"Oss":{"Pris":3,...},"Inet":{...}}` så att konsolen kan visa den. Skapa inga feature-förslag själv. Det gör `strategist` och `feature-ideator` utifrån din rapport. Undantag: akuta hot, som du lämnar som `type:strategy`.
