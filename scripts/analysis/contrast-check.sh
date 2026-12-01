#!/usr/bin/env bash
set -euo pipefail
echo "=== WCAG Contrast Audit ==="
python3 << 'PY'
import colorsys, re

def lum(hexs):
    hexs = hexs.lstrip('#')
    if len(hexs) == 3:
        hexs = ''.join(c*2 for c in hexs)
    r = int(hexs[0:2], 16) / 255
    g = int(hexs[2:4], 16) / 255
    b = int(hexs[4:6], 16) / 255
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = f(r), f(g), f(b)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def ratio(a, b):
    la, lb = lum(a), lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)

slate = {
    "100": "#f8fafc", "200": "#f1f5f9", "300": "#e2e8f0", "400": "#cbd5e1",
    "500": "#94a3b8", "600": "#64748b", "700": "#475569", "800": "#1e293b",
    "900": "#0f172a", "950": "#020617"
}

dark_bg = "#0B132B"
dark_bg2 = "#0F1A3A"
dark_bg3 = "#1A284A"

print("=== Light slate text on dark project backgrounds ===")
for shade_num in ["100", "200", "300", "400", "500", "600", "700", "800", "900", "950"]:
    hexval = slate[shade_num]
    r = ratio(hexval, dark_bg)
    r2 = ratio(hexval, dark_bg2)
    r3 = ratio(hexval, dark_bg3)
    status = "✅" if r >= 4.5 else ("⚠️" if r >= 3 else "❌")
    status2 = "✅" if r2 >= 4.5 else ("⚠️" if r2 >= 3 else "❌")
    status3 = "✅" if r3 >= 4.5 else ("⚠️" if r3 >= 3 else "❌")
    print(f"  text-slate-{shade_num:>3} on bg-primary: ratio={r:.2f} {status}")
    print(f"  text-slate-{shade_num:>3} on bg-secondary: ratio={r2:.2f} {status2}")
    print(f"  text-slate-{shade_num:>3} on bg-tertiary: ratio={r3:.2f} {status3}")

# Also check bioteal and bioemerald accents on dark backgrounds
print("\n=== Accent colors on dark backgrounds ===")
accent_colors = {
    "bioteal DEFAULT": "#00F5D4",
    "bioteal 400": "#00F5D4", 
    "bioteal 500": "#00B4D8",
    "bioteal 600": "#5AF0E8",
    "bioemerald DEFAULT": "#10B981",
    "bioemerald 500": "#10B981",
    "bioemerald 600": "#059669",
}
for name, hexval in accent_colors.items():
    r = ratio(hexval, dark_bg)
    r2 = ratio(hexval, dark_bg2)
    status = "✅" if r >= 4.5 else ("⚠️" if r >= 3 else "❌")
    status2 = "✅" if r2 >= 4.5 else ("⚠️" if r2 >= 3 else "❌")
    print(f"  {name:>20} on bg-primary: ratio={r:.2f} {status}")
    print(f"  {name:>20} on bg-secondary: ratio={r2:.2f} {status2}")

# Check biotrap/amber
print("\n=== Biotrap/amber on dark backgrounds ===")
trap_colors = {
    "biotrap DEFAULT": "#F59E0B",
    "biotrap 500": "#F59E0B",
    "biotrap 600": "#D97706",
}
for name, hexval in trap_colors.items():
    r = ratio(hexval, dark_bg)
    r2 = ratio(hexval, dark_bg2)
    status = "✅" if r >= 4.5 else ("⚠️" if r >= 3 else "❌")
    status2 = "✅" if r2 >= 4.5 else ("⚠️" if r2 >= 3 else "❌")
    print(f"  {name:>20} on bg-primary: ratio={r:.2f} {status}")
    print(f"  {name:>20} on bg-secondary: ratio={r2:.2f} {status2}")
PY
