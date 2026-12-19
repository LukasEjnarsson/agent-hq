---
name: ux-audit
description: Granskar en webbplats eller app på UX, tillgänglighet (WCAG), prestanda (Core Web Vitals/Lighthouse) och SEO, med konkreta åtgärder. Fungerar på egen sajt (staging/produktion/lokalt) och kan jämföra med konkurrenter. Använd för "UX-granskning", "varför är sajten långsam", "SEO", "tillgänglighet", "Lighthouse".
argument-hint: "[--auto] [url] [ux|a11y|perf|seo|all]"
---

# UX-, tillgänglighets-, prestanda- och SEO-granskning

Argument: `$ARGUMENTS`. URL: argumentet, annars `project.urls.staging` eller `project.urls.production`. Finns ingen URL: bygg och starta appen lokalt om det går (`commands.build` + preview), annars granska koden statiskt.

## Mät

**Prestanda och SEO (Lighthouse)**, mobil som standard:
```bash
npx -y lighthouse "$URL" --quiet --chrome-flags="--headless=new --no-sandbox" --output=json --output-path=/tmp/lh.json --only-categories=performance,accessibility,seo,best-practices
jq '{perf:.categories.performance.score, a11y:.categories.accessibility.score, seo:.categories.seo.score, bp:.categories["best-practices"].score, lcp:.audits["largest-contentful-paint"].displayValue, cls:.audits["cumulative-layout-shift"].displayValue, tbt:.audits["total-blocking-time"].displayValue}' /tmp/lh.json
```
Kör på startsidan, en kategorisida, en produktsida och varukorgen om de finns.

**UX** (med Playwright MCP om den finns, annars WebFetch och koden): gå igenom huvudflödet som en ny besökare: hitta en produkt → förstå den → lägg i varukorgen → checkout. Testa i mobilbredd (390 px) och desktop.

## Granska mot

- **UX**: tydlig värdeproposition ovanför vecket, navigering och sök, filter, produktsidans info (pris, lager, leverans, spec), förtroendesignaler, friktion i checkout (antal steg, gästköp, betalsätt som Klarna och Swish på svensk marknad), felmeddelanden, tomma tillstånd, laddningstillstånd.
- **Tillgänglighet**: kontrast, alt-texter, rubrikhierarki, landmarks, tangentbordsnavigering, fokusindikator, formuläretiketter, ARIA som används rätt.
- **Prestanda**: LCP < 2.5 s, CLS < 0.1, INP < 200 ms. Bildformat och storlekar, lazy loading, bundle-storlek, render-blocking, caching-headers, typsnitt.
- **SEO**: title och meta description per sida, en H1, kanoniska URL:er, strukturerad data (`Product`, `Offer`, `BreadcrumbList`), sitemap, robots, Open Graph, hreflang vid flera språk. En SPA behöver prerender/SSR för indexerbara sidor. Påpeka detta för Vite-appar.

## Leverans

Varje fynd: sida, problem, påverkan (konvertering, ranking eller tillgänglighet), åtgärd och effort.

- **Interaktivt**: poängtabell, topp-10 åtgärder sorterade på impact/effort, och detaljer.
- **`--auto`** enligt `hq:proposal-protocol`, agent `ux-auditor`: en rapport (`type:report`) med poängen (spara dem i metadata: `"scores":{"perf":0.72,...}` så att konsolen kan visa trenden) plus förslag för de viktigaste åtgärderna. Rena kodfixar med låg risk (alt-texter, meta-taggar, `loading="lazy"`) får levereras som **en** samlad PR.
