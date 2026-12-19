---
name: write-tests
description: Hittar de mest riskfyllda otestade delarna av koden och skriver meningsfulla tester (Vitest/Testing Library för frontend, xUnit för ASP.NET Core). Använd för "skriv tester", "höj testtäckningen", "testa X", eller schemalagt.
argument-hint: "[--auto] [fil/område]"
---

# Testskrivare

Argument: `$ARGUMENTS`

## Välj vad som ska testas

Är en fil eller ett område angivet: testa det. Annars prioritera **risk × saknad täckning**:
1. Kör täckning om det går (`npx vitest run --coverage`, `dotnet test --collect:"XPlat Code Coverage"`).
2. Ranka otestad kod: affärskritisk logik (priser, moms, varukorg, order, auth) > ofta ändrade filer > rena hjälpfunktioner > UI-detaljer.
3. Välj **ett sammanhängande område** per körning. Hellre 8 bra tester för checkout än 40 tunna tester överallt.

## Bra tester

- Testar **beteende**, inte implementation. Ska överleva en refaktorering.
- Täcker normalfall, kantfall och felfall.
- Är deterministiska: ingen riktig tid, slump eller nätverk. Mocka vid gränsen (HTTP, klocka, databas).
- Ett tydligt beteende per test, med beskrivande namn.
- Följer projektets befintliga testmönster och verktyg (se `dev-crew:code-style`).

Hittar du en bugg medan du skriver tester: skriv testet så att det visar buggen, markera det som `skip`/`todo` med en kommentar, och rapportera buggen enligt `dev-crew:hunt-bugs`. Ändra inte produktionskod för att få ett test att gå igenom.

## Leverans

- **Interaktivt**: skriv testerna, kör dem, visa resultatet och vad som nu täcks.
- **`--auto`**: PR enligt `hq:proposal-protocol`, agent `test-writer`, `type:tests`. Alla tester måste gå igenom (förutom avsiktligt skippade buggtester). Ange täckningen före och efter i PR-texten om du kunde mäta den.
