import type { HqData, Item } from "./types";

// Demodata så att konsolen går att prova utan token.
const R = "lukas/gaming-store";
const now = Date.now();
const ago = (min: number) => new Date(now - min * 60_000).toISOString();
const hhmm = (min: number) => new Date(now - min * 60_000).toISOString().slice(11, 16);

function item(
  n: number,
  title: string,
  type: string,
  agent: string,
  meta: Item["meta"],
  body: string,
  opts: Partial<Item> = {},
): Item {
  const isReport = type === "report" || type === "brief";
  return {
    key: `${R}#${n}`,
    repo: R,
    number: n,
    title,
    body: `<!-- agent-hq\n${JSON.stringify({ agent, type, ...meta })}\n-->\n${body}`,
    url: `https://github.com/${R}/issues/${n}`,
    isPR: false,
    state: "open",
    labels: [isReport ? "agent-report" : "agent-proposal", `type:${type}`, `agent:${agent}`],
    type,
    agent,
    meta: { agent, type, ...meta },
    createdAt: ago(60 * 7),
    updatedAt: ago(60 * 7),
    ...opts,
  };
}

export const DEMO: HqData = {
  loadedAt: new Date().toISOString(),
  errors: [],
  items: [
    item(
      41,
      "Morgonbrief: ett säkerhetsfynd och en snabb vinst i checkout",
      "brief",
      "chief-of-staff",
      { pending: 6, failed_runs: 0 },
      `## ☀️ I korthet
- **Säkerhet först:** priset i varukorgen litas på från klienten (#38). Fixa före lansering.
- **Snabb vinst:** Swish och Klarna saknas i checkout. Alla tre konkurrenterna har dem (#36).
- Konkurrentanalysen visar att Inet sänkt fri-frakt-gränsen till 0 kr för gamingdatorer.

## ✅ Väntar på ditt beslut
- #38 [säkerhet] Priset räknas på klienten · impact 5 / effort 2
- #40 [bugg] Varukorgen töms vid inloggning · impact 4 / effort 1 (**PR klar**)
- #36 [feature] Swish och Klarna i checkout · impact 5 / effort 3
- #37 [feature] "Klarar spelet?" – fps-estimat på produktsidan · impact 4 / effort 3

## 🎯 Rekommenderat fokus idag
1. Merga #40 (liten, gröna tester).
2. Godkänn och bygg #38.
3. Ta ställning till strategin (#35).`,
      { createdAt: ago(55) },
    ),
    item(
      40,
      "Varukorgen töms när en gäst loggar in",
      "bug",
      "bug-hunter",
      { impact: 4, effort: 1, confidence: 0.92, area: "cart", severity: "medium" },
      `## Sammanfattning
När en gäst med varor i korgen loggar in ersätts gästkorgen av den tomma serverkorgen.

## Evidens
\`client/src/features/cart/useCart.ts:48\` anropar \`setCart(serverCart)\` utan sammanslagning. Ett failande test har lagts till: \`mergesGuestCartOnLogin\`.

## Förslag
Slå ihop gästkorgen med serverkorgen (summera antal per produkt-id) och POST:a den sammanslagna korgen.`,
      {
        isPR: true,
        url: `https://github.com/${R}/pull/40`,
        createdAt: ago(60 * 5),
      },
    ),
    item(
      38,
      "Priset i ordern tas från klienten",
      "security",
      "security-auditor",
      { impact: 5, effort: 2, confidence: 0.95, area: "checkout", severity: "high" },
      `## Sammanfattning
\`POST /api/orders\` använder \`unitPrice\` från request-bodyn. En användare kan ändra priset i webbläsaren.

## Förslag
Hämta priset från databasen i \`CreateOrderHandler\`, och ta bort \`unitPrice\` från \`CreateOrderRequest\`. Lägg till ett integrationstest.`,
      { createdAt: ago(60 * 6) },
    ),
    item(
      37,
      "\"Klarar den mitt spel?\" – fps-estimat på produktsidan",
      "feature",
      "feature-ideator",
      { impact: 4, effort: 3, confidence: 0.6, area: "produktsida", competitors: ["Inet", "Komplett"] },
      `## Sammanfattning
Visa uppskattad fps i 5 populära spel (1080p/1440p) direkt på produktsidan för färdigbyggda datorer.

## Evidens
Ingen av konkurrenterna visar det tydligt. Inet visar det bara i konfiguratorn. Frågan "klarar den X?" är vanligast i forum.

## Acceptanskriterier
- [ ] fps-tabell för 5 spel på produktsidor för datorer
- [ ] Data från en egen tabell som kan uppdateras (admin)
- [ ] Mobilvänlig`,
      { createdAt: ago(60 * 30) },
    ),
    item(
      36,
      "Swish och Klarna i checkout",
      "feature",
      "feature-ideator",
      { impact: 5, effort: 3, confidence: 0.85, area: "checkout" },
      `## Sammanfattning
Svenska kunder förväntar sig Swish och Klarna. Kortbetalning är i dag enda alternativet.

## Acceptanskriterier
- [ ] Klarna Checkout eller Payments
- [ ] Swish (via betalleverantör)
- [ ] Betalsätten syns på produktsidan nära köpknappen`,
      { createdAt: ago(60 * 30) },
    ),
    item(
      35,
      "Strategi Q1: vinn förstagångsbyggarna med trygghet och guidning",
      "strategy",
      "strategist",
      { impact: 5, effort: 4, confidence: 0.7, related: [36, 37] },
      `## Positionering
För **förstagångsköpare av gamingdator** som är osäkra på vad de behöver är Gaming Store **butiken som förklarar och garanterar**, till skillnad från Inet och Komplett som riktar sig till entusiaster.

## Nu (0–30 dagar)
1. Säkra checkout (#38) och lägg till Swish och Klarna (#36)
2. fps-estimat på produktsidan (#37)

## Nästa (30–60)
- Guidad "hitta din dator"-quiz
- 3 års garanti som standard

## Vad vi inte gör
- Konkurrera på lägsta pris på lösa komponenter`,
      { createdAt: ago(60 * 31) },
    ),
    item(
      34,
      "3 designriktningar: Neon Arena, Pro Workshop, Nordic Build",
      "design",
      "designer",
      { impact: 3, effort: 2, confidence: 0.7 },
      `## Riktningar
| | Neon Arena | Pro Workshop | Nordic Build |
|---|---|---|---|
| Känsla | Mörk, energisk | Teknisk, trygg | Ljus, premium |
| Passar | Entusiaster | Förstagångsköpare | Premium |

**Rekommendation:** *Pro Workshop* passar strategin (trygghet för förstagångsköpare).

Öppna \`design/*/preview.html\` i PR:en.`,
      { isPR: true, url: `https://github.com/${R}/pull/34`, createdAt: ago(60 * 26) },
    ),
    item(
      33,
      "Konkurrentrapport: Inet sänkte fri-frakt-gränsen",
      "report",
      "competitor-analyst",
      {
        matrix: {
          Oss: { Pris: 3, UX: 3, Förtroende: 2, Prestanda: 4, SEO: 2 },
          Inet: { Pris: 4, UX: 4, Förtroende: 5, Prestanda: 3, SEO: 5 },
          Webhallen: { Pris: 4, UX: 3, Förtroende: 4, Prestanda: 3, SEO: 4 },
          Komplett: { Pris: 4, UX: 3, Förtroende: 4, Prestanda: 2, SEO: 4 },
        },
      },
      `## Sammanfattning
- Inet: fri frakt på alla gamingdatorer (tidigare över 1 000 kr)
- Vi leder på prestanda (Lighthouse 0.78 mot 0.62–0.74)
- Störst gap: förtroende (recensioner, garantier) och SEO`,
      { createdAt: ago(60 * 33) },
    ),
    item(
      32,
      "UX-rapport: LCP 3.4 s på produktsidan",
      "report",
      "ux-auditor",
      { scores: { perf: 0.78, a11y: 0.86, seo: 0.71, bp: 0.96 } },
      `## Sammanfattning
- Produktbilder levereras som 2 400 px JPEG. Byt till AVIF/WebP med \`srcset\`.
- Ingen strukturerad data (\`Product\`, \`Offer\`).
- Kontrasten på sekundära knappar är 3.1:1.`,
      { createdAt: ago(60 * 34) },
    ),
  ],
  activities: [
    {
      repo: R,
      agent: "test-writer",
      runId: "9001",
      state: "running",
      updatedAt: ago(1),
      lines: [
        { time: hhmm(9), text: "Startar test-writer" },
        { time: hhmm(7), text: "Kör täckning: 41 % totalt, checkout 12 %" },
        { time: hhmm(4), text: "Väljer område: features/checkout" },
        { time: hhmm(1), text: "Skriver tester för CheckoutSummary (moms och frakt)" },
      ],
    },
    {
      repo: R,
      agent: "designer",
      runId: "9002",
      state: "running",
      updatedAt: ago(2),
      lines: [
        { time: hhmm(12), text: "Startar designer" },
        { time: hhmm(8), text: "Läser konkurrentrapporten #33" },
        { time: hhmm(2), text: "Skissar riktning 2/3: Pro Workshop" },
      ],
    },
    {
      repo: R,
      agent: "bug-hunter",
      runId: "9000",
      state: "success",
      updatedAt: ago(60 * 5),
      lines: [
        { time: hhmm(320), text: "Startar bug-hunter" },
        { time: hhmm(310), text: "Granskar commits senaste 3 dagarna (14 st)" },
        { time: hhmm(301), text: "Bekräftad bugg: gästkorg skrivs över vid inloggning" },
        { time: hhmm(300), text: "Öppnade PR #40" },
      ],
    },
    {
      repo: R,
      agent: "security-auditor",
      runId: "8999",
      state: "success",
      updatedAt: ago(60 * 6),
      lines: [{ time: hhmm(360), text: "Skapade #38 (high)" }],
    },
    {
      repo: R,
      agent: "chief-of-staff",
      runId: "8998",
      state: "success",
      updatedAt: ago(55),
      lines: [{ time: hhmm(55), text: "Skapade morgonbrief #41" }],
    },
    {
      repo: R,
      agent: "competitor-analyst",
      runId: "8990",
      state: "failure",
      updatedAt: ago(60 * 33),
      lines: [
        { time: hhmm(2000), text: "Analyserar Komplett" },
        { time: hhmm(1990), text: "Körningen avslutad (failure)" },
      ],
    },
  ],
  runs: [
    { repo: R, id: 9001, name: "Agent HQ – nightly", status: "in_progress", conclusion: null, createdAt: ago(10), url: "#" },
    { repo: R, id: 8998, name: "Agent HQ – morning brief", status: "completed", conclusion: "success", createdAt: ago(57), url: "#" },
  ],
};
