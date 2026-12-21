---
name: proposal-protocol
description: Gemensamt protokoll för hur Agent HQ-agenter levererar resultat (förslag, rapporter, PR:er) och rapporterar live-status. Använd alltid när en skill körs med --auto, eller när en agent ska skapa en GitHub-issue eller PR för godkännande.
user-invocable: false
---

# Agent HQ – förslagsprotokoll

Alla agenter som körs autonomt (`--auto`) levererar sitt arbete via GitHub så att Lukas kan granska och godkänna det i konsolen. Följ protokollet exakt: konsolen läser etiketterna och metadata-blocket.

## 0. Grundregler

- **Pusha aldrig till `main`/default-branchen.** Kodändringar går alltid via en ny branch och en PR.
- **Läs projektprofilen först**: `.claude/agent-hq.yaml`. Den beskriver mål, målgrupp, konkurrenter, stack och regler (`rules.never_touch` får aldrig ändras).
- **Max antal förslag per körning**: `agents.max_proposals_per_run` i profilen (standard 3). Kvalitet före kvantitet.
- **Skriv på svenska.** Kod, commit-meddelanden och branch-namn på engelska.
- **Inga hemligheter** i issues, PR:er eller loggar.

## 1. Live-status

Om miljövariabeln `AGENT_HQ_STATUS` finns: rapportera vid varje större steg (3–8 gånger per körning), kort och konkret:

```bash
bash "$AGENT_HQ_STATUS" "Läser checkout-flödet i src/features/checkout"
```

Skriv vad du gör *just nu*, inte vad du tänker göra senare. Finns variabeln inte (interaktiv körning), hoppa över det här steget.

## 2. Undvik dubbletter och respektera avslag

Innan du skapar ett förslag, sök efter liknande:

```bash
gh issue list --label agent-proposal --state all --search "<2-4 nyckelord>" --limit 20 --json number,title,state,labels
```

- Finns ett **öppet** liknande förslag: skapa inget nytt. Lägg en kommentar med ny evidens om du har det.
- Finns ett **avvisat** (etikett `rejected`): läs avslagskommentaren. Föreslå inte samma sak igen om inte förutsättningarna tydligt har ändrats. Förklara i så fall vad som ändrats.

## 3. Typer och etiketter

| Leverans | Etiketter | Kräver godkännande |
|---|---|---|
| Feature-idé | `agent-proposal`, `type:feature`, `agent:<namn>` | Ja |
| Bugg (utan fix) | `agent-proposal`, `type:bug`, `agent:<namn>` | Ja |
| Säkerhetsfynd | `agent-proposal`, `type:security`, `agent:<namn>` | Ja |
| Strategi | `agent-proposal`, `type:strategy`, `agent:<namn>` | Ja |
| Design (PR) | `agent-proposal`, `type:design`, `agent:<namn>` | Ja |
| Kodändring (PR) | `agent-proposal`, `type:<feature/bug/security/tests/refactor>`, `agent:<namn>` | Ja (merge) |
| Rapport | `agent-report`, `type:report`, `agent:<namn>` | Nej, bara information |
| Morgonbrief | `agent-report`, `type:brief`, `agent:chief-of-staff` | Nej |

Etiketten `agent:<namn>` saknas kanske; skapa den då: `gh label create "agent:<namn>" --color 5319e7 --force`.

## 4. Metadata-block (obligatoriskt)

Först i varje issue- eller PR-text, ett HTML-kommentarblock med en JSON-rad:

```
<!-- agent-hq
{"agent":"bug-hunter","type":"bug","impact":4,"effort":2,"confidence":0.8,"area":"checkout"}
-->
```

- `impact` 1–5: värde för användare/affär om det görs.
- `effort` 1–5: 1 = under en timme, 5 = flera dagar.
- `confidence` 0–1: hur säker du är på analysen.
- `area`: kort område (t.ex. `checkout`, `seo`, `auth`, `pricing`).
- Valfritt: `"competitors":["Inet"]`, `"related":[12,15]`, `"severity":"high"` (för säkerhet och buggar).

