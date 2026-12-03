"""M2/M4 — UI component contract: required states, data contract, no style bleed."""
from __future__ import annotations
from typing import Any, Dict, List

from ..core.design_tokens import COMPONENT_STATES, load_or_default

class ComponentSpec:
    def __init__(self, name: str, tokens: str, states: List[str] = None, theme: str = "default", data: Dict[str, Any] = None):
        self.name = name
        self.tokens = tokens
        self.states = states or COMPONENT_STATES
        self.theme = theme
        self.data = data or {}
        self.manifest = {
            "component": name,
            "designToken": tokens,
            "states": self.states,
            "theme": theme,
            "dataPath": self.data.get("path", ""),
            "constraints": self._constraints(),
        }

    def _constraints(self) -> List[str]:
        return [
            "tokens must resolve",
            "child cannot exceed layout",
            "no inline style outside DesignToken",
            "no hard-coded contrast ratio",
            "prop name must be stable",
        ]

    def validate(self) -> Dict[str, Any]:
        return {
            "component": self.name,
            "valid": all([self.tokens in load_or_default().get("colors", {})]),
            "missing": [s for s in self.states if s not in COMPONENT_STATES],
            "manifest": self.manifest,
        }

def button_spec() -> ComponentSpec:
    return ComponentSpec(
        name="button-primary",
        tokens="brand-600",
        states=["default","hover","focus","active","disabled","loading","error","empty"],
        theme="primary",
        data={"path": "src/components/ui/Button.tsx"},
    )

def input_spec() -> ComponentSpec:
    return ComponentSpec(
        name="input",
        tokens="surface-100",
        states=["default","hover","focus","active","disabled","loading","error","empty"],
        theme="field",
        data={"path": "src/components/ui/Input.tsx"},
    )

def card_spec() -> ComponentSpec:
    return ComponentSpec(
        name="card",
        tokens="surface-100",
        states=["default","hover","focus","disabled","empty"],
        theme="surface",
        data={"path": "src/components/common/Card.tsx"},
    )
