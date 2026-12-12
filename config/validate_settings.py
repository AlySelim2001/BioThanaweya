"""Pydantic/zod-compatible validation for config/settings.py (M1 + M3)."""
from __future__ import annotations
import os
import re
from pathlib import Path
from typing import Literal

try:
    from pydantic import BaseModel, Field, field_validator
except ImportError:  # pragma: no cover - fallback to zod-like runtime checks
    class BaseModel: ...
    def Field(default=..., default_factory=None, **kwargs):
        if default_factory is not None:
            try:
                return default_factory()
            except Exception:
                return default
        return default
    def field_validator(*args, **kwargs):
        def deco(fn):
            return fn
        return deco

BASE_DIR = Path(__file__).resolve().parent.parent

def _load_patterns() -> dict:
    try:
        import sys
        from pathlib import Path
        root = Path(__file__).resolve().parent.parent
        if str(root) not in sys.path:
            sys.path.insert(0, str(root))
        from config.settings import PATTERNS
        return PATTERNS
    except Exception:
        return {}

# --- constants shared across validators ---
DEFAULT_PATTERNS = [
    r"AIza[0-9A-Za-z_-]{35}",
    r"ghp_[0-9A-Za-z]{36}",
    r"gho_[0-9A-Za-z]{36}",
    r"ghu_[0-9A-Za-z]{36}",
    r"ghs_[0-9A-Za-z]{36}",
    r"ghr_[0-9A-Za-z]{36}",
    r"sk-[a-zA-Z0-9]{20,}",
    r"xox[baprs]-[0-9a-zA-Z-]{10,}",
]

