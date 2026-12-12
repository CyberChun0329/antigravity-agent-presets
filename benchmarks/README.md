# Gemini 4 Artificial Analysis Benchmarks

[简体中文](README.zh-CN.md)

Offline, reproducible Artificial Analysis (AA) benchmark snapshot captured on **2026-12-10** covering all **11 Gemini 4 variants** across **Hydrogen** (`low`, `medium`, `high`, `xhigh`), **Neon** (`low`, `medium`, `high`, `xhigh`), and **Carbon** (`low`, `medium`, `high`), plus **Antigravity CLI** rows from AA Coding Agent Index v2.1.

## Files

| File | Rows | Description |
| --- | ---: | --- |
| [data/models.csv](data/models.csv) | 11 | All 11 Gemini 4 model/effort variants: official API pricing, Intelligence Index v5, Progress Index, speed, and TTFT |
| [data/observations.csv](data/observations.csv) | 214 | Observed scores, raw units, total evaluation cost, per-task USD, and time per task across 25 AA benchmark views |
| [data/cost-inputs.csv](data/cost-inputs.csv) | 170 | Token counts (`input`, `answer`, `reasoning`, `non_cache_input`, `cache_read`, `cache_write`), prices, and task counts |
| [data/components.csv](data/components.csv) | 11 | Risk & component breakdowns: Omniscience hallucination, AutomationBench strict & guardrail violations, Briefcase rubric & file types, MLCR accuracy/completeness |
| [data/sources.json](data/sources.json) | — | Snapshot date, source URLs, SHA-256 digests of all fetched payloads/API responses, nominal task counts, cost formula, and caveats |
| [aa-capability-indexes.csv](aa-capability-indexes.csv) | 66 | All 6 AA Capability Indexes × 11 Gemini 4 variants with AA weighted USD/task, sub-scores, Pareto status, and exact `v` intervals |
| [antigravity-agent-2.1.csv](antigravity-agent-2.1.csv) | 4 | AA Coding Agent Index v2.1 results for the `antigravity-cli` harness (`SWE-Atlas-QnA`, `Terminal-Bench 4.1`, `FrontierCode 2.0`, cost, wall time) |
| [evaluate.py](evaluate.py) | — | Pure Python standard-library offline evaluator (Pareto + `v0.8.0` squared-loss & sensitivity replay) |
| [routing-0.8.0.csv](routing-0.8.0.csv) | 17 | Active `v0.8.0` Gemini 4 routing table (dual control surfaces + AA evidence notes) |
| [routing-0.7.3.csv](routing-0.7.3.csv) | 15 | Archived `v0.7.3` routing table |
| [results/selection-v0.8.0.csv](results/selection-v0.8.0.csv) | 28 | `v0.8.0` task-level squared-loss (`dQ² + w × dC²`), linear check, worker-pool pick, and reviewed routes |
| [results/sensitivity-v0.8.0.csv](results/sensitivity-v0.8.0.csv) | 52 | Per-panel `v0.8.0` squared-loss picks, linear cross-checks, and `skip_anchor` endpoint leave-one-out sensitivity |
| [results/comparisons.csv](results/comparisons.csv) | 194 | Observed Pareto frontiers and exact `v_min`/`v_max` preference intervals across all 11 Gemini 4 variants |
| [results/comparisons-no-carbon.csv](results/comparisons-no-carbon.csv) | 143 | Observed Pareto frontiers and exact preference intervals across the 8 Hydrogen + Neon variants |
| [results/cost-checks.csv](results/cost-checks.csv) | 170 | Verification of reconstructed USD totals & per-task costs against AA reported `evalCost` (`169 match`, `0 mismatch`, `1 unknown`) |
| [results/summary.json](results/summary.json) | — | Input SHA-256 manifest, cost-check summary, `v0.8.0` selection picks, and Pareto frontier lists |

## Recompute Offline

From the repository root:

```sh
python3 benchmarks/evaluate.py
```

The script uses only the Python standard library, performs no network requests, verifies exact token-to-cost reconstruction against AA's reported `evalCost`, runs the `v0.8.0` normalized squared-loss (`dQ² + w × dC²`) and `skip_anchor` sensitivity replay, asserts `routing-0.8.0.csv` consistency, and writes all outputs under `benchmarks/results/`.

## Key Empirical Findings (2026-12-10 Snapshot)

1. **`Hydrogen/xhigh` is off the Pareto frontier on 8 of 10 core benchmarks** (strictly dominated by `Neon/medium` or `Hydrogen/high`). For example, on AA Intelligence Index v5, `Neon/medium` scores **54.91 ($1.90/task)** vs `Hydrogen/xhigh` **54.07 ($3.16/task)** — higher score at 40% lower cost.
2. **`Neon/high` is the clear workhorse sweet spot**: Upgrading `Neon/high` → `Neon/xhigh` costs **1.36×–1.87×** more on coding/terminal/agentic tasks for +1.1–1.5pp gains (while AutomationBench guardrail violations tick up from `0.263` to `0.269/task` and GDP.pdf drops from **33.4%** to **28.0%**).
3. **`Carbon` is dominated by `Neon` on nearly all SWE & general tasks**: `Carbon/medium` appears on **0 of 10** core Pareto frontiers; `Carbon/high` is strictly dominated by `Neon/high` or `Neon/xhigh` on 8 of 10 core benchmarks and loses to `Neon/xhigh` on all 3 sub-benchmarks in AA Coding Agent Index v2.1 (`antigravity-cli`: **58.64% / $6.86** vs **55.47% / $9.75**).
4. **Unexpected winner — `Neon/medium`**: Because Neon's list price ($3/$15/$0.15) is only 2× Hydrogen's ($1.50/$7.50/$0.075) and Neon uses fewer reasoning tokens to reach higher accuracy, `Neon/medium` beats `Hydrogen/high` at comparable or lower per-task cost on FrontierCode 2.0, TB-Science, HLE-Diamond, and Omniscience, while `Hydrogen/high` leads on Terminal-Bench 4.1 (**56.1% / $2.80**) and MLCR low-budget (**27.2% / $0.099**), and `Hydrogen/medium` leads on ultra-low-cost GDP.pdf (**32.8% / $0.17**).

## Cost Formula & Caveats

```text
eval_cost_total = (
    non_cache_input_tokens * price_input
  + cache_read_tokens      * price_cache_hit
  + cache_write_tokens     * price_cache_write
  + (answer_tokens + reasoning_tokens) * price_output
) / 1,000,000
usd_per_task = eval_cost_total / task_count
```

- Missing scores or costs remain blank (never zero-filled). On `mlcr-aa`, `Carbon/low` had no `evalCost` published on AA (`status: cost_unknown`).
- `FrontierPhysics` and `HealthBench Professional` preserve exact AA `evalCost.total`; `usd_per_task` is left blank until AA publishes a confirmed single-task denominator matching Intelligence Index conventions.
- These are AA API benchmark cost estimates, not Antigravity subscription quota billing.
