#!/usr/bin/env bash
set -euo pipefail
echo "=== WSOD Prevention Check ==="

# فحص 1: base path في dist
if grep -q 'src="/BioThanaweya/' dist/index.html 2>/dev/null; then
  echo "❌ WSOD RISK: dist/index.html uses /BioThanaweya/ base (Capacitor incompatible)"
  exit 1
fi
echo "✅ dist/index.html uses correct base"

# فحص 2: assets موجودة فعلاً
for asset in $(grep -oE 'src="[^"]*\.js"' dist/index.html | sed 's/src="//;s/"//'); do
  rel="${asset#./}"
  rel="${rel#/}"
  path="dist/${rel}"
  if [ -f "$path" ]; then
    echo "✅ $path exists"
  else
    echo "❌ MISSING: $path"
    exit 1
  fi
done

# فحص 3: capacitor sync
if [ -f android/app/src/main/assets/public/index.html ]; then
  echo "✅ Capacitor assets synced"
else
  echo "❌ Capacitor assets NOT synced — run: npx cap sync android"
  exit 1
fi

echo "✅ WSOD check passed"
