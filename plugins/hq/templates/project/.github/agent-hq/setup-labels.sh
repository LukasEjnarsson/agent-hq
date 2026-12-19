#!/usr/bin/env bash
# Skapar alla etiketter som Agent HQ och konsolen använder. Kör en gång per repo.
set -euo pipefail
REPO="${1:-$(gh repo view --json nameWithOwner -q .nameWithOwner)}"

label() { gh label create "$1" -R "$REPO" --color "$2" --description "$3" --force >/dev/null && echo "✓ $1"; }

# Flöde
label "agent-proposal"   "5319e7" "Förslag från en agent som väntar på beslut"
label "agent-report"     "c5def5" "Rapport från en agent (information)"
label "approved"         "0e8a16" "Godkänd i Agent HQ-konsolen"
label "build"            "1d76db" "Implementer-agenten ska bygga detta"
label "in-progress"      "fbca04" "Implementer bygger"
label "rejected"         "b60205" "Avvisad i Agent HQ-konsolen"
label "needs-changes"    "d93f0b" "Kodgranskningen hittade blockerande fynd"
label "in-linear"        "5e6ad2" "Synkad till Linear"
label "agent-hq:status"  "0e8a16" "Agent HQ live-status"

# Typer
label "type:feature"  "a2eeef" "Ny funktion"
label "type:bug"      "d73a4a" "Bugg"
label "type:security" "b60205" "Säkerhet"
label "type:tests"    "bfd4f2" "Tester"
label "type:refactor" "e4e669" "Refaktorering och teknisk skuld"
label "type:design"   "f9a8d4" "Design"
label "type:strategy" "7057ff" "Strategi"
label "type:report"   "c5def5" "Rapport"
label "type:brief"    "fef2c0" "Morgonbrief"
label "type:review"   "bfdadc" "Kodgranskning"

# Agenter
for a in chief-of-staff bug-hunter security-auditor test-writer code-analyst code-reviewer implementer \
         ux-auditor market-analyst competitor-analyst strategist feature-ideator designer; do
  label "agent:$a" "ededed" "Skapad av agenten $a"
done

echo "Klart: etiketter skapade i $REPO"
