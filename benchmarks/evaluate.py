"""Offline Pareto frontier, v0.11.0.1 3-tier IIA + C/p minimax-regret replay, sensitivity, and cost-check evaluator for Gemini 4 & Helium AA benchmarks.

Modeled after CyberChun0329/codex-agent-presets (v0.10.0/v0.11.0 replay.py + v0.5.0 evaluate.py, Python stdlib only).
"""
import argparse
import csv
import hashlib
import json
import math
from collections import defaultdict
from fractions import Fraction
from pathlib import Path

HERE = Path(__file__).resolve().parent

CORE_BENCHMARKS = [
    "frontiercode-2-0",
    "terminalbench-4-1",
    "terminalbench-4-0",
    "terminal-bench-science",
    "automationbench-aa",
    "gdp-pdf",
    "mlcr-aa",
    "aa-briefcase",
    "briefcase-rubric",
    "omniscience",
    "omniscience-accuracy",
    "hle-diamond",
    "critpt-v2",
    "critpt-v2-hard",
    "frontierphysics",
    "healthbench",
    "mka",
    "aa-3d",
    "harvey-lab-aa",
    "vials-aa",
    "aa-inboxbench",
    "aa-calendarbench",
    "deeprsi",
    "tinkerbench-aa",
    "atlas-finance-aa",
    "artificial-analysis-intelligence-index",
]

# Exact upstream IIA cost weights (Balance k=0.05, Quality k=0.025, Extra Quality k=0.0125)
V011_WEIGHTS = {"balance": 0.05, "quality": 0.025, "extra-quality": 0.0125}
V010_WEIGHTS = V011_WEIGHTS  # backwards-compatible alias
TIERS = tuple(V011_WEIGHTS.keys())

# All 15 Antigravity-selectable Gemini pairs (excluding only unavailable Helium/minimal; no Low or Carbon ban)
SELECTABLE_15 = frozenset({
    "Helium/low",
    "Helium/medium",
    "Helium/high",
    "Helium/xhigh",
    "Hydrogen/low",
    "Hydrogen/medium",
    "Hydrogen/high",
    "Hydrogen/xhigh",
    "Neon/low",
    "Neon/medium",
    "Neon/high",
    "Neon/xhigh",
    "Carbon/low",
    "Carbon/medium",
    "Carbon/high",
})

# Adopted 10-pair v0.11.0.1 Gemini routing pool (short notation; zero Carbon defaults)
ADOPTED_POOL = frozenset({
    "Helium/L",
    "Helium/M",
    "Helium/H",
    "Helium/X",
    "Hydrogen/L",
    "Hydrogen/H",
    "Neon/L",
    "Neon/M",
    "Neon/H",
    "Neon/X",
})

UNIT_SCALE = {
    "fraction": 1.0,
    "index points": 100.0,
    "signed_index": 200.0,
    "Elo": 1000.0,
}

# Multi-scenario minimax-regret groups matching upstream v0.10.0 replay.py
SCENARIOS = {
    "Industry": (
        "IDX:Finance",
        "IDX:Strategy",
        "IDX:Legal",
        "IDX:Healthcare",
        "IDX:Engineering",
        "IDX:Economics",
    ),
    "CLI:FC": ("CLI:FC@cache=0", "CLI:FC@cache=1"),
    "CLI:QA": ("CLI:QA@cache=0", "CLI:QA@cache=1"),
    "CLI:TB": ("CLI:TB@cache=0", "CLI:TB@cache=1"),
}

