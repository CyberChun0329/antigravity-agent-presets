"""Offline Pareto frontier, v0.8.0 squared-loss replay, sensitivity, and cost-check evaluator for Gemini 4 AA benchmarks.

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
    "automation-strict",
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

# Non-low Gemini 4 candidate pool (parallel to upstream Codex v0.8.0 M/H/X/Max non-low pool)
NON_LOW_POOL = frozenset({
    "Hydrogen/medium",
    "Hydrogen/high",
    "Hydrogen/xhigh",
    "Neon/medium",
    "Neon/high",
    "Neon/xhigh",
    "Carbon/medium",
    "Carbon/high",
})

# Routine /swarm worker pool (excluding XHigh and Carbon per verified AA regressions/dominance)
WORKER_POOL = frozenset({
    "Hydrogen/medium",
    "Hydrogen/high",
    "Neon/medium",
    "Neon/high",
})

# Panels evaluated under the v0.8.0 squared-loss + skip_anchor sensitivity audit
V080_PANELS = [
    "artificial-analysis-intelligence-index",
    "frontiercode-2-0",
    "terminalbench-4-1",
    "terminalbench-4-0",
    "terminal-bench-science",
    "automationbench-aa",
    "automation-strict",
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
    "IDX:Finance & Accounting Index",
    "IDX:Strategy & Operations Index",
    "IDX:Legal Index",
    "IDX:Healthcare & Medical Index",
    "IDX:Engineering Index",
    "IDX:Economics Index",
]

# Task-to-panel mapping for v0.8.0 selection replay (aligned with routing-0.8.0.csv)
V080_TASKS = [
    ("03", "Document synthesis (stated facts)", ["gdp-pdf"], ["mlcr-aa"], "Hydrogen/M", "Neon/H"),
    ("04", "Single-path trace & fixed-reference review", ["terminalbench-4-1"], ["mlcr-aa"], "Hydrogen/H", "Hydrogen/H"),
    ("05", "Settled writing & editing", ["aa-briefcase"], ["briefcase-presentation", "briefcase-rubric"], "Hydrogen/H", "Hydrogen/H"),
    ("06", "Build, test, ABI & verification gates", ["terminalbench-4-1"], ["terminalbench-4-0"], "Hydrogen/H", "Hydrogen/H"),
    ("07", "Ordinary single-component feature/fix/refactor", ["frontiercode-2-0"], ["artificial-analysis-intelligence-index"], "Neon/M", "Neon/M"),
    ("08", "State- or permission-constrained workflows", ["automation-strict"], ["automationbench-aa"], "Neon/M", "Neon/H"),
    ("09", "Evidence & rule judgment; independent blind review", ["omniscience"], ["IDX:Engineering Index", "IDX:Legal Index", "IDX:Finance & Accounting Index"], "Neon/M", "Neon/H"),
    ("10", "Conflicting-record or multi-component reconstruction", ["mlcr-aa"], ["gdp-pdf", "omniscience"], "Neon/M", "Neon/H"),
    ("11", "Terminal-led environment recovery", ["terminalbench-4-1"], ["terminalbench-4-0"], "Hydrogen/H", "Neon/H"),
    ("12", "Non-terminal exploratory workflows; editable/visual deliverables", ["briefcase-presentation", "automation-strict"], ["aa-briefcase", "mka"], "Neon/M", "Neon/H"),
    ("13", "Demanding cross-component E2E integration", ["frontiercode-2-0"], ["terminalbench-4-1", "IDX:Engineering Index"], "Neon/H", "Neon/H"),
    ("14", "Scientific computation & numerical validation", ["terminal-bench-science"], ["hle-diamond"], "Neon/M", "Neon/H"),
    ("15", "Hard fixed-answer reasoning (independent solving)", ["hle-diamond"], ["omniscience"], "Neon/M", "Neon/H"),
    ("16", "Offline research physics (CritPt-like tools)", ["critpt-v2"], ["critpt-v2-hard"], "Hydrogen/M", "Hydrogen/M"),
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
    code = {"low": "L", "medium": "M", "high": "H", "xhigh": "X"}.get(effort.lower(), effort)
    return f"{family}/{code}"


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


def build_v080_panels(observations, components, cap_indexes, allowed_pairs):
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
            panels["briefcase-presentation"][pair] = (
                float(row["briefcase_presentation_elo"]),
                briefcase_costs[pair],
            )
            panels["briefcase-analytical"][pair] = (
                float(row["briefcase_analytical_elo"]),
                briefcase_costs[pair],
            )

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


def build_v080_tables(observations, components, cap_indexes):
    panels_8 = build_v080_panels(observations, components, cap_indexes, NON_LOW_POOL)
    panels_4 = build_v080_panels(observations, components, cap_indexes, WORKER_POOL)
    scaled_8 = {k: v080_coordinates(panels_8[k]) for k in V080_PANELS if k in panels_8}
    scaled_4 = {k: v080_coordinates(panels_4[k]) for k in V080_PANELS if k in panels_4}

    sensitivity_rows = []
    selection_rows = []

    for tier, weight in V080_WEIGHTS.items():
        def sq_loss(points):
            return {pair: q**2 + weight * c**2 for pair, (q, c) in points.items()}

        def lin_loss(points):
            return {pair: q + weight * c for pair, (q, c) in points.items()}

        sq_8 = {k: sq_loss(pts) for k, (pts, _) in scaled_8.items()}
        ln_8 = {k: lin_loss(pts) for k, (pts, _) in scaled_8.items()}
        sq_4 = {k: sq_loss(pts) for k, (pts, _) in scaled_4.items()}

        for panel in V080_PANELS:
            if panel not in scaled_8:
                continue
            pts, endpoints = scaled_8[panel]
            winner, status, n_cand, margin = v080_compare([panel], sq_8)
            lin_winner = v080_compare([panel], ln_8)[0]
            worker_winner = v080_compare([panel], sq_4)[0] if panel in sq_4 else "—"
            omitted = []
            winner_set = set(winner.split(" / "))
            for ep in endpoints:
                if short_pair(ep) in winner_set:
                    continue
                rem = {p: v for p, v in panels_8[panel].items() if p != ep}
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

        for task_id, task_name, main_panels, check_panels, rev_bal, rev_qual in V080_TASKS:
            winner, status, n_cand, margin = v080_compare(main_panels, sq_8)
            lin_winner = v080_compare(main_panels, ln_8)[0]
            worker_winner = v080_compare(main_panels, sq_4)[0]
            views = main_panels + check_panels
            by_panel = " | ".join(f"{p}={v080_compare([p], sq_8)[0]}" for p in views if p in sq_8)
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

    # 1. Exact cost checks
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

    # 2. Pareto comparisons (all 11 Gemini 4 variants + 8 Hydrogen/Neon non-Carbon variants)
    comp_all = build_comparisons(observations, exclude_models=())
    comp_no_carbon = build_comparisons(observations, exclude_models=("gemini-4-carbon",))

    write_csv(output_dir / "comparisons.csv", comp_all)
    write_csv(output_dir / "comparisons-no-carbon.csv", comp_no_carbon)
    write_csv(output_dir / "cost-checks.csv", cost_checks)

    # 3. v0.8.0 squared-loss selection & sensitivity replay
    selection_rows, sensitivity_rows = build_v080_tables(observations, components, cap_indexes)
    write_csv(output_dir / "selection-v0.8.0.csv", selection_rows)
    write_csv(output_dir / "sensitivity-v0.8.0.csv", sensitivity_rows)

    # Validate routing-0.8.0.csv consistency against reviewed picks (fail-closed)
    routing_080 = HERE / "routing-0.8.0.csv"
    assert routing_080.is_file(), f"Missing required routing table: {routing_080}"
    route_map = {r["id"]: r for r in read_csv(routing_080)}
    for row in selection_rows:
        r = route_map.get(row["id"])
        assert r is not None, f"Missing route id {row['id']} in routing-0.8.0.csv"
        expected = r["balance"] if row["tier"] == "balance" else r["quality"]
        assert expected == row["reviewed"], (
            f"Route mismatch for id={row['id']} tier={row['tier']}: "
            f"routing-0.8.0.csv has {expected!r}, expected {row['reviewed']!r}"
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

    v080_picks = defaultdict(dict)
    for r in sensitivity_rows:
        v080_picks[r["tier"]][r["panel"]] = {
            "pick": r["pick"],
            "linear": r["linear"],
            "worker_pool_pick": r["worker_pool_pick"],
            "skip_anchor": r["skip_anchor"],
        }

    summary = {
        "schema_version": "0.8.0",
        "models_count": len(models),
        "observations_count": len(observations),
        "cost_checks": {
            "total": len(cost_checks),
            "match": exact_matches,
            "mismatch": mismatches,
            "unknown": unknowns,
        },
        "v080_selection": {
            "formula": "dQ^2 + w * dC^2",
            "weights": V080_WEIGHTS,
            "candidate_pool_non_low": sorted(NON_LOW_POOL),
            "worker_pool": sorted(WORKER_POOL),
            "panels_evaluated": len(V080_PANELS),
            "selection_rows": len(selection_rows),
            "sensitivity_rows": len(sensitivity_rows),
            "picks_by_tier": dict(v080_picks),
        },
        "input_sha256": input_hashes,
        "pareto_frontier_all_11": pareto_by_bench_all,
        "pareto_frontier_hydrogen_neon_8": pareto_by_bench_nc,
    }
    (output_dir / "summary.json").write_text(
        json.dumps(summary, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(
        f"Evaluated {len(observations)} observations across {len(models)} Gemini 4 variants; "
        f"cost checks: {exact_matches} match, {mismatches} mismatch, {unknowns} unknown; "
        f"v0.8.0 replay: {len(selection_rows)} task rows, {len(sensitivity_rows)} sensitivity rows."
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=HERE / "results")
    args = parser.parse_args()
    run(args.output_dir)


if __name__ == "__main__":
    main()
