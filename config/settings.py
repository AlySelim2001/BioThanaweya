# =============================================================================
# BioThanaweya — AI Platform Configuration (Prompt Engineer Roadmap 2026)
# M1: Foundations & Model Gateway
# Storage: JSON (server-side), IndexedDB (client-side), memory (ephemeral)
# Scope: no secrets in this file — .env is the only source of runtime keys.
# =============================================================================

import os
from pathlib import Path
from typing import Literal

BASE_DIR = Path(__file__).resolve().parent.parent

# ---------------------------------------------------------------------------
# Data stores
# ---------------------------------------------------------------------------
STORES = {
    "memory": {
        "type": "memory",
        "max_items": 1000,
        # in-memory cache duration in seconds (0 = never expire)
        "ttl_seconds": 300,
    },
    "json": {
        "type": "json",
        "path": BASE_DIR / "data" / "store.json",
        "auto_create": True,
    },
    "indexed_db": {
        "type": "indexed_db",
        "enabled": os.getenv("ENABLE_IDB", "false").lower() == "true",
        "store_name": "ai_platform",
        "version": 1,
    },
}

# ---------------------------------------------------------------------------
# Model gateway — unified entry for LLM + embedding calls.
# Every call is routed through `gateway` in src/llm_platform/core/gateway.py.
# ---------------------------------------------------------------------------
MODELS = {
    "gateway": {
        "default_provider": "local",  # fallback chain: local -> gemini -> anthropic -> openai
        "providers": {
            "local": {
                "enabled": True,
                "base_url": os.getenv("LOCAL_LLM_BASE_URL", "http://localhost:8080"),
                "model": os.getenv("LOCAL_LLM_MODEL", "phi-3"),
                "timeout_ms": int(os.getenv("LOCAL_LLM_TIMEOUT_MS", "30000")),
            },
            "gemini": {
                "enabled": os.getenv("GEMINI_API_KEY", "").strip() != "",
                "api_key_env": "GEMINI_API_KEY",
                "model": os.getenv("GEMINI_MODEL", "gemini-3.8-flash"),
                "timeout_ms": int(os.getenv("GEMINI_TIMEOUT_MS", "45000")),
            },
            "anthropic": {
                "enabled": os.getenv("ANTHROPIC_API_KEY", "").strip() != "",
                "api_key_env": "ANTHROPIC_API_KEY",
                "model": os.getenv("ANTHROPIC_MODEL", "claude-3-haiku-20240307"),
                "timeout_ms": int(os.getenv("ANTHROPIC_TIMEOUT_MS", "30000")),
            },
            "openai": {
                "enabled": os.getenv("OPENAI_API_KEY", "").strip() != "",
                "api_key_env": "OPENAI_API_KEY",
                "model": os.getenv("OPENAI_MODEL", "gpt-3.5-turbo"),
                "timeout_ms": int(os.getenv("OPENAI_TIMEOUT_MS", "30000")),
            },
        },
        # Cost + latency budgets; used by M1/M3 metering and regression thresholds.
        "budget": {
            "max_tokens_per_call": int(os.getenv("MAX_TOKENS_PER_CALL", "4096")),
            "max_cost_per_call_usd": float(os.getenv("MAX_COST_PER_CALL_USD", "0.005")),
            "max_latency_p95_ms": int(os.getenv("MAX_LATENCY_P95_MS", "30000")),
        },
    },
    "embedding": {
        "default_model": "sentence-transformers/paraphrase-multilingual-qnli",
        "dims": 768,
        "cache": {
            "enabled": True,
            "ttl_seconds": 3600,
            "max_entries": 10000,
        },
    },
}

