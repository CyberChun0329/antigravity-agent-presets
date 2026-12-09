#!/usr/bin/env python3
"""Zero-dependency MCP stdio server for the Antigravity Gemini 4 Presets UI."""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import json
import os
import re
import sys
import tempfile
from pathlib import Path
from typing import Any

APP_URI = "ui://antigravity-agent-presets/app.html"
APP_MIME = "text/html;profile=mcp-app"
ROLE_ORDER = [
    "scout",
    "bounded-analyst",
    "bounded-worker",
    "operator",
    "analyst",
    "implementer",
    "reviewer",
    "critical",
]
BENCHMARK_PANELS = [
    ("frontiercode-2-0", "FrontierCode 2.0"),
    ("terminalbench-4-1", "Terminal-Bench 4.1"),
    ("artificial-analysis-intelligence-index", "AA Intelligence Index v5"),
    ("automation-strict", "AutomationBench Strict"),
    ("terminal-bench-science", "Terminal-Bench Science"),
    ("gdp-pdf", "GDP.pdf Doc QA"),
    ("mlcr-aa", "AA-MLCR"),
    ("hle-diamond", "HLE Diamond"),
    ("omniscience", "AA-Omniscience"),
    ("aa-briefcase", "AA-Briefcase"),
]
KEY_PAIRS = [
    "Hydrogen/medium",
    "Hydrogen/high",
    "Hydrogen/xhigh",
    "Neon/medium",
    "Neon/high",
    "Neon/xhigh",
    "Carbon/medium",
    "Carbon/high",
]


def read_json(path: Path, default: dict[str, Any]) -> dict[str, Any]:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return dict(default)


def _normalize_text(data: bytes) -> str:
    return data.decode("utf-8", errors="replace").replace("\r\n", "\n").rstrip("\n")


def detect_active_profile(root: Path) -> tuple[str, int]:
    rules_path = root / "rules" / "AGENTS.md"
    if not rules_path.is_file():
        return "custom", 0
    rules_bytes = rules_path.read_bytes()
    rules_norm = _normalize_text(rules_bytes)
    for name in ("quality", "balance"):
        profile_path = root / "profiles" / f"{name}.md"
        if profile_path.is_file() and _normalize_text(profile_path.read_bytes()) == rules_norm:
            return name, len(rules_bytes)
    return "custom", len(rules_bytes)


def parse_agent_file(path: Path) -> dict[str, Any]:
    text = path.read_text(encoding="utf-8")
    name = path.stem
    description = ""
    tools: list[str] = []
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n", text, flags=re.S)
    if m:
        for line in m.group(1).splitlines():
            if ":" not in line:
                continue
            k, v = line.split(":", 1)
            k = k.strip()
            v = v.strip()
            if k == "name" and v:
                name = v.strip("\"'")
            elif k == "description":
                description = v.strip("\"'")
            elif k == "tools":
                inner = v.strip()
                if inner.startswith("[") and inner.endswith("]"):
                    tools = [
                        item.strip().strip("\"'")
                        for item in inner[1:-1].split(",")
                        if item.strip()
                    ]
    write_tools = {"edit_file", "write_file", "run_command"}
    read_only = not any(t in write_tools for t in tools)
    return {
        "name": name,
        "description": description,
        "readOnly": read_only,
        "tools": tools,
    }


def load_roles(root: Path) -> list[dict[str, Any]]:
    agents_dir = root / "agents"
    if not agents_dir.is_dir():
        return []
    by_name: dict[str, dict[str, Any]] = {}
    for md in sorted(agents_dir.glob("*.md")):
        info = parse_agent_file(md)
        by_name[info["name"]] = info
    ordered = [by_name[r] for r in ROLE_ORDER if r in by_name]
    for k in sorted(by_name):
        if k not in ROLE_ORDER:
            ordered.append(by_name[k])
    return ordered


