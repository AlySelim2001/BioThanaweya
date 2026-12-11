"""M3/M4 — OpenTelemetry-style spans, metrics, logs (JSON/NDJSON stdout).
Deterministic, no OTel library dependency.
"""
from __future__ import annotations
import json
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

ROOT = Path(__file__).resolve().parents[3]

class Trace:
    def __init__(self, name: str, service: str = "biothanaweya"):
        self.trace_id = str(uuid.uuid4())
        self.name = name
        self.service = service
        self.description = ""
        self.status = "OK"
        self.id = str(uuid.uuid4())
        self.spans: List[Dict[str, Any]] = []
        self.timestamp = datetime.now(timezone.utc).isoformat()
        self.resources = {"service": service, "version": "1.0.0", "environment": "development"}

    def start_span(self, name: str, parent: Optional[str] = None, attributes: Optional[Dict[str, Any]] = None) -> str:
        span_id = str(uuid.uuid4())
        now = time.time_ns()
        self.spans.append({
            "name": name,
            "parent": parent,
            "id": span_id,
            "start_time_unix_nano": int(now),
            "end_time_unix_nano": None,
            "attributes": attributes or {},
            "timestamp": self.timestamp,
        })
        return span_id

    def end_span(self, span_id: str) -> Optional[Dict[str, Any]]:
        for s in self.spans:
            if s["id"] == span_id and s["end_time_unix_nano"] is None:
                s["end_time_unix_nano"] = int(time.time_ns())
                return s
        return None

    def to_json(self) -> str:
        return json.dumps({
            "traceId": self.trace_id,
            "name": self.name,
            "description": self.description,
            "status": self.status,
            "id": self.id,
            "spans": self.spans,
            "timestamp": self.timestamp,
            "resources": self.resources,
        }, ensure_ascii=False)

class Metric:
    def __init__(self, name: str):
        self.name = name
        self.values: List[float] = []
        self.labels: Dict[str, str] = {}

    def observe(self, value: float, labels: Optional[Dict[str, str]] = None) -> None:
        self.values.append(value)
        if labels:
            self.labels.update(labels)

    def snapshot(self) -> Dict[str, Any]:
        vals = self.values
        return {
            "name": self.name,
            "count": len(vals),
            "sum": round(sum(vals), 4),
            "min": round(min(vals), 4) if vals else 0,
            "max": round(max(vals), 4) if vals else 0,
            "p50": round(sorted(vals)[len(vals)//2], 4) if vals else 0,
            "p95": round(sorted(vals)[int(len(vals)*0.95)], 4) if vals else 0,
            "labels": self.labels,
        }

class MetricsRecorder:
    def __init__(self):
        self._metrics: Dict[str, Metric] = {}

    def get(self, name: str) -> Metric:
        if name not in self._metrics:
            self._metrics[name] = Metric(name)
        return self._metrics[name]

    def export(self) -> Dict[str, Any]:
        return {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "metrics": {k: v.snapshot() for k, v in self._metrics.items()},
            "version": "1.0.0",
        }

class Logger:
    def __init__(self, log_dir: str | Path = None, format_: str = "ndjson"):
        self.log_dir = Path(log_dir) if log_dir else (ROOT / "audit_logs")
        self.format_ = format_
        self.log_dir.mkdir(parents=True, exist_ok=True)

    def log(self, event: str, payload: Dict[str, Any], level: str = "info") -> Path:
        entry = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "level": level,
            "event": event,
            "payload": payload,
            "trace_id": payload.get("trace_id"),
            "metric": payload.get("metric"),
        }
        path = self.log_dir / "activity.ndjson"
        with path.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(entry, ensure_ascii=False) + "\n")
        return path
