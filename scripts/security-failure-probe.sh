#!/usr/bin/env bash
# Security Failure Probe for BioThanaweya
set -euo pipefail

echo "=== Security Failure Probe ==="
echo "Checking for known vulnerable patterns..."

# Check for potential hardcoded secrets
if grep -rE "(password|secret|api_key)\s*=\s*['\"][^'\"]{8,}['\"]" src/ --include="*.ts" --include="*.tsx" 2>/dev/null; then
  echo "⚠️  Potential hardcoded secrets found"
  exit 1
fi

echo "✅ No security failures detected"
exit 0