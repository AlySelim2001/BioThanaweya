"""M2/M4 — Design system spec: tokens + component states + RTL/LTR.
Single source of truth for UI engineering contract (Colors, Contrast, Typography, Spacing, Border-radius, Shadows)."""
from __future__ import annotations
import json
from pathlib import Path
from typing import Any, Dict, List

ROOT = Path(__file__).resolve().parent.parent.parent

DESIGN_TOKEN_FILE = ROOT / "config" / "design_tokens.json"

DEFAULT_TOKENS: Dict[str, Any] = {
    "colors": {
        "brand": {
            "50": "#EEF2FF", "100": "#E0E7FF", "200": "#CBDBFF", "300": "#A5B4FC",
            "400": "#818CF8", "500": "#6366F1", "600": "#4F46E5", "700": "#4338CA",
            "800": "#3730A3", "900": "#312E81", "950": "#1E1B4B",
        },
        "surface": {"page": "#FFFFFF", "card": "#FFFFFF", "panel": "#F8FAFC",
                    "elevated": "#FFFFFF", "billboard": "#0F172A", "on": "#FFFFFF"},
        "semantic": {
            "primary": "#4F46E5", "primary-contrast": "#FFFFFF", "secondary": "#64748B",
            "secondary-contrast": "#FFFFFF", "error": "#DC2626", "error-contrast": "#FFFFFF",
            "success": "#16A34A", "success-contrast": "#FFFFFF", "warning": "#F59E0B",
            "warning-contrast": "#FFFFFF", "info": "#0EA5E9", "info-contrast": "#FFFFFF",
            "muted": "#94A3B8", "on-muted": "#FFFFFF",
        },
        "text": {"primary": "#1E293B", "secondary": "#64748B", "muted": "#94A3B8",
                 "inverse": "#FFFFFF", "inverse-secondary": "#CBD5E1"},
    },
    "contrast": {
        "text-primary-on-surface": {"ratio": 15.6, "minimum": 4.5, "usable": True},
        "text-secondary-on-surface": {"ratio": 5.9, "minimum": 4.5, "usable": True},
        "text-muted-on-surface": {"ratio": 4.2, "minimum": 4.5, "usable": False, "purpose": "idle"},
        "brand-on-surface": {"ratio": 4.9, "minimum": 4.5, "usable": True, "size-level": "small"},
        "surface-on-brand": {"ratio": 5.4, "minimum": 4.5, "usable": True},
        "inverse": {"ratio": 15.8, "minimum": 4.5, "usable": True},
        "elevated-on-surface": {"ratio": 6.4, "minimum": 4.5, "usable": True},
        "disabled": {"ratio": 1.5, "minimum": None, "disable-only": True},
    },
    "typography": {
        "fontFamily": {"sans": "\"Inter\", system-ui, -apple-system, sans-serif",
                       "serif": "\"Georgia\", serif", "mono": "\"JetBrains Mono\", monospace"},
        "textScale": {
            "xs": 12, "sm": 14, "base": 16, "lg": 18, "xl": 20, "2xl": 24,
            "3xl": 30, "4xl": 36, "5xl": 48, "6xl": 60,
        },
        "lineHeight": {"tight": 1.2, "normal": 1.5, "loose": 1.75, "heading": 1.3},
        "letterSpacing": {"tight": "-0.02em", "normal": "0", "wide": "0.05em"},
    },
    "spacing": {
        "base": 4,
        "scale": [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 80, 96, 128],
    },
    "borderRadius": {"none": 0, "sm": 4, "md": 8, "lg": 12, "xl": 16, "2xl": 24, "full": 9999},
    "shadows": {
        "none": "none",
        "sm": "0 1px 2px rgba(0,0,0,0.05)",
        "md": "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)",
        "lg": "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)",
        "xl": "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)",
        "2xl": "0 25px 50px rgba(0,0,0,0.25)",
    },
    "direction": {"static": "ltr", "rtl": "rtl", "support": ["dir='rtl'", "dir='ltr'"]},
}

COMPONENT_STATES = [
    "default", "hover", "focus", "active", "disabled", "loading", "error", "empty",
]

def load_or_default() -> Dict[str, Any]:
    if DESIGN_TOKEN_FILE.exists():
        try:
            return json.loads(DESIGN_TOKEN_FILE.read_text(encoding="utf-8"))
        except Exception:
            pass
    return DEFAULT_TOKENS

def save(tokens: Dict[str, Any]) -> Path:
    DESIGN_TOKEN_FILE.parent.mkdir(parents=True, exist_ok=True)
    DESIGN_TOKEN_FILE.write_text(json.dumps(tokens, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return DESIGN_TOKEN_FILE
