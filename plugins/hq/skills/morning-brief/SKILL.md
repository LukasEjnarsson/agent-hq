---
name: morning-brief
description: Sammanställer en morgonbrief för projektet. Vad agenterna gjort det senaste dygnet, vad som väntar på godkännande, och rekommenderade nästa steg. Använd för "morgonbrief", "vad har hänt", "vad väntar på mig" eller när chief-of-staff körs schemalagt.
argument-hint: "[--auto]"
---

# Morgonbrief

Argument: `$ARGUMENTS`. Med `--auto`: leverera som issue enligt `hq:proposal-protocol` (typ `brief`). Annars: svara i chatten.

## Samla underlag (senaste 24 h, måndagar 72 h)

```bash
SINCE=$(date -u -d '24 hours ago' +%Y-%m-%dT%H:%M:%SZ)
gh issue list --label agent-proposal --state open --limit 100 --json number,title,labels,createdAt,body
gh pr list --label agent-proposal --state open --json number,title,labels,createdAt,statusCheckRollup,additions,deletions
gh issue list --label agent-report --state open --json number,title,labels,body
gh issue list --label approved --state all --search "updated:>=$SINCE" --json number,title,state
gh issue list --label rejected --state all --search "updated:>=$SINCE" --json number,title
gh run list --limit 40 --json name,status,conclusion,createdAt,url
git log --since="24 hours ago" --oneline origin/HEAD
```

Läs metadata-blocket (`<!-- agent-hq ... -->`) i varje förslag för impact, effort och confidence.

## Brief-struktur

Titel: `[chief-of-staff] Morgonbrief <ÅÅÅÅ-MM-DD>: <viktigaste punkten>`

```markdown
<!-- agent-hq
{"agent":"chief-of-staff","type":"brief","pending":<antal>,"failed_runs":<antal>}
-->
## ☀️ I korthet
3 punkter. Det viktigaste först.

## ✅ Väntar på ditt beslut (prioriterat)
Sortera på impact/effort (högst kvot först), sedan säkerhet. Per rad:
- #12 [type:bug] Titel · impact 4 / effort 1 · *varför det är bråttom i en mening*

## 🤖 Vad agenterna gjorde
Per agent: körningar, vad de levererade, misslyckade körningar med länk.

## 📈 Läget mot konkurrenterna
1–3 rader från senaste competitor-, strategist- och market-rapporten, om det finns något nytt.

## 🎯 Rekommenderat fokus idag
Max 3 saker, konkreta.
```

Med `--auto`: stäng gårdagens brief (se protokollets avsnitt om rapporter) och skapa den nya med etiketterna `agent-report`, `type:brief` och `agent:chief-of-staff`.

Hitta inte på saker. Om det inte hänt något: säg det kort.