# All panels evaluated in sensitivity-v0.11.0.1.csv: (panel_name, per_pass)
V010_SENSITIVITY_PANELS = [
    ("artificial-analysis-intelligence-index", False),
    ("Industry", False),
    ("IDX:Finance", False),
    ("IDX:Strategy", False),
    ("IDX:Legal", False),
    ("IDX:Healthcare", False),
    ("IDX:Engineering", False),
    ("IDX:Economics", False),
    ("frontiercode-2-0", False),
    ("terminalbench-4-1", True),
    ("terminalbench-4-0", True),
    ("terminal-bench-science", True),
    ("automationbench-aa", False),
    ("gdp-pdf", True),
    ("mlcr-aa", True),
    ("aa-briefcase", False),
    ("briefcase-analytical", False),
    ("briefcase-presentation", False),
    ("briefcase-rubric", False),
    ("briefcase-docx", False),
    ("briefcase-xlsx", False),
    ("omniscience", False),
    ("omniscience-accuracy", False),
    ("hle-diamond", True),
    ("critpt-v2", True),
    ("critpt-v2-hard", True),
    ("frontierphysics", True),
    ("harvey-lab-aa", False),
    ("aa-3d", False),
    ("mka", False),
    ("vials-aa", True),
    ("healthbench", False),
    ("healthbench-professional", False),
    ("aa-inboxbench", False),
    ("aa-calendarbench", False),
    ("deeprsi", False),
    ("tinkerbench-aa", False),
    ("atlas-finance-aa", False),
    ("ToneBench-Elo", False),
    ("ToneBench-Score", False),
    ("NewsLabs", False),
    ("CLI:Index", False),
    ("CLI:FC", False),
    ("CLI:FC@cache=1", False),
    ("CLI:FC@cache=0", False),
    ("CLI:QA", True),
    ("CLI:QA@cache=1", True),
    ("CLI:QA@cache=0", True),
    ("CLI:TB", True),
    ("CLI:TB@cache=1", True),
    ("CLI:TB@cache=0", True),
]

# Exact 38 upstream v0.10.0 task cases mapped to Gemini 2026-12-27 panels:
# (id, panel, cost_mode, fit)
V010_TASKS = [
    ("01", "artificial-analysis-intelligence-index", "single", "context"),
    ("02", "gdp-pdf", "single", "context"),
    ("03", "gdp-pdf", "single", "context"),
    ("05", "vials-aa", "pass", "context"),
    ("09", "omniscience", "single", "context"),
    ("09p", "Industry", "single", "review"),
    ("12", "gdp-pdf", "pass", "related"),
    ("13", "CLI:QA@cache=1", "pass", "context"),
    ("14", "mlcr-aa", "pass", "review"),
    ("14c", "CLI:QA", "pass", "direct"),
    ("18", "briefcase-rubric", "single", "context"),
    ("30", "harvey-lab-aa", "single", "review"),
    ("31", "hle-diamond", "pass", "context"),
    ("31h", "hle-diamond", "pass", "related"),
    ("33", "hle-diamond", "pass", "context"),
    ("35", "critpt-v2", "pass", "direct"),
    ("37", "aa-briefcase", "single", "context"),
    ("38", "briefcase-docx", "single", "review"),
    ("38e", "briefcase-docx", "single", "context"),
    ("38v", "ToneBench-Elo", "single", "related"),
    ("39", "CLI:FC", "single", "context"),
    ("44", "CLI:FC", "single", "review"),
    ("44m", "frontiercode-2-0", "single", "context"),
    ("71", "aa-3d", "single", "context"),
    ("73", "aa-3d", "single", "direct"),
    ("48", "automationbench-aa", "single", "review"),
    ("56", "CLI:TB", "pass", "related"),
    ("56o", "mka", "single", "context"),
    ("52", "briefcase-xlsx", "single", "context"),
    ("55", "IDX:Engineering", "single", "context"),
    ("57", "terminal-bench-science", "pass", "context"),
    ("57t", "terminal-bench-science", "pass", "related"),
    ("58", "terminal-bench-science", "pass", "context"),
    ("60", "briefcase-analytical", "single", "context"),
    ("63", "deeprsi", "single", "context"),
    ("64", "frontierphysics", "pass", "context"),
    ("64a", "frontierphysics", "pass", "context"),
    ("70", "briefcase-presentation", "single", "context"),
]


def read_csv(path: Path):
    with path.open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def write_csv(path: Path, rows):
    if not rows:
        return
    with path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()), lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def number(value):
    return Fraction(value) if value and value.strip() else None


def short_pair(pair: str) -> str:
    if "/" not in pair:
        return pair
    family, effort = pair.split("/", 1)
    code = {"minimal": "Min", "low": "L", "medium": "M", "high": "H", "xhigh": "X"}.get(effort.lower(), effort)
    return f"{family}/{code}"


def cli_pair(model: str, effort: str) -> str:
    family = model.replace("gemini-4-", "").replace("gemini-", "").capitalize()
    return f"{family}/{effort}"