## 5. Mall för förslag (issue)

Titel: `[<agent>] <kort, konkret titel>`

```markdown
<!-- agent-hq
{...}
-->
## Sammanfattning
En till två meningar: vad och varför.

## Evidens
Vad du såg: filer och rader, mätvärden, länkar till konkurrenter eller källor.

## Förslag
Konkret vad som ska göras. Vid features: användarberättelse och acceptanskriterier som en checklista.

## Impact / Effort
Varför du gav de värdena.

## Risker och alternativ
...

## Om det godkänns
Vad implementer-agenten ska göra, eller vilka filer som berörs.
```

Skapa med:

```bash
gh issue create --title "[bug-hunter] ..." --label agent-proposal --label type:bug --label agent:bug-hunter --body-file /tmp/proposal.md
```

## 6. Kodändringar (PR)

1. `git checkout -b agent/<agent>/<kort-slug>`
2. Gör minsta möjliga ändring som löser problemet. Följ `dev-crew:code-style`.
3. **Kör projektets bygg och tester** (se `commands` i profilen). Failar de och du inte kan fixa det: öppna ingen PR, skapa en issue med `type:bug` och beskriv vad du försökte.
4. Commit enligt Conventional Commits, t.ex. `fix(checkout): handle empty cart total`.
5. `git push -u origin HEAD`
6. `gh pr create --title "[<agent>] ..." --label agent-proposal --label type:<typ> --label agent:<agent> --body-file /tmp/pr.md`. Texten följer samma mall och har metadata-blocket först.
7. Om PR:en löser en issue: skriv `Closes #<nr>` i texten.
8. **Om `gh pr create` misslyckas** (t.ex. "GitHub Actions is not permitted to create or approve pull requests"): branchen är redan pushad, så skapa i stället en **issue** med samma etiketter, titel och text. Lägg till en rad överst: `⚠️ PR kunde inte skapas automatiskt. Branch: \`<branch>\`. [Skapa PR](https://github.com/<repo>/compare/<branch>?expand=1)`, och `"branch":"<branch>"` i metadata. Då hamnar arbetet ändå i konsolen. Avsluta aldrig en körning med arbete som bara finns på en branch.

## 7. Rapporter

Högst en rapport per agent och körning. Stäng agentens föregående öppna rapport först, så att konsolen bara visar den senaste:

```bash
gh issue list --label agent-report --label agent:<agent> --state open --json number -q '.[].number' | xargs -r -I{} gh issue close {} --reason completed --comment "Ersatt av ny rapport."
```

Titel: `[<agent>] Rapport <ÅÅÅÅ-MM-DD>: <huvudslutsats>`. Börja med en sammanfattning på 3–5 punkter, sedan detaljer.

## 8. Avslut

Avsluta körningen med en kort sammanfattning i din sista text: vad du skapade (med nummer) och vad du hoppade över och varför.

## 9. Relaterade repon (t.ex. frontend ↔ backend)

Har projektet andra repon under `related_repos` i `.claude/agent-hq.yaml` klonas de bredvid arbetsmappen vid schemalagda körningar (sökvägarna står i uppdraget). De är **bara för läsning**:
- Läs dem för att förstå helheten: API-kontrakt, DTO:er, routes, vilka endpoints som finns och hur de anropas.
- Ändra, committa eller pusha **aldrig** i ett relaterat repo.
- Behövs en ändring där (t.ex. en ny endpoint för en frontend-feature): skapa en issue i det repot enligt avsnitt 5, med `gh issue create -R <ägare>/<repo> …` och samma etiketter, och länka till den från ditt förslag. Agenterna i det repot tar den därifrån.
- Kodgranskning och bugg-jakt: kontrollera gärna att anrop och kontrakt stämmer mellan repona, t.ex. att frontend skickar de fält som backendens DTO kräver.

