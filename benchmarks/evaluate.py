"""Offline Pareto frontier, v0.8.0.1 squared-loss replay, sensitivity, and cost-check evaluator for Gemini 4 & Helium AA benchmarks.

Modeled after CyberChun0329/codex-agent-presets (v0.8.0 replay.py + v0.5.0 evaluate.py, Python stdlib only).
"""
import argparse
import csv
import hashlib
import json
import math
from collections import defaultdict
from fractions import Fraction
from itertools import combinations
from pathlib import Path
from statistics import mean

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
    "healthbench",
    "mka",
    "aa-3d",
    "harvey-lab-aa",
    "artificial-analysis-intelligence-index",
]

# Upstream v0.8.0 selection weights (Balance w=1.0, Quality w=0.5)
V080_WEIGHTS = {"balance": 1.0, "quality": 0.5}
V080_EPSILON = 1e-10

# All 11 non-low Gemini variants (Helium M/H/X + Hydrogen M/H/X + Neon M/H/X + Carbon M/H)
NON_LOW_POOL = frozenset({
    "Helium/medium",
    "Helium/high",
    "Helium/xhigh",
    "Hydrogen/medium",
    "Hydrogen/high",
    "Hydrogen/xhigh",
    "Neon/medium",
    "Neon/high",
    "Neon/xhigh",
    "Carbon/medium",
    "Carbon/high",
})

# Option B 6-tier routine /swarm worker pool (excluding Minimal, Low, Hydrogen/M, Hydrogen/X, Neon/X, Carbon)
WORKER_POOL = frozenset({
    "Helium/medium",
    "Helium/high",
    "Helium/xhigh",
    "Hydrogen/high",
    "Neon/medium",
    "Neon/high",
})

# Panels evaluated under the v0.8.0.1 squared-loss + skip_anchor sensitivity audit
V0801_PANELS = [
    "artificial-analysis-intelligence-index",
    "frontiercode-2-0",
    "terminalbench-4-1",
    "terminalbench-4-0",
    "terminal-bench-science",
    "automationbench-aa",
    "gdp-pdf",
    "mlcr-aa",
    "aa-briefcase",
    "briefcase-presentation",
    "briefcase-analytical",
    "briefcase-rubric",
    "omniscience",
    "omniscience-accuracy",
    "hle-diamond",
    "critpt-v2",
    "critpt-v2-hard",
    "healthbench",
    "mka",
    "CLI:Index",
    "CLI:FC@cache=1",
    "CLI:FC@cache=0",
    "CLI:QA@cache=1",
    "CLI:QA@cache=0",
    "CLI:TB@cache=1",
    "CLI:TB@cache=0",
    "IDX:Finance & Accounting Index",
    "IDX:Strategy & Operations Index",
    "IDX:Legal Index",
    "IDX:Healthcare & Medical Index",
    "IDX:Engineering Index",
    "IDX:Economics Index",
]

# Task-to-panel mapping for v0.8.0.1 Option B selection replay (aligned with routing-0.8.0.1.csv)
V0801_TASKS = [
    ("03", "Document synthesis (stated facts)", ["gdp-pdf"], ["mlcr-aa"], "Helium/M", "Neon/M"),
    ("04", "Single-path trace & fixed-reference review", ["CLI:QA@cache=1"], ["CLI:QA@cache=0", "omniscience", "mlcr-aa"], "Hydrogen/H", "Hydrogen/H"),
    ("05", "Settled writing & editing", ["aa-briefcase"], ["briefcase-presentation", "briefcase-rubric"], "Helium/M", "Helium/M"),
    ("06", "Build, test, ABI & verification gates", ["terminalbench-4-1"], ["CLI:TB@cache=1", "CLI:TB@cache=0"], "Helium/H", "Helium/H"),
    ("07", "Ordinary single-component feature/fix/refactor", ["frontiercode-2-0"], ["CLI:FC@cache=1", "CLI:FC@cache=0", "artificial-analysis-intelligence-index"], "Helium/X", "Helium/X"),
    ("08", "State- or permission-constrained workflows", ["automationbench-aa"], ["mka"], "Helium/H", "Helium/X"),
    ("09", "Evidence & rule judgment; independent blind review", ["omniscience"], ["IDX:Engineering Index", "IDX:Legal Index", "IDX:Finance & Accounting Index"], "Neon/M", "Neon/H"),
    ("10", "Conflicting-record or multi-component reconstruction", ["mlcr-aa", "CLI:QA@cache=1"], ["CLI:QA@cache=0", "gdp-pdf", "omniscience"], "Neon/M", "Neon/H"),
    ("11", "Terminal-led environment recovery", ["terminalbench-4-1"], ["CLI:TB@cache=1", "CLI:TB@cache=0"], "Helium/H", "Neon/H"),
    ("12", "Non-terminal exploratory workflows; editable/visual deliverables", ["aa-briefcase", "briefcase-presentation"], ["mka", "automationbench-aa"], "Helium/H", "Helium/X"),
    ("13", "Demanding cross-component E2E integration", ["frontiercode-2-0"], ["CLI:FC@cache=1", "CLI:Index", "terminalbench-4-1"], "Neon/H", "Neon/H"),
    ("14", "Scientific computation & numerical validation", ["terminal-bench-science"], ["hle-diamond"], "Neon/M", "Neon/H"),
    ("15", "Hard fixed-answer reasoning (independent solving)", ["hle-diamond"], ["omniscience"], "Neon/M", "Neon/H"),
    ("16", "Offline research physics (CritPt-like tools)", ["critpt-v2"], ["critpt-v2-hard"], "Helium/M", "Helium/M"),
]