class Settings(BaseModel):
    stores: dict = Field(default_factory=lambda: {
        "memory": {"type": "memory", "max_items": 1000, "ttl_seconds": 300},
        "json": {"type": "json", "path": str(BASE_DIR / "data" / "store.json"), "auto_create": True},
        "indexed_db": {"type": "indexed_db", "enabled": False, "store_name": "ai_platform", "version": 1},
    })
    models: dict = Field(default_factory=lambda: {
        "gateway": {
            "default_provider": "local",
            "providers": {
                "local": {"enabled": True, "base_url": "http://localhost:8080", "model": "phi-3", "timeout_ms": 30000},
                "gemini": {"enabled": False, "api_key_env": "GEMINI_API_KEY", "model": "gemini-3.8-flash", "timeout_ms": 45000},
                "anthropic": {"enabled": False, "api_key_env": "ANTHROPIC_API_KEY", "model": "claude-3-haiku-20240307", "timeout_ms": 30000},
                "openai": {"enabled": False, "api_key_env": "OPENAI_API_KEY", "model": "gpt-3.5-turbo", "timeout_ms": 30000},
            },
            "budget": {"max_tokens_per_call": 4096, "max_cost_per_call_usd": 0.005, "max_latency_p95_ms": 30000},
        },
        "embedding": {"default_model": "sentence-transformers/paraphrase-multilingual-qnli", "dims": 768, "cache": {"enabled": True, "ttl_seconds": 3600, "max_entries": 10000}},
    })
    patterns: dict = Field(default_factory=lambda: _load_patterns())
    rag: dict = Field(default_factory=lambda: {
        "enabled": True, "top_k": 5, "score_threshold": 0.55, "chunk_size": 640, "chunk_overlap": 80,
        "embed_model": "sentence-transformers/paraphrase-multilingual-qnli", "vectors_dir": str(BASE_DIR / "data" / "vectors"),
    })
    evals: dict = Field(default_factory=lambda: {
        "scientific": {"stability_min": 0.98, "accuracy_min": 0.90, "latency_p95_ms_max": 30000},
        "security": {"secrets_always_blocked": True, "prompt_injection_blocked": True, "phish_check_enabled": True},
        "cost_efficiency": {"cost_per_million_tokens_max_usd": 8.0, "latency_p95_ms_max": 30000, "fallback_rate_max": 0.05},
        "regression": {"max_regressions_per_run": 0, "test_files": ["src/__tests__/unit/*.test.ts", "src/services/__tests__/*.test.ts", "src/server/middleware/__tests__/*.test.ts"]},
    })
    audit: dict = Field(default_factory=lambda: {
        "log_dir": str(BASE_DIR / "audit_logs"), "metrics_dir": str(BASE_DIR / "metrics"), "trace_dir": str(BASE_DIR / "traces"), "format": "ndjson", "redact_pii": True, "retention_days": 30,
    })
    agents: dict = Field(default_factory=lambda: {
        "enabled": True, "max_steps": 8, "tool_permission_matrix": {"read": ["file","config","exams"], "write": ["exams"], "network": ["api"], "admin": []},
        "decision_matrix": {"rag": {"min_context_score": 0.4, "max_context_score": 0.9}, "fine_tune": {"min_training_data_points": 500, "min_improvement_deviation": 0.05}, "offline_fallback": {"enabled": True}},
    })

    @field_validator("models", mode="after")
    @classmethod
    def _validate_gateways(cls, v: dict) -> dict:
        gw = v.get("gateway", {})
        budget = gw.get("budget", {})
        if budget.get("max_tokens_per_call", 0) <= 0:
            raise ValueError("models.gateway.budget.max_tokens_per_call must be positive")
        if budget.get("max_cost_per_call_usd", 0) < 0:
            raise ValueError("models.gateway.budget.max_cost_per_call_usd must be >= 0")
        if budget.get("max_latency_p95_ms", 0) <= 0:
            raise ValueError("models.gateway.budget.max_latency_p95_ms must be positive")
        return v

    @field_validator("rag", mode="after")
    @classmethod
    def _validate_rag(cls, v: dict) -> dict:
        if v.get("top_k", 0) <= 0:
            raise ValueError("rag.top_k must be positive")
        if not (0.0 <= v.get("score_threshold", 0) <= 1.0):
            raise ValueError("rag.score_threshold must be in [0,1]")
        if v.get("chunk_size", 0) <= 0:
            raise ValueError("rag.chunk_size must be positive")
        if v.get("chunk_overlap", 0) < 0:
            raise ValueError("rag.chunk_overlap must be >= 0")
        return v

    @field_validator("audit", mode="after")
    @classmethod
    def _validate_audit(cls, v: dict) -> dict:
        for key in ("log_dir", "metrics_dir", "trace_dir"):
            val = v.get(key)
            if not val:
                raise ValueError(f"audit.{key} must be a non-empty string")
        return v

    @field_validator("agents", mode="after")
    @classmethod
    def _validate_agents(cls, v: dict) -> dict:
        dm = v.get("decision_matrix", {})
        rag = dm.get("rag", {})
        ft = dm.get("fine_tune", {})
        if rag.get("min_context_score", 0) < 0 or rag.get("min_context_score", 0) > 1:
            raise ValueError("rag.min_context_score must be in [0,1]")
        if ft.get("min_training_data_points", 0) < 0:
            raise ValueError("fine_tune.min_training_data_points must be positive")
        if ft.get("min_improvement_deviation", 0) < 0:
            raise ValueError("fine_tune.min_improvement_deviation must be >= 0")
        return v

    @field_validator("patterns", mode="after")
    @classmethod
    def _validate_patterns(cls, v: dict) -> dict:
        if not isinstance(v, dict):
            raise ValueError("patterns must be a dict")
        # Backward-compatible validation for regex pattern lists, if present.
        if isinstance(v.get("patterns"), list):
            for pat in v.get("patterns", []):
                try:
                    re.compile(pat)
                except re.error as e:
                    raise ValueError(f"invalid regex in patterns: {pat!r} ({e})")
        return v

    def verify(self) -> bool:
        # Placeholder self-check; actual logic lives in src/llm_platform/core/verify.py
        return True

    def save(self, path: str | Path = None) -> None:
        import json
        p = Path(path) if path else BASE_DIR / "config" / "quality_thresholds.json"
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(json.dumps(self.model_dump(), indent=2) + "\n", encoding="utf-8")

def load_settings() -> Settings:
    return Settings()
