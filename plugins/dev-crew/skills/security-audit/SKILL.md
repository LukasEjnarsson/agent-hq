---
name: security-audit
description: Säkerhetsgranskning av kodbasen och beroenden. Sårbara paket, hemligheter i koden, OWASP Top 10, auth/authz, betalflöden, headers och konfiguration. Använd för "säkerhetsgranska", "är det här säkert", "uppdatera beroenden", eller schemalagt.
argument-hint: "[--auto] [deps|code|config|all]"
---

# Säkerhetsgranskning

Argument: `$ARGUMENTS` (standard `all`).

## 1. Beroenden

```bash
npm audit --json 2>/dev/null | head -c 20000
npm outdated 2>/dev/null
dotnet list package --vulnerable --include-transitive 2>/dev/null
dotnet list package --outdated 2>/dev/null
```

- Sortera på allvarlighetsgrad och på om sårbar kod faktiskt nås.
- **Patch- och minor-uppdateringar** av sårbara paket: PR om bygg och tester går igenom.
- **Major-uppdateringar**: issue med vad som bryts (läs changeloggen).

## 2. Hemligheter

```bash
git grep -n -I -E "(api[_-]?key|secret|password|passwd|token|connectionstring|private[_-]?key)\s*[:=]" -- ':!*.lock' ':!*lock.json' | head -50
git log -p --since="30 days ago" | grep -n -i -E "BEGIN (RSA|OPENSSH) PRIVATE KEY|sk_live_|AKIA[0-9A-Z]{16}" | head
```

Ett hittat riktigt nyckelvärde är **kritiskt**. Skriv aldrig ut själva värdet i issuen, bara fil och rad, och rekommendera rotation.

## 3. Kod (OWASP-fokus)

- **Åtkomstkontroll**: endpoints utan `[Authorize]`/`RequireAuthorization`, IDOR (hämtar order och liknande via id utan ägarkontroll), adminfunktioner.
- **Injection**: rå SQL med strängsammanslagning (`FromSqlRaw` med interpolation), kommandon, LDAP.
- **XSS**: `dangerouslySetInnerHTML`, osanerad markdown och HTML.
- **Auth**: lösenordshantering, JWT-validering (issuer, audience, lifetime, algoritm), token i `localStorage` jämfört med httpOnly-cookies, CSRF vid cookie-auth.
- **Betalning och pris**: priset ska räknas på servern, aldrig litas på från klienten. Webhook-signaturer verifieras. Idempotens.
- **Indata**: validering, filuppladdning (typ, storlek, sökväg), mass assignment (binder hela entiteten).
- **Konfiguration**: CORS `*` med credentials, HTTPS/HSTS, säkerhetsheaders (CSP, X-Content-Type-Options, Referrer-Policy), detaljerade fel i produktion, rate limiting.
- **Loggning**: personuppgifter eller tokens i loggar.

## Leverans

- **Interaktivt**: fynd sorterade på allvarlighetsgrad (critical/high/medium/low) med fil:rad, risk, exploateringsscenario i en mening och fix.
- **`--auto`** enligt `hq:proposal-protocol`, agent `security-auditor`:
  - Säkra beroendeuppdateringar: **en** samlad PR (`type:security`).
  - Kodfynd: issue per fynd (`type:security`, `"severity"` i metadata). Critical och high först.
  - Publicera aldrig exploateringsdetaljer för kritiska fynd i ett publikt repo. Kontrollera synligheten med `gh repo view --json visibility`. Är repot publikt: beskriv på hög nivå och skriv "detaljer i lokal rapport".