def read_csv(path: Path):
    with path.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def write_csv(path: Path, rows):
    if not rows:
        return
    with path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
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


def v080_coordinates(panel_obs):
    """Normalize quality gap dQ and log2 cost gap dC between cheapest L and best-scoring H."""
    priced = {pair: (q, c) for pair, (q, c) in panel_obs.items() if c is not None and c > 0}
    if not priced:
        return {}, ()
    low = min(priced, key=lambda pair: (priced[pair][1], -priced[pair][0], pair))
    high = min(priced, key=lambda pair: (-priced[pair][0], priced[pair][1], pair))
    q_low, c_low = priced[low]
    q_high, c_high = priced[high]
    if low == high or q_high == q_low or c_high == c_low:
        points = {pair: (float(q < q_high), float(c > c_low)) for pair, (q, c) in priced.items()}
        return points, (low,)
    points = {
        pair: ((q_high - q) / (q_high - q_low), math.log2(c / c_low) / math.log2(c_high / c_low))
        for pair, (q, c) in priced.items()
    }
    return points, (low, high)


def v080_compare(panel_names, losses_by_panel):
    """Multi-panel Condorcet pairwise mean loss comparison (exact port of upstream v0.8.0 replay.py)."""
    if not panel_names:
        return "—", "no fit", 0, None
    pool = sorted(set().union(*(losses_by_panel[p] for p in panel_names)))
    defeated, incomparable = set(), set()
    gaps = defaultdict(list)
    for left, right in combinations(pool, 2):
        shared = [p for p in panel_names if left in losses_by_panel[p] and right in losses_by_panel[p]]
        if not shared:
            incomparable.update((left, right))
            continue
        difference = mean(losses_by_panel[p][left] - losses_by_panel[p][right] for p in shared)
        gaps[left].append(-difference)
        gaps[right].append(difference)
        if abs(difference) > V080_EPSILON:
            defeated.add(left if difference > 0 else right)
    winners = sorted(set(pool) - defeated - incomparable) if len(pool) > 1 else []
    if len(pool) < 2:
        status = "insufficient"
    elif len(winners) > 1:
        status = "tie"
    elif winners:
        status = "conditional"
    else:
        status = "incomparable" if incomparable else "cycle"
    winner_str = " / ".join(short_pair(w) for w in winners) or "—"
    raw_margin = min(gaps[winners[0]]) if winners else None
    margin = (0.0 if abs(raw_margin) <= V080_EPSILON else raw_margin) if raw_margin is not None else None
    return winner_str, status, len(pool), margin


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


