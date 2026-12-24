# Gemini 4 & Helium Artificial Analysis Benchmarks

[简体中文](README.zh-CN.md)

Offline, reproducible Artificial Analysis (AA) like-for-like benchmark snapshot captured on **2026-12-19** covering all **16 Gemini variants** across **Helium** (`minimal`, `low`, `medium`, `high`, `xhigh`), **Hydrogen** (`low`, `medium`, `high`, `xhigh`), **Neon** (`low`, `medium`, `high`, `xhigh`), and **Carbon** (`low`, `medium`, `high`) under **Intelligence Index v5.1**, **AutomationBench v1.5** (`300` tasks), refreshed **`gdp-pdf`**, plus all **10 native `antigravity-cli` rows** from **AA Coding Agent Index v2.1**.

## Files

| File | Rows | Description |
| --- | ---: | --- |
| [data/models.csv](data/models.csv) | 16 | All 16 Gemini model/effort variants: official API pricing (`$1.50/$7.50/$0.075` for Helium/Hydrogen, `$3/$15/$0.15` Neon, `$4/$20/$0.20` Carbon), Intelligence Index v5.1, speed, and TTFT |
| [data/observations.csv](data/observations.csv) | 276 | Observed scores, raw units, total evaluation cost, per-task USD, and time per task across 24 AA benchmark views (AutomationBench v1.5 `300`-task denominator; `automation-strict` dropped because `strictScore` is null on v1.5) |
| [data/cost-inputs.csv](data/cost-inputs.csv) | 228 | Token counts (`input`, `answer`, `reasoning`, `non_cache_input`, `cache_read`, `cache_write`), official API prices, and nominal task counts across 21 AA evaluation APIs |
| [data/components.csv](data/components.csv) | 16 | Risk & component breakdowns: Omniscience hallucination/attempt, AutomationBench v1.5 completion & guardrail violations (`observedTaskCount = 300`), Briefcase Elo/rubric/analytical/presentation & file types, and MLCR (where published) |
| [data/sources.json](data/sources.json) | — | Snapshot date (`2026-12-19`), source URLs, SHA-256 digests of all fetched payloads/API responses, nominal task counts, cost formula, and caveats |
| [aa-capability-indexes.csv](aa-capability-indexes.csv) | 66 | Preserved 2026-12-10 snapshot of all 6 AA Capability Indexes × 11 Gemini 4 variants with AA weighted USD/task, sub-scores, Pareto status, and exact `v` intervals |
| [antigravity-agent-2.1.csv](antigravity-agent-2.1.csv) | 10 | All 10 native `antigravity-cli` rows from AA Coding Agent Index v2.1 (`Helium` L/M/H/X, `Hydrogen` H/X, `Neon` H/X, `Carbon` H, `Argon` H) with per-component `inputTokens`/`outputTokens` for `FC 2.0`, `SWE-Atlas-QnA`, and `TB v4` |
| [evaluate.py](evaluate.py) | — | Pure Python standard-library offline evaluator (Pareto + `v0.8.0.1` Option B squared-loss, native CLI `cache=0`/`cache=1`, & `skip_anchor` replay) |
| [routing-0.8.1.csv](routing-0.8.1.csv) | 17 | Active `v0.8.1` Option B routing table (6-tier worker pool `Helium/M·H·X · Hydrogen/H · Neon/M·H` + unified exact pinning across `/swarm` & `invoke_subagent`; row `17` proof-effort step-down when key steps are clear) |
| [routing-0.8.0.1.csv](routing-0.8.0.1.csv) | 17 | `v0.8.0.1` Option B AA replay baseline (archived, hash-intact for `evaluate.py`) |
| [routing-0.8.0.csv](routing-0.8.0.csv) | 17 | Archived `v0.8.0` Gemini 4 routing table (`2026-12-10` snapshot) |
| [routing-0.7.3.csv](routing-0.7.3.csv) | 15 | Archived `v0.7.3` routing table |
| [results/selection-v0.8.0.1.csv](results/selection-v0.8.0.1.csv) | 28 | `v0.8.0.1` task-level squared-loss (`dQ² + w × dC²`), linear check, Option B worker-pool pick, and reviewed routes |
| [results/sensitivity-v0.8.0.1.csv](results/sensitivity-v0.8.0.1.csv) | 64 | Per-panel `v0.8.0.1` squared-loss picks across 32 panels (incl. `CLI:Index` and `CLI:FC/QA/TB` at `cache=0`/`cache=1`), linear cross-checks, and `skip_anchor` sensitivity |
| [results/selection-v0.8.0.csv](results/selection-v0.8.0.csv) | 28 | Archived `v0.8.0` task-level selection table |
| [results/sensitivity-v0.8.0.csv](results/sensitivity-v0.8.0.csv) | 52 | Archived `v0.8.0` sensitivity table |
| [results/comparisons.csv](results/comparisons.csv) | 249 | Observed Pareto frontiers and exact `v_min`/`v_max` preference intervals across all 16 Gemini variants |
| [results/comparisons-no-carbon.csv](results/comparisons-no-carbon.csv) | 201 | Observed Pareto frontiers and exact preference intervals across the 13 Helium + Hydrogen + Neon variants |
| [results/cost-checks.csv](results/cost-checks.csv) | 228 | Verification of reconstructed USD totals & per-task costs against AA reported `evalCost` (`227 match`, `0 mismatch`, `1 unknown`) |
| [results/summary.json](results/summary.json) | — | Input SHA-256 manifest, cost-check summary, `v0.8.0.1` selection picks, and Pareto frontier lists |

