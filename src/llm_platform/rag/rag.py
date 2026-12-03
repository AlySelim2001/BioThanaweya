"""M2 — Advanced prompting, Semantic Search & Vector RAG.
Patterns: zero_shot, few_shot, CoT, ReAct. Groundedness + citations enforced.
"""
from __future__ import annotations
import json
import re
import os
from pathlib import Path
from typing import Any, Dict, List

from ...config import settings

ROOT = Path(__file__).resolve().parent.parent.parent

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
        try:
            for line in self.index_path.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if not line:
                    continue
                rec = json.loads(line)
                self.nodes.append(Node(rec["id"], rec["text"], rec.get("meta", {})))
        except Exception:
            self.nodes = []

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
        qtokens = set(re.findall(r"[A-Za-z0-9]+", query.lower()))
        scored = []
        for node in self.nodes:
            if not node.text:
                continue
            ntokens = set(re.findall(r"[A-Za-z0-9]+", node.text.lower()))
            if not qtokens:
                score = 0.0
            else:
                score = len(qtokens & ntokens) / len(qtokens)
            if score >= score_threshold:
                scored.append({"id": node.id, "text": node.text, "score": round(score, 4), "meta": node.meta, "source": "vector_store"})
        scored.sort(key=lambda x: x["score"], reverse=True)
        return scored[:top_k]

def build_prompt(pattern: str, context: List[Dict[str, Any]], question: str, language: str = "ar") -> str:
    base = settings.patterns.get(pattern, settings.patterns.get("zero_shot", {}))
    template = base.get("template", base.get("template", "Question: {question}\nAnswer:"))
    ctx_text = "\n\n".join([f"[{n['source']}] {n['text']}" for n in context])
    filled = template.replace("{question}", question).replace("{context}", ctx_text)
    return filled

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