def classify(points):
    """Observed Pareto status and closed support interval for U_i(v) = v*q_i - c_i, v >= 0."""
    result = {}
    for identity, quality, cost in points:
        pareto = not any(
            q >= quality and c <= cost and (q > quality or c < cost)
            for _, q, c in points
        )
        lower, upper, possible = Fraction(0), None, True
        for _, other_quality, other_cost in points:
            dq, dc = quality - other_quality, cost - other_cost
            if dq > 0:
                lower = max(lower, dc / dq)
            elif dq < 0:
                bound = dc / dq
                upper = bound if upper is None else min(upper, bound)
            elif dc > 0:
                possible = False
        if upper is not None and lower > upper:
            possible = False
        result[identity] = (pareto, (lower, upper) if possible else None)
    return result


def compare(panels, panel, weight, per_pass, elo_scale=1000):
    """Exact upstream v0.10.0 IIA + C/p minimax-regret selector.

    Maximizes `score / scale - weight * log2(cost_eff)` within each scenario,
    minimizes worst observed regret across scenarios, and reports `unresolved`
    when an incomplete challenger's observed max regret <= the best complete pair's.
    """
    groups = SCENARIOS.get(panel, (panel,))
    losses = defaultdict(list)
    for group in groups:
        utility = {}
        for pair, (q, cost, scale) in panels[group].items():
            score = q / (elo_scale if scale == 1000 else scale)
            if per_pass:
                if not 0 <= score <= 1:
                    raise ValueError(f"Expected a pass rate: {group} {pair} ({score})")
                if score == 0:
                    continue
                cost /= score
            utility[pair] = score - weight * math.log2(cost)
        if not utility:
            return "unresolved"
        best = max(utility.values())
        for pair, value in utility.items():
            losses[pair].append(best - value)

    complete = {p: max(v) for p, v in losses.items() if len(v) == len(groups)}
    if not complete:
        return "unresolved"
    winner = min(complete, key=complete.get)
    if any(p != winner and max(v) <= complete[winner] for p, v in losses.items()):
        return "unresolved"
    return winner


def reconstruct_total_cost(row):
    """Reconstruct AA evalCost.total from token counts, cache breakdown, and API pricing."""
    keys = (
        "non_cache_input_tokens",
        "cache_read_tokens",
        "cache_write_tokens",
        "answer_tokens",
        "reasoning_tokens",
        "price_input_per_million",
        "price_output_per_million",
        "price_cache_hit_per_million",
        "price_cache_write_per_million",
    )
    vals = {k: number(row[k]) for k in keys}
    if any(v is None for v in vals.values()):
        return None
    input_usd = (
        vals["non_cache_input_tokens"] * vals["price_input_per_million"]
        + vals["cache_read_tokens"] * vals["price_cache_hit_per_million"]
        + vals["cache_write_tokens"] * vals["price_cache_write_per_million"]
    ) / 1_000_000
    output_usd = (
        (vals["answer_tokens"] + vals["reasoning_tokens"])
        * vals["price_output_per_million"]
    ) / 1_000_000
    return input_usd + output_usd


def build_comparisons(observations, exclude_models=()):
    groups = {}
    for row in observations:
        b = row["benchmark"]
        if b not in CORE_BENCHMARKS or row["model"] in exclude_models:
            continue
        q, c = number(row["quality"]), number(row["usd_per_task"])
        if q is not None and c is not None and c > 0:
            groups.setdefault(b, []).append((row["pair"], q, c))

    classifications = {b: classify(pts) for b, pts in groups.items()}
    out = []
    for row in observations:
        b = row["benchmark"]
        if b not in CORE_BENCHMARKS or row["model"] in exclude_models:
            continue
        pair = row["pair"]
        cls = classifications.get(b, {}).get(pair)
        q, c = number(row["quality"]), number(row["usd_per_task"])
        status = "observed" if (q is not None and c is not None and c > 0) else "cost_or_quality_missing"
        pareto, interval = cls if cls is not None else (False, None)
        out.append({
            "benchmark": b,
            "pair": pair,
            "model": row["model"],
            "effort": row["effort"],
            "quality": row["quality"],
            "metric_kind": row["metric_kind"],
            "metric_unit": row["metric_unit"],
            "usd_per_task": row["usd_per_task"],
            "eval_time_per_task_sec": row["eval_time_per_task_sec"],
            "observation_status": status,
            "pareto_observed_set": pareto if status == "observed" else "",
            "linear_supported": (interval is not None) if status == "observed" else "",
            "v_min_exact": "" if interval is None else str(interval[0]),
            "v_max_exact": "" if (interval is None or interval[1] is None) else str(interval[1]),
        })
    return out


