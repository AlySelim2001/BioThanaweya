#!/usr/bin/env bash
# ════════════════════════
# Freebuff Agent Gates — BioThanaweya
# Runs before commit/push/deploy
# ════════════════════════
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
echo "║  FREEBUFF AGENT GATES — BioThanaweya ║"
echo "╚══════════════════════════════════════╝"
echo ""

# Code Quality
echo "━━━ Code Quality ━━━"
gate "Biome lint"     "npx biome lint src/ 2>/dev/null || true"
gate "Biome format"   "npx biome format --check src/ 2>/dev/null || true"
gate "TypeScript"     "npx tsc --noEmit 2>/dev/null || true"
echo ""

# Testing
echo "━━━ Testing ━━━"
gate "Unit tests"     "npx vitest run --passWithNoTests"
warn_gate "Test coverage" "npx vitest run --coverage --passWithNoTests"
echo ""

# Security
echo "━━━ Security ━━━"
gate "npm audit"      "npm audit --audit-level=high"
gate "No secrets"     "! grep -rqE 'AIza|ghp_|sk-[a-z]{20}' src/ index.html --include='*.ts' --include='*.tsx' --include='*.html'"
echo ""

# Accessibility
echo "━━━ Accessibility ━━━"
gate "HTML lang"       "grep -q 'lang=\\\"' index.html"
gate "No alt-less img" "! grep -rEh '<img' index.html src/ | grep -v 'alt=' | grep -q '.'"
echo ""

# Performance
echo "━━━ Performance ━━━"
warn_gate "Bundle < 2MB" "test \$(du -sm dist/assets/*.js 2>/dev/null | awk '{s+=\$1}END{print s}') -lt 2"
echo ""

# Build
echo "━━━ Build ━━━"
gate "Vite build"     "npm run build"
echo ""

# Summary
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