## Recompute Offline

From the repository root:

```sh
python3 benchmarks/evaluate.py
```

The script uses only the Python standard library, performs no network requests, asserts **0 mismatches** on token-to-cost reconstruction against AA's reported `evalCost`, runs the `v0.8.0.1` normalized squared-loss (`dQ² + w × dC²`) and `skip_anchor` sensitivity replay across all 11 non-low Gemini variants, the 6-tier Option B worker pool, and native `antigravity-cli` `cache=0`/`cache=1` components, asserts exact consistency with `routing-0.8.0.1.csv`, and writes all outputs under `benchmarks/results/`.

## Key Empirical Findings (2026-12-19 Snapshot)

1. **Option B 6-tier worker pool (`Helium/M,H,X`, `Hydrogen/H`, `Neon/M,H`) beats blind 1:1 replacement**:
   - **`Helium/M`** excels on non-coding low-cost lanes (`AA-Briefcase` **1518.1 Elo / $0.92 / 5.3m**, Balance `GDP.pdf` **42.0% / $0.16**, `CritPt v2` **78.6% / $0.24** & `Hard` **62.5% / $0.30**), but drops to **23.8%** on `FrontierCode 2.0` (-7.8 pp vs `Hydrogen/M`) and **33.79%** on native `antigravity-cli`.
   - **`Helium/H`** wins `Terminal-Bench 4.1` (**58.1% / $2.45 / 7.3m**; native CLI **59.1% / $1.13** at `cache=1`) and Balance `AutomationBench v1.5` (**80.5% / $0.20**, `102` violations) & `AA-Briefcase` (**1652.5 Elo / $2.08**).
   - **`Helium/X`** is no longer dominated (unlike `Hydrogen/X`): it wins `FrontierCode 2.0` (**40.2% / $3.32 / 6.9m**, 2.0× faster than `Hydrogen/X`; native CLI **39.7% / $0.95** at `cache=1`), Quality `AutomationBench v1.5` (**85.2% / $0.32**, **`49` violations / `0.163/task`** — 29% fewer than `Neon/H`'s `69`), and `AA-Briefcase` (**1752.8 Elo / $3.10**, beating `Neon/X`'s `1692.5 Elo / $6.69` at 46% of the cost) + `MKA` (**53.8% / $2.11**).
2. **`Hydrogen/H` is retained specifically for read-only repo Q&A and low-hallucination trace**: On native `antigravity-cli` `SWE-Atlas-QnA`, `Hydrogen/H` (**54.6%**) beats `Helium/H` (**46.0%**) by **+8.6 pp** (and beats `Helium/X` **50.8%**) while nearly halving `Omniscience` hallucination (**8.7%** vs **15.8%**).
3. **`Neon/M–H` remain decisive for evidence judgment, E2E integration, scientific computing, and hard reasoning**: `Omniscience` (`Neon/M` **51.1** / `Neon/H` **53.8**, `13.9%` hallucination), Quality `GDP.pdf` (`Neon/M` **43.2%** vs `Helium/H-X` **36.4–37.4%** regression), demanding E2E (`Neon/H` **43.3%** `FC 2.0`, **55.16%** CLI / **64.6%** CLI `TB v4`), `TB-Science` (`54.8% / 65.7%`), and `HLE-Diamond` (`63.6% / 68.4%`).
4. **`Carbon` and `Neon/X` remain excluded from routine workers**: `Carbon/H` loses across coding/agentic tasks (`FC 2.0` `40.6% / $12.02`, `AutomationBench v1.5` `77.5% / 144` violations, CLI `55.47% / $9.75`); `Carbon/M` (`82.3% / 69.0%` on `CritPt v2 / Hard`) remains a manual niche option and `Neon/X` stays coordinator-only.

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

- Helium's cache write rate is verified at `$1.50/1M` (`price_input = $1.50`, `price_output = $7.50`, `price_cache_hit = $0.075`), yielding **227 exact matches and 0 mismatches** across all 228 evaluation cost rows.
- Missing scores or costs remain blank (never zero-filled): `mlcr-aa` has no Helium rows published yet and `Carbon/low` has no `evalCost` published on AA (`status: cost_unknown`).
- `FrontierPhysics` and `HealthBench Professional` preserve exact AA `evalCost.total`; `usd_per_task` is left blank until AA publishes a confirmed single-task denominator matching Intelligence Index conventions.
- These are AA API benchmark cost estimates, not Antigravity subscription quota billing.