def load_routing(root: Path, upstream_version: str) -> list[dict[str, Any]]:
    candidates = [
        root / "benchmarks" / f"routing-{upstream_version}.csv",
        *sorted((root / "benchmarks").glob("routing-*.csv"), reverse=True),
    ]
    csv_path = next((p for p in candidates if p.is_file()), None)
    if not csv_path:
        return []
    rows: list[dict[str, Any]] = []
    with csv_path.open("r", encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            rows.append(
                {
                    "id": row.get("id", ""),
                    "category": row.get("category", ""),
                    "scenario": row.get("scenario", ""),
                    "role": row.get("role", ""),
                    "balance": row.get("balance", ""),
                    "quality": row.get("quality", ""),
                    "invoke_subagent_collapse": row.get("invoke_subagent_collapse", ""),
                    "benchmark": row.get("benchmark", ""),
                    "qualification": row.get("qualification", ""),
                }
            )
    return rows


def load_antigravity_cli_panel(root: Path) -> dict[str, Any] | None:
    cli_path = root / "benchmarks" / "antigravity-agent-2.1.csv"
    if not cli_path.is_file():
        return None
    raw_points: list[dict[str, Any]] = []
    with cli_path.open("r", encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            model = row.get("model", "")
            effort = row.get("effort", "")
            family = model.replace("gemini-4-", "").capitalize()
            try:
                quality = float(row["index_v2_1_score_fraction"])
                cost = float(row["index_mean_api_usd_per_task"])
            except (KeyError, TypeError, ValueError):
                continue
            raw_points.append(
                {
                    "pair": f"{family}/{effort}",
                    "model": model,
                    "effort": effort,
                    "quality": quality,
                    "usd_per_task": cost,
                    "pareto": True,
                }
            )
    if not raw_points:
        return None
    # Exact non-dominated Pareto check (higher quality, lower or equal cost)
    for pt in raw_points:
        dominated = any(
            (o["quality"] >= pt["quality"] and o["usd_per_task"] <= pt["usd_per_task"])
            and (o["quality"] > pt["quality"] or o["usd_per_task"] < pt["usd_per_task"])
            for o in raw_points
        )
        pt["pareto"] = not dominated
    raw_points.sort(key=lambda p: p["quality"], reverse=True)
    return {
        "slug": "antigravity-agent-2-1",
        "label": "Antigravity CLI v2.1",
        "unit": "fraction",
        "points": raw_points,
    }


def load_benchmarks(root: Path) -> list[dict[str, Any]]:
    panels: list[dict[str, Any]] = []
    cli_panel = load_antigravity_cli_panel(root)
    if cli_panel:
        panels.append(cli_panel)

    comp_path = root / "benchmarks" / "results" / "comparisons.csv"
    if not comp_path.is_file():
        return panels
    by_bench: dict[str, dict[str, Any]] = {}
    with comp_path.open("r", encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            slug = row.get("benchmark", "")
            pair = row.get("pair", "")
            if pair not in KEY_PAIRS:
                continue
            try:
                quality = float(row["quality"])
            except (KeyError, TypeError, ValueError):
                continue
            raw_cost = row.get("usd_per_task", "")
            try:
                cost = float(raw_cost) if raw_cost not in ("", None) else None
            except ValueError:
                cost = None
            entry = by_bench.setdefault(
                slug,
                {
                    "unit": row.get("metric_unit", ""),
                    "points_map": {},
                },
            )
            entry["points_map"][pair] = {
                "pair": pair,
                "model": row.get("model", ""),
                "effort": row.get("effort", ""),
                "quality": quality,
                "usd_per_task": cost,
                "pareto": str(row.get("pareto_observed_set", "")).lower() == "true",
            }
    for slug, label in BENCHMARK_PANELS:
        info = by_bench.get(slug)
        if not info:
            continue
        points = [info["points_map"][p] for p in KEY_PAIRS if p in info["points_map"]]
        panels.append(
            {
                "slug": slug,
                "label": label,
                "unit": info["unit"],
                "points": points,
            }
        )
    return panels


def build_state(root: Path, message: str | None = None) -> dict[str, Any]:
    plugin_meta = read_json(root / "plugin.json", {"version": "0.7.3"})
    upstream_meta = read_json(root / "UPSTREAM.json", {"upstream_version": "0.7.3"})
    version = str(plugin_meta.get("version") or "0.7.3")
    upstream_version = str(upstream_meta.get("upstream_version") or "0.7.3")
    active_profile, rules_bytes = detect_active_profile(root)
    rules_path = str((root / "rules" / "AGENTS.md").resolve())
    state: dict[str, Any] = {
        "version": version,
        "upstreamVersion": upstream_version,
        "activeProfile": active_profile,
        "rulesBytes": rules_bytes,
        "rulesPath": rules_path,
        "updatedAt": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
        "roles": load_roles(root),
        "routing": load_routing(root, upstream_version),
        "benchmarks": load_benchmarks(root),
    }
    if message:
        state["message"] = message
    return state


def apply_profile(root: Path, profile: Any) -> dict[str, Any]:
    if not isinstance(profile, str) or profile not in ("balance", "quality"):
        raise ValueError("Invalid profile: expected 'balance' or 'quality'.")
    src = root / "profiles" / f"{profile}.md"
    if not src.is_file():
        raise FileNotFoundError(f"Profile template not found: {src.name}")
    rules_dir = root / "rules"
    rules_dir.mkdir(parents=True, exist_ok=True)
    dst = rules_dir / "AGENTS.md"
    data = src.read_bytes()
    fd, tmp_name = tempfile.mkstemp(prefix=".AGENTS.", suffix=".tmp", dir=str(rules_dir))
    try:
        with os.fdopen(fd, "wb") as tmp_file:
            tmp_file.write(data)
            tmp_file.flush()
            os.fsync(tmp_file.fileno())
        os.replace(tmp_name, dst)
    except Exception:
        try:
            os.unlink(tmp_name)
        except OSError:
            pass
        raise
    label = "Quality" if profile == "quality" else "Balance"
    return build_state(
        root,
        message=f"Switched rules/AGENTS.md to {label} ({len(data):,} B) — takes effect next turn.",
    )


def get_tools_list() -> list[dict[str, Any]]:
    return [
        {
            "name": "open_presets",
            "title": "Gemini 4 Presets",
            "description": (
                "Open the interactive Gemini 4 Presets panel to switch between Quality "
                "and Balance profiles, inspect the live decision tree, 15-row routing "
                "matrix, 8 least-privilege roles, and AA Pareto benchmarks."
            ),
            "inputSchema": {
                "type": "object",
                "properties": {},
                "additionalProperties": False,
            },
            "annotations": {
                "readOnlyHint": True,
                "destructiveHint": False,
                "idempotentHint": True,
                "openWorldHint": False,
            },
            "_meta": {
                "ui": {"resourceUri": APP_URI},
                "com.google.antigravity/ui": {
                    "entrypoints": [
                        {"type": "aux_pane", "title": "Gemini 4 Presets"},
                        {"type": "global", "title": "Gemini 4 Presets"},
                    ]
                },
            },
        },
        {
            "name": "app_get_state",
            "title": "Read Gemini 4 Presets State",
            "description": "Return the current active profile, roles, routing rows, and AA benchmark panels.",
            "inputSchema": {
                "type": "object",
                "properties": {},
                "additionalProperties": False,
            },
            "annotations": {
                "readOnlyHint": True,
                "destructiveHint": False,
                "idempotentHint": True,
                "openWorldHint": False,
            },
            "_meta": {
                "ui": {"visibility": ["app"]},
            },
        },
        {
            "name": "app_set_profile",
            "title": "Switch Gemini 4 Profile",
            "description": "Atomically switch rules/AGENTS.md to 'quality' or 'balance'.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "profile": {
                        "type": "string",
                        "enum": ["balance", "quality"],
                        "description": "Target Gemini 4 preset profile.",
                    }
                },
                "required": ["profile"],
                "additionalProperties": False,
            },
            "annotations": {
                "readOnlyHint": False,
                "destructiveHint": False,
                "idempotentHint": True,
                "openWorldHint": False,
            },
            "_meta": {
                "ui": {"visibility": ["app"]},
            },
        },
    ]