def build_v080_panels(observations, components, cap_indexes, cli_rows, model_prices, allowed_pairs):
    panels = defaultdict(dict)
    for row in observations:
        pair = row["pair"]
        if pair not in allowed_pairs:
            continue
        if row["quality"] and row["usd_per_task"]:
            q = float(row["quality"]) * (100.0 if row["metric_unit"] == "fraction" else 1.0)
            c = float(row["usd_per_task"])
            if c > 0:
                panels[row["benchmark"]][pair] = (q, c)

    briefcase_costs = {p: c for p, (_, c) in panels["aa-briefcase"].items()}
    for row in components:
        pair = row["pair"]
        if pair in briefcase_costs:
            if row.get("briefcase_presentation_elo"):
                panels["briefcase-presentation"][pair] = (
                    float(row["briefcase_presentation_elo"]),
                    briefcase_costs[pair],
                )
            if row.get("briefcase_analytical_elo"):
                panels["briefcase-analytical"][pair] = (
                    float(row["briefcase_analytical_elo"]),
                    briefcase_costs[pair],
                )

    # Native Antigravity CLI v2.1 overall + cache=0/cache=1 component panels (CLI:FC, CLI:QA, CLI:TB)
    cli_component_specs = (
        ("CLI:FC", "frontiercode_aa_2_0_mean_score_fraction", "frontiercode_2_0_mean_input_tokens", "frontiercode_2_0_mean_output_tokens"),
        ("CLI:QA", "swe_atlas_qna_aa_pass_at_1_fraction", "swe_atlas_qna_mean_input_tokens", "swe_atlas_qna_mean_output_tokens"),
        ("CLI:TB", "terminal_bench_4_1_pass_at_1_fraction", "terminal_bench_4_1_mean_input_tokens", "terminal_bench_4_1_mean_output_tokens"),
    )
    for row in cli_rows:
        pair = cli_pair(row["model"], row["effort"])
        if pair not in allowed_pairs:
            continue
        if row.get("index_v2_1_score_fraction") and row.get("index_mean_api_usd_per_task"):
            c_idx = float(row["index_mean_api_usd_per_task"])
            if c_idx > 0:
                panels["CLI:Index"][pair] = (float(row["index_v2_1_score_fraction"]) * 100.0, c_idx)
        prices = model_prices.get(row["model"])
        if not prices:
            continue
        p_in, p_out, p_hit = prices
        for prefix, score_col, in_col, out_col in cli_component_specs:
            if not (row.get(score_col) and row.get(in_col) and row.get(out_col)):
                continue
            q_pct = float(row[score_col]) * 100.0
            in_tok = float(row[in_col])
            out_tok = float(row[out_col])
            c_hit = (in_tok * p_hit + out_tok * p_out) / 1_000_000.0
            c_miss = (in_tok * p_in + out_tok * p_out) / 1_000_000.0
            if c_hit > 0:
                panels[f"{prefix}@cache=1"][pair] = (q_pct, c_hit)
            if c_miss > 0:
                panels[f"{prefix}@cache=0"][pair] = (q_pct, c_miss)

    for row in cap_indexes:
        pair = row["pair"]
        if pair not in allowed_pairs:
            continue
        if row["score"] and row["aa_weighted_usd_per_task"]:
            panels["IDX:" + row["index"]][pair] = (
                float(row["score"]),
                float(row["aa_weighted_usd_per_task"]),
            )
    return panels


