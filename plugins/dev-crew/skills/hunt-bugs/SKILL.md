---
name: hunt-bugs
description: Letar aktivt efter buggar i kodbasen, verifierar dem med ett test som reproducerar felet och föreslår eller implementerar en fix. Använd för "hitta buggar", "något är fel med X", "varför händer Y", eller schemalagt varje natt.
argument-hint: "[--auto] [område] [--fix]"
---

# Bugg-jakt

Argument: `$ARGUMENTS`. `--fix` betyder att du får öppna en PR med fix (i `--auto`-läge bara för buggar med confidence ≥ 0.8 och effort ≤ 2).

## Var ska man leta? (i prioritetsordning)

1. `agents.focus` i profilen och argumentet.
2. **Senaste ändringarna**: `git log --since="3 days ago" --stat`. Nya buggar kommer oftast med ny kod.
3. **Hotspots** (ofta ändrade filer).
4. **Kritiska flöden**: betalning, checkout, varukorg, priser, auth, order, lager.
5. Öppna issues som nämner fel, och TODO/FIXME/HACK (`git grep -n -E "TODO|FIXME|HACK"`).

## Vanliga buggklasser att granska mot

- Off-by-one, fel jämförelse, `==` mot `===`, fel operatorprioritet
- null/undefined, tomma listor, saknade fält från API:t
- Pengar som flyttal, avrundning, moms, valuta
- Tidszoner, datumgränser, sommartid
- Race conditions: dubbla klick, samtidiga requests, stale closures i React, saknad `await`
- Felhantering som sväljer fel, ohanterade promise-rejections
- Cache som inte invalideras, state som inte återställs
- Inkonsekvent validering mellan frontend och backend
- Resursläckor: event listeners, timers, prenumerationer, `HttpClient` per request

## Verifiera innan du rapporterar

En misstänkt bugg är inte en bugg förrän den är visad. För varje kandidat:
1. Spåra kodvägen och förklara exakt vilken input som ger fel output.
2. **Skriv ett test som failar** och visar buggen (om testmiljön finns). Kör det.
3. Kan du inte reproducera: sänk confidence eller släpp den.

## Leverans

- **Interaktivt**: lista bekräftade buggar (fil:rad, scenario, förväntat mot faktiskt, föreslagen fix) och sedan misstänkta buggar separat.
- **`--auto`** enligt `hq:proposal-protocol`, agent `bug-hunter`:
  - Liten och säker fix (och `--fix`): PR med test och fix, `type:bug`.
  - Annars: issue `type:bug` med reproduktion, metadata med `"severity":"low|medium|high|critical"`.
  - Hittar du inget av värde: skapa inget. Skriv det i statusen och avsluta.