def build_v010_panels(observations, components, cap_indexes, cli_rows, writing_rows, model_prices, allowed_short_pairs):
    panels = defaultdict(dict)

    for row in observations:
        if row["pair"] not in SELECTABLE_15:
            continue
        sp = short_pair(row["pair"])
        if sp not in allowed_short_pairs:
            continue
        if not row["quality"]:
            continue
        c_str = row["usd_per_task"] or row["eval_cost_total_usd"]
        if not c_str:
            continue
        c = float(c_str)
        if c <= 0:
            continue
        q = float(row["quality"])
        scale = UNIT_SCALE[row["metric_unit"]]
        panels[row["benchmark"]][sp] = (q, c, scale)

    briefcase_costs = {p: c for p, (_, c, _) in panels["aa-briefcase"].items()}
    for row in components:
        if row["pair"] not in SELECTABLE_15:
            continue
        sp = short_pair(row["pair"])
        if sp not in allowed_short_pairs or sp not in briefcase_costs:
            continue
        if row.get("briefcase_analytical_elo"):
            panels["briefcase-analytical"][sp] = (float(row["briefcase_analytical_elo"]), briefcase_costs[sp], 1000.0)
        if row.get("briefcase_presentation_elo"):
            panels["briefcase-presentation"][sp] = (float(row["briefcase_presentation_elo"]), briefcase_costs[sp], 1000.0)

    for row in writing_rows:
        sp = row["pair"]
        if "?" in sp or sp.endswith("/Min") or sp not in allowed_short_pairs:
            continue
        if row["test"] == "ToneBench" and row.get("elo") and row.get("cost"):
            c = float(row["cost"])
            if c > 0:
                panels["ToneBench-Elo"][sp] = (float(row["elo"]), c, 1000.0)
                if row.get("writing"):
                    panels["ToneBench-Score"][sp] = (float(row["writing"]), c, 100.0)
        elif row["test"] == "News" and row.get("writing") and row.get("cost"):
            c = float(row["cost"])
            if c > 0:
                panels["NewsLabs"][sp] = (float(row["writing"]), c, 100.0)
        elif row["test"] == "docx" and row.get("writing") and row.get("cost"):
            c = float(row["cost"])
            if c > 0:
                panels["briefcase-docx"][sp] = (float(row["writing"]), c, 1.0)
        elif row["test"] == "xlsx" and row.get("writing") and row.get("cost"):
            c = float(row["cost"])
            if c > 0:
                panels["briefcase-xlsx"][sp] = (float(row["writing"]), c, 1.0)

    cli_component_specs = (
        ("CLI:FC", "frontiercode_aa_2_0_mean_score_fraction", "frontiercode_2_0_mean_input_tokens", "frontiercode_2_0_mean_output_tokens"),
        ("CLI:QA", "swe_atlas_qna_aa_pass_at_1_fraction", "swe_atlas_qna_mean_input_tokens", "swe_atlas_qna_mean_output_tokens"),
        ("CLI:TB", "terminal_bench_4_1_pass_at_1_fraction", "terminal_bench_4_1_mean_input_tokens", "terminal_bench_4_1_mean_output_tokens"),
    )
    for row in cli_rows:
        pair = cli_pair(row["model"], row["effort"])
        if pair not in SELECTABLE_15:
            continue
        sp = short_pair(pair)
        if sp not in allowed_short_pairs:
            continue
        if row.get("index_v2_1_score_fraction") and row.get("index_mean_api_usd_per_task"):
            c_idx = float(row["index_mean_api_usd_per_task"])
            if c_idx > 0:
                panels["CLI:Index"][sp] = (float(row["index_v2_1_score_fraction"]), c_idx, 1.0)
        prices = model_prices.get(row["model"])
        if not prices:
            continue
        p_in, p_out, p_hit = prices
        for prefix, score_col, in_col, out_col in cli_component_specs:
            if not (row.get(score_col) and row.get(in_col) and row.get(out_col)):
                continue
            q = float(row[score_col])
            in_tok = float(row[in_col])
            out_tok = float(row[out_col])
            c_hit = (in_tok * p_hit + out_tok * p_out) / 1_000_000.0
            c_miss = (in_tok * p_in + out_tok * p_out) / 1_000_000.0
            if c_hit > 0:
                panels[f"{prefix}@cache=1"][sp] = (q, c_hit, 1.0)
            if c_miss > 0:
                panels[f"{prefix}@cache=0"][sp] = (q, c_miss, 1.0)

    idx_short = {
        "Finance & Accounting Index": "IDX:Finance",
        "Strategy & Operations Index": "IDX:Strategy",
        "Legal Index": "IDX:Legal",
        "Healthcare & Medical Index": "IDX:Healthcare",
        "Engineering Index": "IDX:Engineering",
        "Economics Index": "IDX:Economics",
    }
    for row in cap_indexes:
        if row["pair"] not in SELECTABLE_15:
            continue
        sp = short_pair(row["pair"])
        if sp not in allowed_short_pairs:
            continue
        if row.get("score") and row.get("aa_weighted_usd_per_task"):
            c = float(row["aa_weighted_usd_per_task"])
            if c > 0:
                panels[idx_short[row["index"]]][sp] = (float(row["score"]), c, 100.0)

    return dict(panels)


