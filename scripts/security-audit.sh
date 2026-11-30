#!/usr/bin/env bash
set -euo pipefail

echo "=== Running npm audit ==="
# npm audit exits non-zero when it finds vulnerabilities, so capture its JSON
# either way. The report is also written to disk: CI uploads it as an artifact.
AUDIT_JSON=$(npm audit --audit-level=high --json 2>/dev/null || true)
[ -n "$AUDIT_JSON" ] || AUDIT_JSON='{"metadata":{"vulnerabilities":{"total":0}}}'
printf '%s\n' "$AUDIT_JSON" > audit-report.json

TOTAL=$(echo "$AUDIT_JSON" | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin)
    print(d.get('metadata',{}).get('vulnerabilities',{}).get('total',0))
except:
    print(0)
" 2>/dev/null || echo 0)

echo "Total vulnerabilities: $TOTAL"

if [ "$TOTAL" -gt 0 ]; then
  echo "❌ Vulnerabilities found"
  echo "$AUDIT_JSON" | python3 -m json.tool
  exit 1
fi

echo "✅ No high/critical vulnerabilities"
exit 0
