#!/usr/bin/env bash
# BioThanaweya CI / Agent Gate Runner
# Lifecycle: commit → security → deploy
# Mirrors .agents/agent-gates.sh but is executable from package.json scripts.
set -euo pipefail

PASS=0; FAIL=0; WARN=0

gate() {
  local name="$1"; shift
  echo -n "🔒 $name... "
  if eval "$@" >/dev/null 2>&1; then
    echo "✅"; PASS=$((PASS+1))
  else
    echo "❌"; FAIL=$((FAIL+1))
  fi
}

warn_gate() {
  local name="$1"; shift
  echo -n "⚠️  $name... "
  if eval "$@" >/dev/null 2>&1; then
    echo "✅"; PASS=$((PASS+1))
  else
    echo "⚠️"; WARN=$((WARN+1))
  fi
}

echo "╔══════════════════════════════════════╗"
echo "║  BioThanaweya Agent Gates            ║"
echo "╚══════════════════════════════════════╝"
echo ""

echo "━━━ Code Quality ━━━"
gate "TypeScript"     "npx tsc --noEmit"
echo ""

echo "━━━ Testing ━━━"
gate "Unit tests"     "npx vitest run --environment jsdom --passWithNoTests"
warn_gate "Coverage"    "npx vitest run --environment jsdom --coverage --passWithNoTests"
echo ""

echo "━━━ Security ━━━"
gate "npm audit"      "npm audit --audit-level=high"
gate "No secrets"     "! grep -rqE 'AIza|ghp_|sk-[a-z]{20}' src/ index.html --include='*.ts' --include='*.tsx' --include='*.html'"
echo ""

echo "━━━ Accessibility ━━━"
gate "HTML lang"       "grep -q 'lang=\\\"' index.html"
gate "No alt-less img" "! grep -rEh '<img' index.html src/ | grep -v 'alt=' | grep -q '.'"
echo ""

echo "━━━ Performance ━━━"
warn_gate "Bundle < 2MB" "test \$(du -sm dist/assets/*.js 2>/dev/null | awk '{s+=\$1}END{print s}') -lt 2"
echo ""

echo "━━━ Build ━━━"
gate "Vite build"     "npm run build"
echo ""

echo "╔══════════════════════════════════════╗"
printf "║  PASS: %s  FAIL: %s  WARN: %s          ║\n" "$PASS" "$FAIL" "$WARN"
echo "╚══════════════════════════════════════╝"
echo ""
if [ "$FAIL" -gt 0 ]; then
  echo "🛑 GATES FAILED — cannot proceed"
  exit 1
elif [ "$WARN" -gt 0 ]; then
  echo "⚠️  Warnings present — review recommended"
  exit 0
else
  echo "✅ ALL GATES PASSED — safe to deploy"
  exit 0
fi
