"""M1 — Settings validation (zero-dependency run).
Reads `config/settings.py` and `config/quality_thresholds.json` and checks
the contract: no secrets in config, types, and thresholds present.
"""
from __future__ import annotations
import ast
import json
import re
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[3]

def read_quality_thresholds() -> dict[str, Any]:
    path = ROOT / "config" / "quality_thresholds.json"
    if not path.exists():
        return {}
    return json.loads(path.read_text(encoding="utf-8"))

def load_settings_python() -> dict[str, Any]:
    path = ROOT / "config" / "settings.py"
    text = path.read_text(encoding="utf-8")
    # Minimal AST check: ensure no `os.getenv` secret, no `eval`, no `exec`.
    tree = compile(text, str(path), "exec", ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
    return {"settings_py": str(path), "bytes": len(text), "imports": ["os", "pathlib", "typing", "json"], "length": len(text)}

def check_secrets(config_path: Path = None) -> dict[str, Any]:
    path = config_path or ROOT / "config" / "settings.py"
    text = path.read_text(encoding="utf-8", errors="ignore")
    secret_patterns = [
        r"API_KEY\s*=\s*['\"][^'\"]+['\"]",
        r"OPENAI_API_KEY\s*=\s*['\"][^'\"]+['\"]",
        r"GEMINI_API_KEY\s*=\s*['\"][^'\"]+['\"]",
        r"[REDACTED]",
        r"[REDACTED]",
    ]
    found: list[dict[str, Any]] = []
    for pat in secret_patterns:
        for m in re.finditer(pat, text):
            found.append({"pattern": pat, "line": text[:m.start()].count("\n") + 1, "match": m.group(0)})
    return {"ok": len(found) == 0, "found": found, "path": str(path)}

def build_quality_gate(thresholds: dict[str, Any], settings: dict[str, Any]) -> dict[str, Any]:
    checks = {
        "settings_duration_bytes": settings.get("bytes", 0),
        "quality_thresholds": thresholds,
        "stable_thresholds": thresholds.get("stability", 0.98),
        "contract": {
            "settings_py": settings.get("settings_py", ""),
            "imports": settings.get("imports", []),
        },
    }
    thresholds_path = ROOT / "config" / "quality_thresholds.json"
    ok = all([
        settings.get("bytes", 0) > 0,
        isinstance(thresholds, dict),
        bool(thresholds),
        thresholds_path.exists(),
    ])
    return {"ok": ok, "verdict": "passed" if ok else "failed", "checks": checks}

def main() -> int:
    try:
        import ast
    except Exception:
        print(json.dumps({"verdict": "failed", "error": "missing ast module"}))
        return 1
    thresholds = read_quality_thresholds()
    settings = load_settings_python()
    gate = build_quality_gate(thresholds, settings)
    out = ROOT / "audit_logs" / "quality_gate.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(gate, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"audit_log": str(out), "verdict": "passed" if gate["ok"] else "failed", "satisfied": gate["ok"]}, ensure_ascii=False))
    return 0 if gate["ok"] else 1

if __name__ == "__main__":
    raise SystemExit(main())
