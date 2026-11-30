#!/usr/bin/env bash
set -euo pipefail

echo "=== Security Failure Probe ==="

# Check for hardcoded secrets
if grep -rE "(password|secret|api_key)\s*=\s*['\"][^'\"]{8,}['\"]" src/ --include="*.ts" --include="*.tsx" 2>/dev/null | grep -v ".test.ts"; then
  echo "⚠️  Potential hardcoded secrets found"
  exit 1
fi

echo "✅ No security failures detected"
exit 0