# ---------------------------------------------------------------------------
# Prompt & RAG patterns registered for M2/M5 (zero-shot, few-shot, CoT, ReAct)
# ---------------------------------------------------------------------------
PATTERNS = {
    "zero_shot": {
        "template": "You are an AI assistant for Egyptian Thanaweya Amma Biology. Answer the question in {language}.\n\nQuestion: {question}\n\nAnswer:",
        "max_tokens": 1024,
        "temperature": 0.2,
    },
    "few_shot": {
        "template": "You are an AI assistant for Egyptian Thanaweya Amma Biology.\n\n{language_guide}\n\nExamples:\n{few_shot_examples}\n\nNow answer:\n{question}\n\nAnswer:",
        "max_tokens": 1536,
        "temperature": 0.1,
        "required_examples": 3,
    },
    "cot": {
        "template": "Solve step by step, showing reasoning and citing sources.\n\nQuestion: {question}\n\nSteps:\n1. Identify the concept: {concept}\n2. Gather relevant facts from the retrieved context.\n3. Reason step-by-step.\n4. Cite context lines.\n\nAnswer:",
        "max_tokens": 2048,
        "temperature": 0.1,
    },
    "react": {
        "template": "You are a reasoning agent. Use the observed context to decide the next action.\n\nThought: {thought}\nAction: {action}\nObservation: {observation}\n\nRepeat until you can answer definitively, then cite all sources.",
        "max_tokens": 2048,
        "temperature": 0.1,
        "max_rounds": 6,
    },
}

# ---------------------------------------------------------------------------
# RAG / vector configuration (M2)
# ---------------------------------------------------------------------------
RAG = {
    "enabled": True,
    "top_k": 5,
    "score_threshold": 0.55,
    "chunk_size": 640,
    "chunk_overlap": 80,
    "embed_model": MODELS["embedding"]["default_model"],
    "vectors_dir": str(BASE_DIR / "data" / "vectors"),
}

# ---------------------------------------------------------------------------
# Evaluation & regression thresholds (M3/M4) — quality_gate.json read at runtime
# ---------------------------------------------------------------------------
EVALS = {
    "scientific": {
        "stability_min": 0.98,
        "accuracy_min": 0.90,
        "latency_p95_ms_max": 30000,
    },
    "security": {
        "secrets_always_blocked": True,
        "prompt_injection_blocked": True,
        "phish_check_enabled": True,
    },
    "cost_efficiency": {
        "cost_per_million_tokens_max_usd": 8.0,
        "latency_p95_ms_max": 30000,
        "fallback_rate_max": 0.05,
    },
    "regression": {
        "max_regressions_per_run": 0,
        "test_files": [
            "src/__tests__/unit/*.test.ts",
            "src/services/__tests__/*.test.ts",
            "src/server/middleware/__tests__/*.test.ts",
        ],
    },
}

# ---------------------------------------------------------------------------
# Observability & audit (M3/M4)
# ---------------------------------------------------------------------------
AUDIT = {
    "log_dir": str(BASE_DIR / "audit_logs"),
    "metrics_dir": str(BASE_DIR / "metrics"),
    "trace_dir": str(BASE_DIR / "traces"),
    "format": "ndjson",  # or json
    "redact_pii": True,
    "retention_days": 30,
}

# ---------------------------------------------------------------------------
# Agent system (M5)
# ---------------------------------------------------------------------------
AGENTS = {
    "enabled": True,
    "max_steps": 8,
    "tool_permission_matrix": {
        "read": ["file", "config", "exams"],
        "write": ["exams"],
        "network": ["api"],
        "admin": [],
    },
    "decision_matrix": {
        "rag": {"min_context_score": 0.4, "max_context_score": 0.9},
        "fine_tune": {"min_training_data_points": 500, "min_improvement_deviation": 0.05},
        "offline_fallback": {"enabled": True},
    },
}

# ---------------------------------------------------------------------------
# PII & secret redaction rules (M4)
# ---------------------------------------------------------------------------
PII = {
    "patterns": [
        r"AIza[0-9A-Za-z_-]{35}",
        r"ghp_[0-9A-Za-z]{36}",
        r"gho_[0-9A-Za-z]{36}",
        r"ghu_[0-9A-Za-z]{36}",
        r"ghs_[0-9A-Za-z]{36}",
        r"ghr_[0-9A-Za-z]{36}",
        r"sk-[a-zA-Z0-9]{20,}",
        r"xox[baprs]-[0-9a-zA-Z-]{10,}",
    ],
    "render_tokens": "<REDACTED>",
}

# ---------------------------------------------------------------------------
# Validation
# ---------------------------------------------------------------------------
try:
    from . import validate_settings  # noqa: F401
except ImportError:
    pass

# Lower-case aliases for platform modules that expect `settings.models`, etc.
models = MODELS
patterns = PATTERNS
rag = RAG
evals = EVALS
audit = AUDIT
agents = AGENTS
stores = STORES