def resolve_html_path(root: Path) -> Path:
    override = os.environ.get("ANTIGRAVITY_PRESETS_HTML")
    if override:
        p = Path(override).expanduser().resolve()
        if p.is_file():
            return p
    return root / "ui" / "app.html"


def handle_request(root: Path, req: dict[str, Any]) -> dict[str, Any] | None:
    req_id = req.get("id")
    method = req.get("method", "")
    params = req.get("params") or {}

    # Notifications have no "id" and must not produce a JSON-RPC response.
    if req_id is None:
        return None

    def ok(result: dict[str, Any]) -> dict[str, Any]:
        return {"jsonrpc": "2.0", "id": req_id, "result": result}

    def err(code: int, message: str) -> dict[str, Any]:
        return {"jsonrpc": "2.0", "id": req_id, "error": {"code": code, "message": message}}

    if method == "initialize":
        proto = params.get("protocolVersion") or "2025-06-18"
        plugin_meta = read_json(root / "plugin.json", {"version": "0.7.3"})
        return ok(
            {
                "protocolVersion": proto,
                "capabilities": {
                    "tools": {"listChanged": False},
                    "resources": {"subscribe": False, "listChanged": False},
                },
                "serverInfo": {
                    "name": "antigravity-agent-presets-ui",
                    "version": str(plugin_meta.get("version") or "0.7.3"),
                },
            }
        )

    if method == "ping":
        return ok({})

    if method == "resources/list":
        return ok(
            {
                "resources": [
                    {
                        "uri": APP_URI,
                        "name": "Gemini 4 Presets UI",
                        "description": "Interactive control panel for switching Gemini 4 routing profiles.",
                        "mimeType": APP_MIME,
                        "_meta": {"ui": {"prefersBorder": False}},
                    }
                ]
            }
        )

    if method == "resources/read":
        uri = params.get("uri")
        if uri != APP_URI:
            return err(-32602, f"Unknown resource URI: {uri}")
        html_path = resolve_html_path(root)
        if not html_path.is_file():
            return err(-32603, "Bundled UI missing at ui/app.html")
        return ok(
            {
                "contents": [
                    {
                        "uri": APP_URI,
                        "mimeType": APP_MIME,
                        "text": html_path.read_text(encoding="utf-8"),
                        "_meta": {"ui": {"prefersBorder": False}},
                    }
                ]
            }
        )

    if method == "tools/list":
        return ok({"tools": get_tools_list()})

    if method == "tools/call":
        name = params.get("name")
        arguments = params.get("arguments") or {}
        if not isinstance(arguments, dict):
            return err(-32602, "Tool arguments must be a JSON object.")

        if name == "open_presets":
            state = build_state(root)
            summary = (
                f"Gemini 4 Presets v{state['version']} — active profile: {state['activeProfile']} "
                f"({len(state['roles'])} roles, {len(state['routing'])} routes, "
                f"{len(state['benchmarks'])} AA benchmark panels). "
                "Use the interactive panel to switch between Quality and Balance."
            )
            return ok(
                {
                    "content": [{"type": "text", "text": summary}],
                    "structuredContent": state,
                }
            )

        if name == "app_get_state":
            state = build_state(root)
            return ok(
                {
                    "content": [{"type": "text", "text": f"Active profile: {state['activeProfile']}"}],
                    "structuredContent": state,
                }
            )

        if name == "app_set_profile":
            try:
                state = apply_profile(root, arguments.get("profile"))
            except (ValueError, FileNotFoundError) as exc:
                return ok(
                    {
                        "isError": True,
                        "content": [{"type": "text", "text": str(exc)}],
                    }
                )
            except Exception as exc:
                return ok(
                    {
                        "isError": True,
                        "content": [{"type": "text", "text": f"Failed to write profile: {exc}"}],
                    }
                )
            return ok(
                {
                    "content": [{"type": "text", "text": state.get("message", "Profile updated.")}],
                    "structuredContent": state,
                }
            )

        return err(-32602, f"Unknown tool: {name}")

    return err(-32601, f"Method not found: {method}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Antigravity Gemini 4 Presets MCP App server")
    parser.add_argument(
        "--plugin-root",
        default=str(Path(__file__).resolve().parent.parent),
        help="Path to the antigravity-agent-presets plugin directory",
    )
    args = parser.parse_args()
    root = Path(args.plugin_root).resolve()

    for raw_line in sys.stdin:
        line = raw_line.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
        except json.JSONDecodeError as exc:
            resp = {
                "jsonrpc": "2.0",
                "id": None,
                "error": {"code": -32700, "message": f"Parse error: {exc}"},
            }
            sys.stdout.write(json.dumps(resp, separators=(",", ":")) + "\n")
            sys.stdout.flush()
            continue

        if not isinstance(req, dict):
            continue

        try:
            resp = handle_request(root, req)
        except Exception as exc:
            print(f"[presets-mcp-server] unhandled error: {exc}", file=sys.stderr, flush=True)
            req_id = req.get("id")
            if req_id is None:
                continue
            resp = {
                "jsonrpc": "2.0",
                "id": req_id,
                "error": {"code": -32603, "message": f"Internal error: {exc}"},
            }

        if resp is not None:
            sys.stdout.write(json.dumps(resp, separators=(",", ":")) + "\n")
            sys.stdout.flush()

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
