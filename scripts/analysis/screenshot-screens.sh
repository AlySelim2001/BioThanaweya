#!/usr/bin/env bash
set -euo pipefail
mkdir -p docs/audit/phase-18/screens

# Start preview server
npm run preview -- --port 4173 &
PREV=$!
sleep 4

# Capture home screen
npx playwright screenshot --viewport-size=390,844 --wait-for-timeout=3000 \
  "http://localhost:4173/" docs/audit/phase-18/screens/home.png || true

# Capture each route/screen (adjust routes for the application)
for r in dashboard formula-lab fsrs-review practice settings simulated-exam topic-detail simulation; do
  npx playwright screenshot --viewport-size=390,844 --wait-for-timeout=3000 \
    "http://localhost:4173/#/$r" "docs/audit/phase-18/screens/$r.png" || true
done

ls -la docs/audit/phase-18/screens/

# Kill preview server
kill $PREV 2>/dev/null || true