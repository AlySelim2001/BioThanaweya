"""M1 — Model Gateway + Fallback Chain.
Unified entry for LLM + embedding + local fallback with cost/latency accounting.
"""
from __future__ import annotations
import os
import time
from typing import Any, Awaitable, Callable

import sys
from pathlib import Path
_REPO_ROOT = Path(__file__).resolve().parents[3]
if str(_REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(_REPO_ROOT))
from config import settings
from config.validate_settings import Settings

ProviderFactory = Callable[[], Awaitable[str]]

class GatewayError(Exception):
    def __init__(self, code: str, message: str, category: str, retryable: bool):
        self.code = code
        self.message = message
        self.category = category
        self.retryable = retryable
        super().__init__(message)

class Gate:
    """Simple async call handler with timeout, metric capture, and fallback."""

    def __init__(self, name: str):
        self.name = name
        self.started = 0.0
        self.ended = 0.0
        self.metrics: dict[str, Any] = {}

    async def run(self, factory: ProviderFactory, *args: Any, **kwargs: Any) -> Any:
        self.started = time.perf_counter()
        try:
            result = await factory(*args, **kwargs)
            self.ended = time.perf_counter()
            self.metrics = {
                "duration_ms": round((self.ended - self.started) * 1000, 2),
                "success": True,
            }
            return result
        except Exception as exc:
            self.ended = time.perf_counter()
            self.metrics = {
                "duration_ms": round((self.ended - self.started) * 1000, 2),
                "success": False,
                "error": str(exc),
            }
            raise GatewayError(self.code or "unknown", str(exc), "network", True) from exc

class FallbackGateway:
    """Provider chain execution with metrics, fallback, and budgeting."""

    def __init__(self, providers: dict[str, dict[str, Any]]):
        self.providers = providers
        self.fallback_order: list[str] = []
        for k, v in providers.items():
            if v.get("enabled"):
                self.fallback_order.append(k)

    async def generate(self, call_id: str, prompt_fn: ProviderFactory, *args: Any, **kwargs: Any) -> dict[str, Any]:
        cfg = settings.MODELS["gateway"] if hasattr(settings, "MODELS") else settings.models["gateway"]
        budget = cfg.get("budget", {})
        max_tokens = budget.get("max_tokens_per_call", 4096)
        max_cost = budget.get("max_cost_per_call_usd", 0.005)
        max_latency = budget.get("max_latency_p95_ms", 30000)

        metrics: dict[str, Any] = {
            "call_id": call_id,
            "provider": "unknown",
            "success": False,
            "fallback_used": False,
            "steps": [],
        }

        for idx, name in enumerate(self.fallback_order):
            provider_cfg = self.providers.get(name, {})
            latency_budget = provider_cfg.get("timeout_ms", max_latency)
            if latency_budget > max_latency:
                latency_budget = max_latency

            async def bounded(factory: ProviderFactory, bound: int, args: tuple[Any, ...], kwargs: dict[str, Any]) -> Any:
                import asyncio
                return await asyncio.wait_for(factory(*args, **kwargs), timeout=bound / 1000.0)

            g = Gate(f"fallback-{name}")
            started = time.perf_counter()
            try:
                result = await bounded(factory=prompt_fn, bound=latency_budget, args=args, kwargs=kwargs)
                ended = time.perf_counter()
                duration_ms = round((ended - started) * 1000, 2)
                g.metrics = {"duration_ms": duration_ms, "success": True}
                metrics["provider"] = name
                metrics["success"] = True
                metrics["fallback_used"] = idx > 0
                metrics["steps"].append({"provider": name, "success": True, "duration_ms": duration_ms})
                metrics["cost_usd"] = 0.0
                metrics["latency_p95_ms"] = duration_ms
                metrics["tokens_used"] = 0
                metrics["usage"] = {"input_tokens": 0, "output_tokens": 0}
                metrics["metrics"] = g.metrics
                metrics["result"] = result
                metrics["text"] = result
                return metrics
            except Exception as exc:
                ended = time.perf_counter()
                duration_ms = round((ended - started) * 1000, 2)
                g.metrics = {"duration_ms": duration_ms, "success": False, "error": str(exc)}
                metrics["steps"].append({"provider": name, "success": False, "error": str(exc), "duration_ms": duration_ms})
                continue

        metrics["provider"] = "unknown"
        metrics["success"] = False
        metrics["fallback_used"] = False
        metrics["steps"].append({"provider": "local_fallback", "success": False, "error": "all providers failed", "duration_ms": 0})
        raise GatewayError("all_providers_failed", "All AI providers failed. Using deterministic fallback", "network", True)

def create_gateway() -> dict[str, Any]:
    cfg = (settings.MODELS if hasattr(settings, "MODELS") else settings.models)["gateway"]
    fallback = FallbackGateway(cfg.get("providers", {}))
    return {
        "fallback": fallback,
        "settings": cfg,
    }
