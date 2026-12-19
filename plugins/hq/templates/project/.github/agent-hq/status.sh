#!/usr/bin/env bash
# Agent HQ live-status.
# Användning: status.sh "<vad agenten gör just nu>" [running|success|failure|cancelled]
#
# Skriver en kommentar per körning och agent i issuen med etiketten "agent-hq:status".
# Konsolen läser kommentarerna för att visa vad agenterna gör just nu.
# Misslyckas aldrig hårt: status får inte stoppa en körning.
set -uo pipefail

TEXT="${1:-}"
STATE="${2:-running}"
AGENT="${AGENT_NAME:-unknown}"
RUN="${GITHUB_RUN_ID:-local}"
REPO="${GITHUB_REPOSITORY:-}"
LABEL="agent-hq:status"

# Lokalt (utan GitHub Actions): skriv bara ut.
if [ -z "$REPO" ]; then
  echo "[agent-hq] $AGENT ($STATE): $TEXT"
  exit 0
fi

ISSUE=$(gh issue list -R "$REPO" --label "$LABEL" --state open --limit 1 --json number -q '.[0].number // empty' 2>/dev/null || true)
if [ -z "$ISSUE" ]; then
  gh label create "$LABEL" -R "$REPO" --color 0e8a16 --description "Agent HQ live-status" --force >/dev/null 2>&1 || true
  URL=$(gh issue create -R "$REPO" --title "🤖 Agent HQ – live-status" --label "$LABEL" \
    --body "Agenterna skriver här vad de gör just nu. Konsolen läser den här issuen. **Stäng inte.**" 2>/dev/null) || exit 0
  ISSUE="${URL##*/}"
fi

KEY="run:$RUN agent:$AGENT"
HEADER="<!-- agent-hq-status $KEY state:$STATE -->"
TITLE="**$AGENT** · [körning $RUN](https://github.com/$REPO/actions/runs/$RUN) · \`$STATE\`"
LINE="- $(date -u +%H:%M) $TEXT"

EXISTING=$(gh api "repos/$REPO/issues/$ISSUE/comments?per_page=100" --paginate \
  --jq ".[] | select(.body | contains(\"$KEY \")) | {id, body} | @base64" 2>/dev/null | tail -1 || true)

if [ -n "$EXISTING" ]; then
  ID=$(printf '%s' "$EXISTING" | base64 -d | jq -r .id)
  OLD=$(printf '%s' "$EXISTING" | base64 -d | jq -r .body | grep '^- ' | tail -n 40)
  BODY="$HEADER"$'\n'"$TITLE"$'\n\n'"$OLD"$'\n'"$LINE"
  gh api -X PATCH "repos/$REPO/issues/comments/$ID" -f body="$BODY" >/dev/null 2>&1 || true
else
  BODY="$HEADER"$'\n'"$TITLE"$'\n\n'"$LINE"
  gh api -X POST "repos/$REPO/issues/$ISSUE/comments" -f body="$BODY" >/dev/null 2>&1 || true
fi

echo "[agent-hq] $AGENT ($STATE): $TEXT"
