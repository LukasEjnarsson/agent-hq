---
name: market-analysis
description: Analyserar marknaden för projektet. Marknadsstorlek, målgruppssegment, trender, efterfrågan, prisnivåer, kanaler och möjligheter och hot, med källor. Använd för "analysera marknaden", "finns det en marknad för", "vilka är våra kunder", "trender inom X".
argument-hint: "[--auto] [fråga/segment]"
---

# Marknadsanalys

Argument: `$ARGUMENTS`

## Regler för research

- **Allt som är fakta ska ha en källa** (länk och datum). Skilj tydligt på *fakta*, *uppskattning* (visa uträkningen) och *bedömning*.
- Föredra primärkällor: SCB, branschorganisationer, årsredovisningar, Allabolag, Google Trends, officiell statistik och företagens egna sidor.
- Färska källor (senaste 12–24 månaderna). Ange när data är äldre.
- Marknad och språk från `project.market` i profilen. Sök på marknadens språk (t.ex. svenska för Sverige).

## Täck in

1. **Marknadens storlek och tillväxt**: TAM/SAM/SOM. Bottom-up om det saknas data (antal potentiella kunder × köpfrekvens × snittordervärde).
2. **Segment**: 3–5 kundsegment med behov, köpbeteende, betalningsvilja och var de finns (kanaler och communities). För en gamingbutik t.ex. förstagångsbyggare, entusiaster och uppgraderare, föräldrar som köper åt barn, streamers och content creators, småföretag.
3. **Trender och drivkrafter**: teknik (nya GPU- och CPU-generationer, releasecykler), säsong (Black Friday, jul, lönehelger, stora spelsläpp), ekonomi och priser.
4. **Efterfrågesignaler**: Google Trends för nyckelord, sökvolymer om tillgängligt, aktivitet i forum och communities (Reddit, Sweclockers, Discord).
5. **Kanaler**: var kunderna hittar och väljer leverantör (sök, prisjämförelse som Prisjakt, YouTube, TikTok, influencers).
6. **Prisnivåer och marginaler** i branschen.
7. **Möjligheter och hot** (kort SWOT ur vårt perspektiv).

## Leverans

- **Interaktivt**: rapport med sammanfattning först (5 punkter), sedan sektionerna, och en källförteckning.
- **`--auto`** enligt `hq:proposal-protocol`, agent `market-analyst`: en rapport (`type:report`). Jämför med föregående rapport (läs den stängda senaste från samma agent) och lyft fram **vad som ändrats**. Skapa förslag (`type:strategy`) bara för tydliga, tidskänsliga möjligheter, t.ex. en kommande kampanjperiod.