def build_v080_tables(observations, components, cap_indexes, cli_rows, model_prices):
    panels_all = build_v080_panels(observations, components, cap_indexes, cli_rows, model_prices, NON_LOW_POOL)
    panels_worker = build_v080_panels(observations, components, cap_indexes, cli_rows, model_prices, WORKER_POOL)
    scaled_all = {k: v080_coordinates(panels_all[k]) for k in V0801_PANELS if k in panels_all}
    scaled_worker = {k: v080_coordinates(panels_worker[k]) for k in V0801_PANELS if k in panels_worker}

    sensitivity_rows = []
    selection_rows = []

    for tier, weight in V080_WEIGHTS.items():
        def sq_loss(points):
            return {pair: q**2 + weight * c**2 for pair, (q, c) in points.items()}

        def lin_loss(points):
            return {pair: q + weight * c for pair, (q, c) in points.items()}

        sq_all = {k: sq_loss(pts) for k, (pts, _) in scaled_all.items()}
        ln_all = {k: lin_loss(pts) for k, (pts, _) in scaled_all.items()}
        sq_worker = {k: sq_loss(pts) for k, (pts, _) in scaled_worker.items()}

        for panel in V0801_PANELS:
            if panel not in scaled_all:
                continue
            pts, endpoints = scaled_all[panel]
            winner, status, n_cand, margin = v080_compare([panel], sq_all)
            lin_winner = v080_compare([panel], ln_all)[0]
            worker_winner = v080_compare([panel], sq_worker)[0] if panel in sq_worker else "—"
            omitted = []
            winner_set = set(winner.split(" / "))
            for ep in endpoints:
                if short_pair(ep) in winner_set:
                    continue
                rem = {p: v for p, v in panels_all[panel].items() if p != ep}
                rem_pts = v080_coordinates(rem)[0]
                alt = v080_compare([panel], {panel: sq_loss(rem_pts)})[0]
                omitted.append(f"{short_pair(ep)}→{alt}")
            sensitivity_rows.append({
                "tier": tier,
                "weight": f"{weight:g}",
                "panel": panel,
                "n": n_cand,
                "low_anchor": short_pair(endpoints[0]) if endpoints else "",
                "high_anchor": short_pair(endpoints[1]) if len(endpoints) > 1 else (short_pair(endpoints[0]) if endpoints else ""),
                "pick": winner,
                "status": status,
                "margin": "" if margin is None else f"{margin:.6f}",
                "linear": lin_winner,
                "worker_pool_pick": worker_winner,
                "skip_anchor": " / ".join(omitted),
            })

        for task_id, task_name, main_panels, check_panels, rev_bal, rev_qual in V0801_TASKS:
            winner, status, n_cand, margin = v080_compare(main_panels, sq_all)
            lin_winner = v080_compare(main_panels, ln_all)[0]
            worker_winner = v080_compare(main_panels, sq_worker)[0]
            views = main_panels + check_panels
            by_panel = " | ".join(f"{p}={v080_compare([p], sq_all)[0]}" for p in views if p in sq_all)
            reviewed = rev_bal if tier == "balance" else rev_qual
            selection_rows.append({
                "tier": tier,
                "id": task_id,
                "task": task_name,
                "main": " ".join(main_panels),
                "n": n_cand,
                "initial": winner,
                "status": status,
                "margin": "" if margin is None else f"{margin:.6f}",
                "linear": lin_winner,
                "worker_pool_pick": worker_winner,
                "reviewed": reviewed,
                "by_panel": by_panel,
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

    model_prices = {}
    for row in models:
        model_prices[row["model"]] = (
            float(row["price_input_per_million"]),
            float(row["price_output_per_million"]),
            float(row["price_cache_hit_per_million"]),
        )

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

    # 3. v0.8.0.1 squared-loss selection & sensitivity replay
    selection_rows, sensitivity_rows = build_v080_tables(
        observations, components, cap_indexes, cli_rows, model_prices
    )
    write_csv(output_dir / "selection-v0.8.0.1.csv", selection_rows)
    write_csv(output_dir / "sensitivity-v0.8.0.1.csv", sensitivity_rows)

    # Validate routing-0.8.0.1.csv consistency against reviewed picks (fail-closed)
    routing_0801 = HERE / "routing-0.8.0.1.csv"
    assert routing_0801.is_file(), f"Missing required routing table: {routing_0801}"
    route_map = {r["id"]: r for r in read_csv(routing_0801)}
    assert len(route_map) == 17, f"Expected 17 rows in routing-0.8.0.1.csv, got {len(route_map)}"
    for row in selection_rows:
        r = route_map.get(row["id"])
        assert r is not None, f"Missing route id {row['id']} in routing-0.8.0.1.csv"
        expected = r["balance"] if row["tier"] == "balance" else r["quality"]
        assert expected == row["reviewed"], (
            f"Route mismatch for id={row['id']} tier={row['tier']}: "
            f"routing-0.8.0.1.csv has {expected!r}, expected {row['reviewed']!r}"
        )

    input_hashes = {}
    for rel in [
        "data/models.csv",
        "data/observations.csv",
        "data/cost-inputs.csv",
        "data/components.csv",
        "data/sources.json",
        "aa-capability-indexes.csv",
        "antigravity-agent-2.1.csv",
        "routing-0.8.0.1.csv",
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

    v0801_picks = defaultdict(dict)
    for r in sensitivity_rows:
        v0801_picks[r["tier"]][r["panel"]] = {
            "pick": r["pick"],
            "linear": r["linear"],
            "worker_pool_pick": r["worker_pool_pick"],
            "skip_anchor": r["skip_anchor"],
        }

    summary = {
        "schema_version": "0.8.0.1",
        "models_count": len(models),
        "observations_count": len(observations),
        "antigravity_cli_count": len(cli_rows),
        "cost_checks": {
            "total": len(cost_checks),
            "match": exact_matches,
            "mismatch": mismatches,
            "unknown": unknowns,
        },
        "v0801_selection": {
            "formula": "dQ^2 + w * dC^2",
            "weights": V080_WEIGHTS,
            "candidate_pool_non_low": sorted(NON_LOW_POOL),
            "worker_pool_option_b": sorted(WORKER_POOL),
            "panels_evaluated": len(V0801_PANELS),
            "selection_rows": len(selection_rows),
            "sensitivity_rows": len(sensitivity_rows),
            "picks_by_tier": dict(v0801_picks),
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
        f"(+ {len(cli_rows)} native antigravity-cli rows); "
        f"cost checks: {exact_matches} match, {mismatches} mismatch, {unknowns} unknown; "
        f"v0.8.0.1 replay: {len(selection_rows)} task rows, {len(sensitivity_rows)} sensitivity rows."
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=HERE / "results")
    args = parser.parse_args()
    run(args.output_dir)


if __name__ == "__main__":
    main()
