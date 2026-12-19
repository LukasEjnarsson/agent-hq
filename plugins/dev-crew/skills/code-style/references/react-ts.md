# React + TypeScript + Vite + Tailwind

## Struktur

```
src/
  app/            # routing, providers, layout
  features/<x>/   # allt för en feature: components/, hooks/, api.ts, types.ts, index.ts
  components/ui/  # återanvändbara, dumma komponenter (Button, Card, Dialog)
  lib/            # rena hjälpfunktioner, api-klient, utils
  styles/
```

- Organisera per **feature**, inte per filtyp.
- Exportera publikt API för en feature via `index.ts`. Importera inte djupt in i andra features.

## TypeScript

- `strict: true`. Ingen `any`; använd `unknown` och smalna av typen.
- `type` för props och unions, `interface` bara när något ska kunna utökas.
- Validera data från API:t vid gränsen (t.ex. med zod) och lita på typerna därefter.
- Namngivna exports, inga default exports (förutom där ramverket kräver det).

## React

- Funktionskomponenter och hooks. En komponent per fil, filnamn i `PascalCase.tsx`.
- Props destruktureras i signaturen: `function ProductCard({ product, onAdd }: ProductCardProps)`.
- Server-state med TanStack Query (eller det projektet redan använder), inte `useEffect` + `fetch`.
- Lokalt state så nära användningen som möjligt. Global state bara när det verkligen behövs.
- Härled värden i stället för att synka state (`const total = items.reduce(...)`, inte `useEffect(() => setTotal(...))`).
- `useMemo`/`useCallback` bara vid uppmätt behov eller stabila beroenden till andra hooks.
- Tillgänglighet: semantiska element (`button`, `nav`, `main`), `alt` på bilder, labels på formulär, synligt fokus.

## Tailwind

- Utility-klasser direkt i JSX. Extrahera till en komponent när ett mönster upprepas, inte till `@apply`.
- Designtokens (färger, radier, typsnitt) i temat (`@theme` i Tailwind v4), inte hårdkodade hex-värden i komponenter.
- Använd `cn()`/`clsx` för villkorliga klasser.
- Mobile first: basklasser för mobil, `md:`/`lg:` uppåt.

## Tester

- Vitest + Testing Library. Testa beteende ur användarens perspektiv (`getByRole`), inte implementationsdetaljer.
- Rena funktioner i `lib/` ska ha enhetstester.

## Namn

- Komponenter `PascalCase`, hooks `useCamelCase`, övrigt `camelCase`, konstanter `SCREAMING_SNAKE` bara för riktiga konstanter.
- Event-props `onX`, handlers `handleX`.
- Booleans: `isOpen`, `hasItems`, `canSubmit`.