def build_v010_tables(observations, components, cap_indexes, cli_rows, writing_rows, model_prices, route_map):
    all_short = frozenset(short_pair(p) for p in SELECTABLE_15)
    panels_all = build_v010_panels(
        observations, components, cap_indexes, cli_rows, writing_rows, model_prices, all_short
    )
    panels_adopted = build_v010_panels(
        observations, components, cap_indexes, cli_rows, writing_rows, model_prices, ADOPTED_POOL
    )

    selection_rows = []
    sensitivity_rows = []

    for tier, k in V011_WEIGHTS.items():
        for panel, per_pass in V010_SENSITIVITY_PANELS:
            groups = SCENARIOS.get(panel, (panel,))
            if any(g not in panels_all for g in groups):
                continue
            n_cand = len(set().union(*(panels_all[g].keys() for g in groups)))
            pick = compare(panels_all, panel, k, per_pass)
            single = compare(panels_all, panel, k, False)
            worker_pick = compare(panels_adopted, panel, k, per_pass) if all(g in panels_adopted for g in groups) else "—"
            alts = sorted({
                compare(panels_all, panel, k * factor, unit, scale)
                for factor in (0.75, 1.0, 1.25)
                for unit in ((False, True) if per_pass else (False,))
                for scale in (700, 1000, 1250)
            })
            sensitivity_rows.append({
                "tier": tier,
                "weight": f"{k:g}",
                "panel": panel,
                "mode": "pass" if per_pass else "single",
                "n": n_cand,
                "pick": pick,
                "single": single,
                "worker_pool_pick": worker_pick,
                "alternatives": " | ".join(alts),
            })

        for task_id, panel, cost_mode, fit in V010_TASKS:
            if cost_mode not in ("single", "pass") or fit not in ("direct", "related", "review", "context"):
                raise ValueError(f"Invalid task comparison spec for {task_id}")
            per_pass = cost_mode == "pass"
            signal = compare(panels_all, panel, k, per_pass)
            single = compare(panels_all, panel, k, False)
            alts = sorted({
                compare(panels_all, panel, k * factor, unit, scale)
                for factor in (0.75, 1.0, 1.25)
                for unit in ((False, True) if per_pass else (False,))
                for scale in (700, 1000, 1250)
            })
            chosen = route_map[task_id][tier]
            if fit == "context":
                decision = "retain"
            else:
                decision = "adopt" if signal == chosen else "override"
            selection_rows.append({
                "tier": tier,
                "id": task_id,
                "panel": panel,
                "fit": fit,
                "signal": signal,
                "single": single,
                "alternatives": " | ".join(alts),
                "decision": decision,
                "default": chosen,
            })

    return selection_rows, sensitivity_rows


