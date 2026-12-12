"""M4 — Design-to-Code Handoff: token -> component -> manifest with verification."""
from __future__ import annotations
import json
from pathlib import Path
from typing import Any, Dict, List

import sys
import uuid
from datetime import datetime, timezone
from pathlib import Path
_REPO_ROOT = Path(__file__).resolve().parents[3]
if str(_REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(_REPO_ROOT))
from ..core.design_tokens import COMPONENT_STATES, load_or_default, save as save_tokens, DESIGN_TOKEN_FILE
from ..core.components import ComponentSpec, button_spec, input_spec, card_spec
from ..observability.trace import Logger

ROOT = Path(__file__).resolve().parents[3]

def timestamp() -> str:
    return datetime.now(timezone.utc).isoformat()

def generate_id() -> str:
    return uuid.uuid4().hex
LOGGER = Logger(ROOT / "audit_logs")

class HandoffError(Exception):
    pass

def ensure_tokens_file() -> None:
    if not DESIGN_TOKEN_FILE.exists():
        save_tokens(load_or_default())

def chain(components: List[ComponentSpec]) -> List[Dict[str, Any]]:
    contract = load_or_default()
    out = []
    for comp in components:
        if comp.states and not comp.validate().get("valid", False):
            raise HandoffError(f"token '{comp.tokens}' missing in DesignTokens")
        if not all(s in COMPONENT_STATES for s in comp.states):
            raise HandoffError(f"component '{comp.name}' missing state")
        comp.validate()
        out.append(comp.manifest)
    return out

def handoff(components: List[ComponentSpec], data: Dict[str, Any] = None) -> Dict[str, Any]:
    specs = chain(components)
    manifest = {
        "handoff_id": "design-to-code-" + generate_id(),
        "engineered_at": timestamp(),
        "components": specs,
        "quality_checks": {
            "a11y": 0,
            "contrast": 0,
            "loading": 0,
            "empty": 0,
        },
        "runtimes": {"browser": "web", "mobile": "mobile", "rtl": True},
        "data": data or {},
    }
    LOGGER.log("handoff_chain", {"components": len(specs), "manifests": len(specs)})
    return manifest
