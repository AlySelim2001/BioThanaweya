"""M5 — Agentic system with tool permission matrix, step limit, & decision matrix RAG vs Fine-tune."""
from __future__ import annotations
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

import sys
from pathlib import Path
_REPO_ROOT = Path(__file__).resolve().parents[3]
if str(_REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(_REPO_ROOT))
from config import settings

ROOT = Path(__file__).resolve().parents[3]

class PermissionError(Exception):
    pass

class Agent:
    def __init__(self, name: str, role: str):
        self.name = name
        self.role = role
        self.step = 0
        self.max_steps = settings.agents.get("max_steps", 8)
        self.permission_matrix = settings.agents.get("tool_permission_matrix", {})
        self.decision_matrix = settings.agents.get("decision_matrix", {})

    def can(self, action: str, resource: str) -> bool:
        allowed = self.permission_matrix.get(action, [])
        return resource in allowed

    def step_in(self) -> bool:
        if self.step >= self.max_steps:
            raise PermissionError("max_steps_exceeded")
        self.step += 1
        return True

    def decide(self, task: str, evidence_score: Optional[float] = None) -> Dict[str, Any]:
        dm = self.decision_matrix
        rag = dm.get("rag", {})
        ft = dm.get("fine_tune", {})
        choose = "offline_fallback"
        if evidence_score is not None:
            if rag.get("min_context_score", 0) <= evidence_score <= rag.get("max_context_score", 0.9):
                choose = "rag"
            elif ft.get("min_training_data_points", 0) > 0:
                choose = "fine_tune"
        return {
            "agent": self.name,
            "role": self.role,
            "decision": choose,
            "task": task,
            "evidence_score": evidence_score,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

    def save_artifact(self, payload: Dict[str, Any], name: str = "agent_run") -> Path:
        out = ROOT / "artifacts" / "deliverables" / f"{name}.json"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        return out