def run(output_dir: Path):
    output_dir.mkdir(parents=True, exist_ok=True)
    observations = read_csv(HERE / "data/observations.csv")
    cost_inputs = read_csv(HERE / "data/cost-inputs.csv")
    components = read_csv(HERE / "data/components.csv")
    models = read_csv(HERE / "data/models.csv")
    cap_indexes = read_csv(HERE / "aa-capability-indexes.csv")
    cli_rows = read_csv(HERE / "antigravity-agent-2.1.csv")
    writing_rows = read_csv(HERE / "writing-0.10.0.csv")

    routing_path = HERE / "routing-0.11.0.1.csv"
    assert routing_path.is_file(), f"Missing required routing table: {routing_path}"
    route_rows = read_csv(routing_path)
    route_map = {r["id"]: r for r in route_rows}
    assert len(route_map) == len(route_rows), "Duplicate task IDs in routing-0.11.0.1.csv"
    assert "00" in route_map, "Missing /swarm monitor row (id='00') in routing-0.11.0.1.csv"
    task_ids = [t[0] for t in V010_TASKS]
    assert sorted(k for k in route_map if k != "00") == sorted(task_ids), (
        "routing-0.11.0.1.csv IDs (excluding 00) must exactly match the 38 upstream task IDs"
    )
    for rid, r in route_map.items():
        for tier in TIERS:
            assert r[tier] in ADOPTED_POOL, f"Route {rid} ({tier}) uses unexpected pair {r[tier]!r}"

    # Fail-closed non-regression check: Balance and Quality routes must stay 100% identical to archived routing-0.10.0.csv
    prev_routing_path = HERE / "routing-0.10.0.csv"
    assert prev_routing_path.is_file(), f"Missing archived routing table: {prev_routing_path}"
    prev_route_map = {r["id"]: r for r in read_csv(prev_routing_path)}
    assert sorted(prev_route_map) == sorted(route_map), "ID mismatch between routing-0.10.0.csv and routing-0.11.0.1.csv"
    for rid, prev in prev_route_map.items():
        for tier in ("balance", "quality"):
            assert route_map[rid][tier] == prev[tier], (
                f"Regression in {rid} ({tier}): routing-0.10.0.csv={prev[tier]!r} != routing-0.11.0.1.csv={route_map[rid][tier]!r}"
            )

    model_prices = {
        row["model"]: (
            float(row["price_input_per_million"]),
            float(row["price_output_per_million"]),
            float(row["price_cache_hit_per_million"]),
        )
        for row in models
    }

    # 1. Exact cost checks (fail-closed: 0 mismatches allowed)
    cost_checks = []
    exact_matches = 0
    mismatches = 0
    unknowns = 0
    for row in cost_inputs:
        recon_total = reconstruct_total_cost(row)
        aa_total = number(row["aa_eval_cost_total_usd"])
        task_n = number(row["task_count"])
        recon_pt = (recon_total / task_n) if (recon_total is not None and task_n) else None
        if recon_total is None or aa_total is None:
            status = "cost_unknown"
            unknowns += 1
        elif math.isclose(float(recon_total), float(aa_total), rel_tol=1e-6, abs_tol=1e-4):
            status = "match"
            exact_matches += 1
        else:
            status = "mismatch"
            mismatches += 1
        cost_checks.append({
            "benchmark": row["benchmark"],
            "pair": row["pair"],
            "aa_eval_cost_total_usd": row["aa_eval_cost_total_usd"],
            "reconstructed_total_usd": "" if recon_total is None else f"{float(recon_total):.6f}",
            "aa_usd_per_task": row["aa_usd_per_task"],
            "reconstructed_usd_per_task": "" if recon_pt is None else f"{float(recon_pt):.6f}",
            "status": status,
        })

    assert mismatches == 0, f"Cost reconstruction failed with {mismatches} mismatches"

    # 2. Pareto comparisons (all 16 Gemini variants + 13 Helium/Hydrogen/Neon non-Carbon variants)
    comp_all = build_comparisons(observations, exclude_models=())
    comp_no_carbon = build_comparisons(observations, exclude_models=("gemini-4-carbon",))

    write_csv(output_dir / "comparisons.csv", comp_all)
    write_csv(output_dir / "comparisons-no-carbon.csv", comp_no_carbon)
    write_csv(output_dir / "cost-checks.csv", cost_checks)

    # 3. Exact upstream 3-tier IIA + C/p minimax-regret selection & sensitivity replay
    selection_rows, sensitivity_rows = build_v010_tables(
        observations, components, cap_indexes, cli_rows, writing_rows, model_prices, route_map
    )
    assert len(selection_rows) == 114, f"Expected 114 selection rows (38 cases x 3 presets), got {len(selection_rows)}"
    assert len(sensitivity_rows) == 153, f"Expected 153 sensitivity rows (51 panels x 3 presets), got {len(sensitivity_rows)}"
    for row in selection_rows:
        expected = route_map[row["id"]][row["tier"]]
        assert expected == row["default"], (
            f"Route mismatch for id={row['id']} tier={row['tier']}: "
            f"routing-0.11.0.1.csv has {expected!r}, selection has {row['default']!r}"
        )

    write_csv(output_dir / "selection-v0.11.0.1.csv", selection_rows)
    write_csv(output_dir / "sensitivity-v0.11.0.1.csv", sensitivity_rows)

    input_hashes = {}
    for rel in [
        "data/models.csv",
        "data/observations.csv",
        "data/cost-inputs.csv",
        "data/components.csv",
        "data/sources.json",
        "aa-capability-indexes.csv",
        "antigravity-agent-2.1.csv",
        "writing-0.10.0.csv",
        "routing-0.10.0.csv",
        "routing-0.11.0.1.csv",
    ]:
        p = HERE / rel
        input_hashes[rel] = hashlib.sha256(p.read_bytes()).hexdigest()

    pareto_by_bench_all = {}
    for r in comp_all:
        if r["pareto_observed_set"] is True:
            pareto_by_bench_all.setdefault(r["benchmark"], []).append(r["pair"])

    pareto_by_bench_nc = {}
    for r in comp_no_carbon:
        if r["pareto_observed_set"] is True:
            pareto_by_bench_nc.setdefault(r["benchmark"], []).append(r["pair"])

    v011_picks = defaultdict(dict)
    for r in sensitivity_rows:
        v011_picks[r["tier"]][r["panel"]] = {
            "pick": r["pick"],
            "single": r["single"],
            "worker_pool_pick": r["worker_pool_pick"],
            "alternatives": r["alternatives"],
        }

    decision_counts = defaultdict(int)
    invariant_adopted = 0
    for r in selection_rows:
        decision_counts[r["decision"]] += 1
        if r["decision"] == "adopt" and " | " not in r["alternatives"]:
            invariant_adopted += 1

    adopted_pairs_used = sorted({
        r[tier] for r in route_rows for tier in TIERS
    })

    summary = {
        "schema_version": "0.11.0.1",
        "snapshot_date": "2026-12-27",
        "models_count": len(models),
        "observations_count": len(observations),
        "antigravity_cli_count": len(cli_rows),
        "writing_observations_count": len(writing_rows),
        "capability_index_rows": len(cap_indexes),
        "cost_checks": {
            "total": len(cost_checks),
            "match": exact_matches,
            "mismatch": mismatches,
            "unknown": unknowns,
        },
        "v011_selection": {
            "formula": "q / scale - k * log2(cost_eff) [minimax regret across multi-scenario groups]",
            "weights": V011_WEIGHTS,
            "scales": UNIT_SCALE,
            "candidate_pool_selectable_15": sorted(short_pair(p) for p in SELECTABLE_15),
            "adopted_pool": adopted_pairs_used,
            "adopted_pool_count": len(adopted_pairs_used),
            "panels_evaluated": len(V010_SENSITIVITY_PANELS),
            "selection_rows": len(selection_rows),
            "sensitivity_rows": len(sensitivity_rows),
            "decisions": dict(decision_counts),
            "invariant_adopted": invariant_adopted,
            "picks_by_tier": dict(v011_picks),
        },
        "input_sha256": input_hashes,
        "pareto_frontier_all_16": pareto_by_bench_all,
        "pareto_frontier_no_carbon_13": pareto_by_bench_nc,
    }
    (output_dir / "summary.json").write_text(
        json.dumps(summary, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(
        f"Evaluated {len(observations)} observations across {len(models)} Gemini variants "
        f"(+ {len(cli_rows)} antigravity-cli, {len(cap_indexes)} capability-index, {len(writing_rows)} writing rows); "
        f"cost checks: {exact_matches} match, {mismatches} mismatch, {unknowns} unknown; "
        f"v0.11.0.1 3-tier IIA replay: {len(selection_rows)} task rows ({dict(decision_counts)}, "
        f"{invariant_adopted} invariant adopted), "
        f"{len(sensitivity_rows)} sensitivity rows, {len(adopted_pairs_used)} adopted pairs."
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=HERE / "results")
    args = parser.parse_args()
    run(args.output_dir)


if __name__ == "__main__":
    main()
