---
name: implement-feature
description: Implementerar en godkänd feature, bugg eller förbättring från en GitHub-issue och öppnar en PR. Följer kodstil, skriver tester och verifierar bygget. Använd när en issue fått etiketten build, eller när användaren säger "bygg #12" eller "implementera den här issuen".
argument-hint: "[--auto] issue=<nummer>"
---

# Implementera godkänd feature

Argument: `$ARGUMENTS`

## 1. Förstå uppdraget

```bash
gh issue view <n> --json title,body,labels,comments
```

- Läs förslaget, acceptanskriterierna och **alla kommentarer**: Lukas kan ha justerat scope där.
- Läs `.claude/agent-hq.yaml` (regler, `never_touch`, `max_files_changed_per_pr`, kommandon).
- Är uppdraget otydligt eller för stort (fler filer än gränsen): kommentera på issuen med en uppdelning i mindre steg och implementera bara första steget.

### Designuppdrag (`type:design` med `design_path` i metadata)

Lukas har valt en designriktning i konsolen. Underlaget ligger på default-branchen i `design_path`:
- `tokens.css`: för in värdena i appens riktiga tema (Tailwind v4 `@theme` i global CSS, eller `tailwind.config` i v3). Behåll befintliga token-namn där det går, så att komponenterna inte behöver döpas om.
- `preview.html`: facit för hur knappar, kort, navigering och hero ska se ut. Uppdatera de befintliga komponenterna så att de matchar.
- `README.md`: konceptet, typsnitt och kontrastkrav.
Byt hårdkodade färger mot tokens. Rör inte funktionalitet. Ligger förändringen över `max_files_changed_per_pr`: gör tema och tokens plus de viktigaste komponenterna (knappar, navigering, produktkort) först, och lista resten som nästa steg i PR:en.

## 2. Planera

Hitta var i kodbasen det hör hemma. Leta efter befintliga mönster att följa. Skriv en kort plan (filer, ändringar, tester) och lägg den som kommentar på issuen i `--auto`-läge (`gh issue comment`).

## 3. Bygg

- Branch: `agent/implementer/<issue-nr>-<slug>`
- Följ `dev-crew:code-style`. Minsta rimliga ändring som uppfyller alla acceptanskriterier.
- Skriv tester för ny logik (`dev-crew:write-tests`-principerna).
- Rapportera status vid varje steg (`hq:proposal-protocol` avsnitt 1).

## 4. Verifiera

Kör `commands.build`, `commands.test` och `commands.lint`. Allt ska gå igenom. Gå igenom acceptanskriterierna punkt för punkt.

## 5. Leverera

PR enligt `hq:proposal-protocol`, agent `implementer`, typ från issuen. Texten innehåller:
- `Closes #<n>`
- Vad som gjorts, med acceptanskriterierna avbockade
- Hur det testats
- Skärmdump eller beskrivning av UI-ändringar
- Saker du medvetet lämnat utanför scope

Ta sedan bort etiketten `build` från issuen och lägg till `in-progress`.

Lyckas du inte: öppna ingen trasig PR. Kommentera på issuen vad som blockerar och vad du provat.
