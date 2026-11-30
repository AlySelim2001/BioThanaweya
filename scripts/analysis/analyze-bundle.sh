#!/usr/bin/env bash
set -euo pipefail

echo "=== Bundle Analysis ==="
echo "=== dist/ size ==="
du -sh dist/ 2>/dev/null || echo "dist/ not built"
echo ""

echo "=== Top 10 largest JS chunks ==="
find dist/assets -name "*.js" -exec ls -lh {} \; 2>/dev/null | sort -k5 -rh | head -10
echo ""

echo "=== Gzip sizes ==="
for f in dist/assets/*.js; do
  [ -f "$f" ] || continue
  gz=$(gzip -c "$f" | wc -c)
  orig=$(wc -c < "$f")
  echo "$f: $orig bytes → $gz bytes gzip"
done | sort -k3 -rn | head -10
