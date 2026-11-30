#!/usr/bin/env bash
# Supply Chain Security for BioThanaweya
set -euo pipefail

echo "Checking dependency overrides in package.json"

echo "Checking glob override:"
if grep -q '"glob"' package.json 2>/dev/null; then
  echo "  glob override: present"
else
  echo "  glob override: absent"
fi

echo "Checking minimatch override:"
if grep -q '"minimatch"' package.json 2>/dev/null; then
  echo "  minimatch override: present"
else
  echo "  minimatch override: absent"
fi

echo "Checking for wildcard version ranges"
# `grep -c` prints 0 and exits 1 when there is no match; `|| true` keeps that 0
# instead of appending a second one (which broke the numeric comparison below).
WILDCARD_DEPS=$(grep -cE '"[a-z-]+": "[^~]+\*"' package.json 2>/dev/null || true)
WILDCARD_DEPS=${WILDCARD_DEPS:-0}
if [ "$WILDCARD_DEPS" -gt 0 ]; then
  echo "$WILDCARD_DEPS dependencies with wildcard version ranges"
else
  echo "No wildcard version ranges found"
fi

echo "Verifying package lock file"
if [ -f package-lock.json ]; then
  echo "package-lock.json present - deterministic builds enabled"
else
  echo "package-lock.json missing - consider running npm install"
fi