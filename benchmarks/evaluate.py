"""Offline Pareto frontier, preference interval, and cost-check evaluator for Gemini 4 AA benchmarks.

Modeled after CyberChun0329/codex-agent-presets benchmarks/evaluate.py (Python stdlib only).
"""
import argparse
import csv
import hashlib
import json
import math
from fractions import Fraction
from pathlib import Path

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


def run(output_dir: Path):
    output_dir.mkdir(parents=True, exist_ok=True)
    observations = read_csv(HERE / "data/observations.csv")
    cost_inputs = read_csv(HERE / "data/cost-inputs.csv")
    models = read_csv(HERE / "data/models.csv")

    # 1. Exact cost checks
    cost_checks = []
    exact_matches = 0
    mismatches = 0
    unknowns = 0
    for row in cost_inputs:
        recon_total = reconstruct_total_cost(row)
        aa_total = number(row["aa_eval_cost_total_usd"])
        task_n = number(row["task_count"])
        aa_pt = number(row["aa_usd_per_task"])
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

    summary = {
        "models_count": len(models),
        "observations_count": len(observations),
        "cost_checks": {
            "total": len(cost_checks),
            "match": exact_matches,
            "mismatch": mismatches,
            "unknown": unknowns,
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
        f"cost checks: {exact_matches} match, {mismatches} mismatch, {unknowns} unknown."
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=HERE / "results")
    args = parser.parse_args()
    run(args.output_dir)


if __name__ == "__main__":
    main()
