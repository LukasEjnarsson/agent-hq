---
name: strategy
description: Väger ihop marknads-, konkurrent-, UX- och kodanalyser till en strategi för att gå om konkurrenterna, med positionering, prioriterad roadmap (nu/nästa/senare), mätbara mål och konkreta första steg. Använd för "ta fram en strategi", "hur slår vi X", "vad ska vi fokusera på", "roadmap".
argument-hint: "[--auto] [tidshorisont] [fokus]"
---

# Strategi för att gå om konkurrenterna

Argument: `$ARGUMENTS` (standardhorisont 90 dagar).

## Underlag (läs allt innan du drar slutsatser)

```bash
gh issue list --label agent-report --state all --limit 15 --json number,title,body,labels,createdAt
gh issue list --label approved --state all --limit 30 --json number,title,labels
gh issue list --label rejected --state all --limit 30 --json number,title
gh issue list --label agent-proposal --state open --json number,title,labels,body
```

Plus `.claude/agent-hq.yaml` (mål, stadie, resurser) och kodbasens faktiska läge. Saknas konkurrent- eller marknadsrapport: gör en snabb egen research med samma principer som `product-crew:competitor-analysis`, men säg att underlaget är tunt.

**Godkända och avvisade förslag visar vad Lukas tycker.** Väg in det.

## Tänk i den här ordningen

1. **Läget**: var står vi, ärligt? (Ta poängen från konkurrentmatrisen.)
2. **Var kan vi vinna?** Välj 1–2 områden där vi kan bli *bäst* för ett specifikt segment, inte lite bättre på allt. En liten aktör vinner på fokus, hastighet, community, nisch, service eller transparens, sällan på pris mot jättar.
3. **Positionering**: För <segment> som <behov> är <projektet> den <kategori> som <unik fördel>, till skillnad från <konkurrent>.
4. **Vad gör vi inte?** Lika viktigt.
5. **Roadmap**:
   - **Nu (0–30 dagar)**: grund, snabba vinster, det som blockerar lansering eller konvertering
   - **Nästa (30–60)**: differentierare v1
   - **Senare (60–90+)**: förstärkning och skalning
6. **Mål och mätvärden**: 3–5 KPI:er med målvärden (t.ex. konvertering, snittordervärde, Lighthouse, organisk trafik och recensioner).
7. **Risker** och hur de hanteras.
8. **Go-to-market**: kanaler och kampanjer kopplade till kalendern (spelsläpp, Black Friday, skolstart).

## Leverans

- **Interaktivt**: strategidokument (sammanfattning först) och fråga vilka initiativ Lukas vill gå vidare med.
- **`--auto`** enligt `hq:proposal-protocol`, agent `strategist`:
  - En issue `type:strategy`: hela strategin. Den kräver godkännande eftersom den styr de andra agenterna.
  - Högst `max_proposals_per_run` `type:feature`-förslag för initiativen under **Nu**, med en länk till strategin (`"related":[<nr>]`).
  - När Lukas godkänt en strategi: lägg in fokusområdena som förslag på ändring av `agents.focus` i profilen (beskriv i strategi-issuen, ändra inte filen själv).
