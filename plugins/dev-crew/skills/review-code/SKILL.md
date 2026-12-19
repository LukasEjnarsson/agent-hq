---
name: review-code
description: Granskar kodändringar (PR, diff eller lokala ändringar) på korrekthet, säkerhet, prestanda, läsbarhet, tester och kodstil. Använd för "granska", "review", "är det här ok att merga", eller automatiskt på PR:er.
argument-hint: "[--auto] [pr=<nummer>] [base=<branch>]"
---

# Kodgranskning

Argument: `$ARGUMENTS`

## Hämta ändringen

- `pr=<n>`: `gh pr view <n> --json title,body,files,labels` och `gh pr diff <n>`
- Annars: `git diff ${base:-origin/HEAD}...HEAD` plus ostagade ändringar (`git diff`)

Läs hela de ändrade filerna där diffen inte räcker för att förstå sammanhanget. Läs `.claude/agent-hq.yaml` och följ `dev-crew:code-style`.

## Granska i den här ordningen

1. **Korrekthet**: gör koden det PR:en påstår? Kantfall (null, tom lista, 0, negativa tal, samtidighet, tidszoner, avrundning av pengar)? Felhantering?
2. **Säkerhet**: injection, saknad authorization, IDOR, hemligheter i koden, osäker deserialisering, XSS (`dangerouslySetInnerHTML`), CORS, validering av indata.
3. **Data och prestanda**: N+1-frågor, saknade index, onödiga re-renders, stora bundles, saknad paginering, minnesläckor (prenumerationer och timers som inte städas).
4. **Tester**: finns tester för ny logik och för buggfixen? Testar de beteende?
5. **Design och läsbarhet**: rätt plats i arkitekturen, namn, duplicering, onödig komplexitet.
6. **Stil**: bara om det inte fångas av lint. Håll nivån låg.

## Allvarlighetsgrader

- 🔴 **Blockerande**: bugg, säkerhetshål, dataförlust. Måste fixas.
- 🟠 **Bör fixas**: risk eller tydlig brist. Fixa före merge om det är billigt.
- 🟡 **Förslag**: förbättring och smak.
- 💚 **Bra**: lyft fram 1–2 saker som är bra gjorda.

Varje fynd: fil och rad, vad problemet är, varför det spelar roll, och ett konkret förslag (gärna kod). Bara fynd du faktiskt kan motivera. Fyll inte på med småsaker.

## Leverans

- **Interaktivt**: lista fynden grupperade per allvarlighetsgrad och avsluta med en rekommendation: ✅ Merga / 🔁 Ändra först / ⛔ Stoppa.
- **`--auto` med `pr=<n>`**: posta en review med `gh pr review <n> --comment --body-file /tmp/review.md` (använd aldrig `--approve`; Lukas godkänner själv). Börja texten med metadata-blocket:
  `<!-- agent-hq {"agent":"code-reviewer","type":"review","verdict":"merge|changes|stop","blocking":<antal>} -->`
  Har PR:en blockerande fynd: lägg till etiketten `needs-changes`.
