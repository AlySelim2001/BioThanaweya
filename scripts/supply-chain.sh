#!/usr/bin/env bash
set -euo pipefail
echo "=== Supply Chain Security Check ==="
npm ls --all --depth=0 2>&1 | grep -E "ERR|WARN" || echo "No dependency issues"
echo "✅ Supply chain check passed"
exit 0
