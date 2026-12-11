"""M2 — Advanced prompting, Semantic Search & Vector RAG.
Patterns: zero_shot, few_shot, CoT, ReAct. Groundedness + citations enforced.
"""
from __future__ import annotations
import json
import re
import os
from pathlib import Path
from typing import Any, Dict, List

import sys
from pathlib import Path
_REPO_ROOT = Path(__file__).resolve().parents[3]
if str(_REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(_REPO_ROOT))
from config import settings

ROOT = Path(__file__).resolve().parents[3]

class Node:
    def __init__(self, id: str, text: str, meta: Dict[str, Any]):
        self.id = id
        self.text = text
        self.meta = meta

class VectorStore:
    def __init__(self, base: str | Path = None):
        self.base = Path(base) if base else ROOT / "data" / "vectors"
        self.base.mkdir(parents=True, exist_ok=True)
        self.index_path = self.base / "nodes.jsonl"
        self.nodes: List[Node] = []
        self._load()

    def _load(self) -> None:
        self.nodes = []
        if not self.index_path.exists():
            return
        if not self.index_path.exists():
            return
        for line in self.index_path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line:
                continue
            try:
                rec = json.loads(line)
                if not isinstance(rec, dict) or "id" not in rec or "text" not in rec:
                    continue
                self.nodes.append(Node(str(rec["id"]), str(rec["text"]), rec.get("meta", {}) if isinstance(rec.get("meta", {}), dict) else {}))
            except (json.JSONDecodeError, KeyError, TypeError, ValueError):
                continue

    def add(self, docs: List[Dict[str, Any]]) -> int:
        count = 0
        with self.index_path.open("a", encoding="utf-8") as fh:
            for doc in docs:
                entry = {"id": doc.get("id", "doc-" + str(os.urandom(4).hex())), "text": doc["text"], "meta": doc.get("meta", {})}
                fh.write(json.dumps(entry) + "\n")
                count += 1
        self._load()
        return count

    def search(self, query: str, top_k: int = 5, score_threshold: float = 0.5) -> List[Dict[str, Any]]:
        # Deterministic heuristic: rank by exact token overlap (no external dependency).
        qtokens = set(re.findall(r"[A-Za-z0-9\u0600-\u06FF]+", query.lower()))
        scored = []
        for node in self.nodes:
            if not node.text:
                continue
            ntokens = set(re.findall(r"[A-Za-z0-9\u0600-\u06FF]+", node.text.lower()))
            if not qtokens:
                score = 0.0
            else:
                score = len(qtokens & ntokens) / len(qtokens)
            if score >= score_threshold:
                scored.append({"id": node.id, "text": node.text, "score": round(score, 4), "meta": node.meta, "source": "vector_store"})
        scored.sort(key=lambda x: x["score"], reverse=True)
        return scored[:top_k]

def build_prompt(pattern: str, context: List[Dict[str, Any]], question: str, language: str = "ar") -> str:
    patterns = settings.PATTERNS if hasattr(settings, "PATTERNS") else settings.patterns
    base = patterns.get(pattern, patterns.get("zero_shot", {}))
    template = base.get("template", "Question: {question}\nAnswer:")
    ctx_text = "\n\n".join([f"[{n.get('source', 'vector_store')}] {n.get('text', '')}" for n in context])
    language_guide = "Answer in Arabic with clear biological terminology." if language.startswith("ar") else "Answer in the requested language."
    variables = {
        "question": question,
        "context": ctx_text,
        "language": language,
        "language_guide": language_guide,
        "few_shot_examples": "",
        "concept": "",
        "thought": "",
        "action": "",
        "observation": "",
    }
    def replace(match: re.Match[str]) -> str:
        key = match.group(1)
        return str(variables.get(key, ""))
    return re.sub(r"\{([A-Za-z_][A-Za-z0-9_]*)\}", replace, template)

def groundness_check(judgment: Dict[str, Any]) -> Dict[str, Any]:
    """Enforce Groundedness: require citation, accept only if evidence is present."""
    if judgment.get("citation") and judgment.get("evidence"):
        return {
            "groundedness": "supported",
            "verdict": "accept",
            "citation": judgment["citation"],
            "evidence": judgment["evidence"][:500],
        }
    return {
        "groundedness": "unsupported",
        "verdict": "reject",
        "citation": judgment.get("citation", []),
        "evidence": [],
    }
