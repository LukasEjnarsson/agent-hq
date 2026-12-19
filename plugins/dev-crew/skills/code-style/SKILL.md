---
name: code-style
description: Lukas kodstil och konventioner för React + TypeScript + Vite + Tailwind och ASP.NET Core Web API. Använd alltid när du skriver, ändrar eller granskar kod i Lukas projekt, och när någon frågar "hur skriver vi X här".
---

# Kodstil

Gäller i alla projekt. Projektspecifika avvikelser står under `style.notes` i `.claude/agent-hq.yaml` och **går före** reglerna här. Befintliga mönster i kodbasen går också före. Följ dem hellre än att införa ett nytt sätt.

## Allmänt

- **Läsbarhet före smarthet.** Tydliga namn, små funktioner och tidiga returer.
- **Minsta ändring som löser problemet.** Refaktorera inte orelaterad kod i samma ändring.
- **Inga döda kodrester**: utkommenterad kod, oanvända imports och `console.log` tas bort.
- **Kommentarer förklarar *varför*, inte *vad*.**
- **Fel hanteras explicit.** Inga tysta `catch {}`.
- **Konfiguration och hemligheter** kommer från miljövariabler eller config, aldrig hårdkodade.
- Engelska i kod, namn och commits. Svenska går bra i UI-texter om projektets språk är svenska.

## Stackspecifikt

- React, TypeScript, Vite och Tailwind: läs [references/react-ts.md](references/react-ts.md)
- ASP.NET Core Web API: läs [references/aspnet-core.md](references/aspnet-core.md)

## Commits och PR:er

- Conventional Commits: `feat(scope): ...`, `fix(scope): ...`, `refactor`, `test`, `docs`, `chore`, `perf`.
- En PR ska göra en sak. Skriv i PR-texten hur ändringen testats.

## Innan du säger att du är klar

1. Det bygger (`commands.build`).
2. Testerna går igenom (`commands.test`), och nya tester finns för ny logik.
3. Lint är rent (`commands.lint`).
4. Diffen innehåller bara det som behövs.
