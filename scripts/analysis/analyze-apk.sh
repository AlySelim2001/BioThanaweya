#!/usr/bin/env bash
set -euo pipefail
APK="${1:-artifacts/app-debug.apk}"
[ -f "$APK" ] || { echo "APK not found: $APK"; exit 1; }

echo "=== APK Analysis: $APK ==="
echo "Size: $(du -h "$APK" | cut -f1)"
echo ""

echo "=== Manifest Info ==="
aapt dump badging "$APK" 2>/dev/null | head -10 || echo "aapt unavailable"
echo ""

echo "=== Top 15 Largest Assets ==="
unzip -l "$APK" | sort -rn | head -15
echo ""

echo "=== APK Contents Summary ==="
unzip -l "$APK" | awk '{print $4}' | sed 's|/[^/]*$||' | sort | uniq -c | sort -rn | head -10
