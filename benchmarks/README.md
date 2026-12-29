# Gemini 4 & Helium Artificial Analysis Benchmarks (`v0.11.0.1`)

[简体中文](README.zh-CN.md)

Offline, reproducible Artificial Analysis (AA) & public writing benchmark snapshot captured on **2026-12-27** covering all **16 Gemini variants** across **Helium** (`minimal`, `low`, `medium`, `high`, `xhigh`), **Hydrogen** (`low`, `medium`, `high`, `xhigh`), **Neon** (`low`, `medium`, `high`, `xhigh`), and **Carbon** (`low`, `medium`, `high`) under **Intelligence Index v5.1**, **AutomationBench v1.5** (`300` runs across `100` unique tasks), live **6 AA Capability Indexes**, refreshed **10 native `antigravity-cli`** rows from **AA Coding Agent Index v2.1**, and verified **writing benchmarks** (`ToneBench`, `ModelDial`, `AI Writing Benchmark`, `NewsLabs`, `AA PersonalityBench`, `AA HealthBench Professional`, and `AA-Briefcase` `docx`/`xlsx`).

Aligned with upstream `codex-agent-presets@v0.11.0` (`0c196f62bb96de706869084b0ea8708f9c00b08e`): the evaluator compares **all 15 Antigravity-selectable Gemini pairs** (excluding only unavailable `Helium/minimal`; no arbitrary `Low` or `Carbon` ban) across all **3 presets** (**Balance `k = 0.05`**, **Quality `k = 0.025`**, **Extra Quality `k = 0.0125`**) using the exact upstream **IIA + `C/p` minimax-regret** utility model across all **38 upstream task cases** (`114` case-preset combinations, `+ 00` `/swarm` stall monitor), adopting **10 pairs** (`Helium/L·M·H·X`, `Hydrogen/L·H`, `Neon/L·M·H·X`, zero `Carbon` defaults).

## Files

| File | Rows | Description |
| --- | ---: | --- |
| [data/models.csv](data/models.csv) | 16 | All 16 Gemini model/effort variants: official API pricing (`$1.50/$7.50/$0.075` Helium/Hydrogen, `$3/$15/$0.15` Neon, `$4/$20/$0.20` Carbon), Intelligence Index v5.1, Progress Index, speed, and TTFT |
| [data/observations.csv](data/observations.csv) | 295 | Observed scores, raw units, total evaluation cost, per-task USD, and time per task across 29 AA benchmark views (adds `aa-inboxbench`, `aa-calendarbench`, `deeprsi`, `tinkerbench-aa`, `atlas-finance-aa`, `mlcr-aa` `Helium/xhigh`, `vials-aa` `Hydrogen/xhigh` & `Neon/xhigh`, and verified 54-task `frontierphysics` USD/task) |
| [data/cost-inputs.csv](data/cost-inputs.csv) | 247 | Token counts (`input`, `answer`, `reasoning`, `non_cache_input`, `cache_read`, `cache_write`), official API prices, and nominal task counts across 26 AA evaluation APIs |
| [data/components.csv](data/components.csv) | 16 | Risk & component breakdowns: Omniscience hallucination/attempt, AutomationBench v1.5 completion & guardrail violations (`observedTaskCount = 300`), Briefcase Elo/rubric/analytical/presentation & file types, and MLCR (including newly published `Helium/xhigh`) |
| [data/sources.json](data/sources.json) | — | Snapshot date (`2026-12-27`), source URLs, SHA-256 digests of all fetched API/RSC/writing payloads, nominal task counts, AA Capability Index denominators, cost formula, and caveats |
| [aa-capability-indexes.csv](aa-capability-indexes.csv) | 92 | Live 2026-12-27 snapshot of all 6 AA Capability Indexes across all 16 Gemini variants (`92` scored rows, `91` priced rows; `Helium/X` on all 6 domains, `Helium/Min–H` on 5 domains excluding Healthcare; weighted USD/task verified to `8.88e-16` against AA) |
| [antigravity-agent-2.1.csv](antigravity-agent-2.1.csv) | 10 | Refreshed 2026-12-27 native `antigravity-cli` rows from AA Coding Agent Index v2.1 (`Helium` L/M/H/X, `Hydrogen` H/X, `Neon` H/X, `Carbon` H, `Argon` H) with per-component `inputTokens`/`outputTokens` for `FC 2.0`, `SWE-Atlas-QnA`, and `TB v4` |
| [writing-0.10.0.csv](writing-0.10.0.csv) | 61 | Verified 2026-12-27 Gemini writing observations: `HealthBench Professional` (8), `PersonalityBench` (4), `ToneBench` Google family (9), `ModelDial` Chinese (4), `AI Writing Benchmark` (2), `NewsLabs` (2), and `AA-Briefcase` allocated `docx` (16) & `xlsx` (16) |
| [evaluate.py](evaluate.py) | — | Pure Python standard-library offline evaluator: Pareto frontiers, exact 3-tier `v0.11.0.1` IIA + `C/p` minimax-regret replay (`balance`/`quality`/`extra-quality`) across all 15 selectable pairs, sensitivity `alternatives`, non-regression check vs `routing-0.10.0.csv`, and fail-closed cost & routing checks |
| [routing-0.11.0.1.csv](routing-0.11.0.1.csv) | 39 | Active `v0.11.0.1` 3-tier routing table: `00` (`/swarm` `monitor`) + all 38 upstream cases mapped across `balance`, `quality`, and `extra-quality` to the 10-pair adopted Gemini pool (`Helium/L·M·H·X`, `Hydrogen/L·H`, `Neon/L·M·H·X`), with `parent`/`conditional` tree metadata |
| [routing-0.10.0.csv](routing-0.10.0.csv) | 39 | Archived `v0.10.0` 2-tier routing table (`balance`/`quality` frozen baseline) |
| [routing-0.8.1.csv](routing-0.8.1.csv) | 17 | Archived `v0.8.1` Option B routing table |
| [routing-0.8.0.1.csv](routing-0.8.0.1.csv) | 17 | Archived `v0.8.0.1` Option B AA replay baseline |
| [routing-0.8.0.csv](routing-0.8.0.csv) | 17 | Archived `v0.8.0` Gemini 4 routing table (`2026-12-10` snapshot) |
| [routing-0.7.3.csv](routing-0.7.3.csv) | 15 | Archived `v0.7.3` routing table |
| [results/selection-v0.11.0.1.csv](results/selection-v0.11.0.1.csv) | 114 | `v0.11.0.1` task-level IIA + `C/p` replay across all 38 upstream cases × 3 presets (`33 adopt` [`24` invariant], `9 override`, `72 retain`) matching upstream `selection.csv` schema |
| [results/sensitivity-v0.11.0.1.csv](results/sensitivity-v0.11.0.1.csv) | 153 | Per-panel IIA picks across 51 panels × 3 presets (incl. `Industry` 6-domain minimax, `CLI:FC/QA/TB` `cache=0`/`cache=1` minimax, writing panels), `single` comparison, adopted-pool pick, and sensitivity `alternatives` |
| [results/selection-v0.10.0.csv](results/selection-v0.10.0.csv) | 76 | Archived `v0.10.0` 2-tier task-level replay (`20 adopt`, `8 override`, `48 retain`) |
| [results/sensitivity-v0.10.0.csv](results/sensitivity-v0.10.0.csv) | 102 | Archived `v0.10.0` 2-tier sensitivity table |
| [results/comparisons.csv](results/comparisons.csv) | 285 | Observed Pareto frontiers and exact `v_min`/`v_max` preference intervals across all 16 Gemini variants |
| [results/comparisons-no-carbon.csv](results/comparisons-no-carbon.csv) | 231 | Observed Pareto frontiers and exact preference intervals across the 13 Helium + Hydrogen + Neon variants |
| [results/cost-checks.csv](results/cost-checks.csv) | 247 | Verification of reconstructed USD totals & per-task costs against AA reported `evalCost` (`246 match`, `0 mismatch`, `1 unknown`) |
| [results/summary.json](results/summary.json) | — | Input SHA-256 manifest, cost-check summary, `v0.11.0.1` 3-tier IIA selection picks & decision counts, and Pareto frontier lists |

## Recompute Offline

From the repository root:

```sh
python3 benchmarks/evaluate.py
```

The script uses only the Python standard library, performs no network requests, asserts **0 mismatches** on token-to-cost reconstruction against AA's reported `evalCost`, runs the exact upstream 3-tier IIA + `C/p` minimax-regret replay (`balance`, `quality`, `extra-quality`) across all 15 Antigravity-selectable Gemini pairs, asserts fail-closed consistency with `routing-0.11.0.1.csv` (and zero regressions on `balance`/`quality` vs archived `routing-0.10.0.csv`), and writes all outputs under `benchmarks/results/`.

## Upstream 3-Tier IIA + `C/p` Minimax-Regret Model

Within each benchmark or pricing scenario, each candidate pair maximizes:

```text
U(pair) = (q / scale) - k * log2(cost_eff)
```

- **Cost weight `k`**: `0.05` (**Balance**), `0.025` (**Quality**), and `0.0125` (**Extra Quality**) — doubling effective cost requires `+5`, `+2.5`, or `+1.25` normalized score points respectively to break even.
- **Score scales**: `1` for fractions, `100` for percentages/index points, `200` for signed Omniscience net score (`-100..+100`), and `1000` for Elo.
- **Per-pass cost (`C/p`)**: On pass-rate benchmarks (`gdp-pdf`, `mlcr-aa`, `CLI:QA`, `CLI:TB`, `terminalbench-4-1`, `terminal-bench-science`, `hle-diamond`, `critpt-v2`, `frontierphysics`, `vials-aa`), `cost_eff = cost / score` (skipping `score == 0`) so retries are priced proportionally to pass probability; `single` reports the single-attempt pick alongside it.
- **Minimax regret & partial coverage**: Multi-scenario groups (`Industry` across 6 Capability Indexes; `CLI:FC`, `CLI:QA`, `CLI:TB` across `cache=0` and `cache=1`) minimize the maximum regret relative to each scenario's best priced utility. If an incomplete challenger's observed max regret is `<=` the best complete pair's max regret (e.g., `Helium/H` missing Healthcare on Balance `Industry`), the raw signal is reported as `unresolved`.
- **Sensitivity `alternatives`**: Perturbs `k` by `× (0.75, 1.0, 1.25)`, tests Elo scales `(700, 1000, 1250)`, and compares `single` vs `pass` cost basis where applicable.

## Key Empirical Findings (2026-12-27 Snapshot)

1. **10-pair adopted Gemini pool (`Helium/L·M·H·X`, `Hydrogen/L·H`, `Neon/L·M·H·X`) across all 3 presets from 15 evaluated pairs**:
   - **`Helium/L`** earns Balance mechanical reads (`03`) and Balance CritPt v2 research physics (`35`: **74.0% / $0.081 / 44s**, 3× cheaper and 2.5× faster than `Helium/M`).
   - **`Helium/M`** handles `/swarm` `monitor` (`00` across all 3 presets), Balance fixed work (`02`), Quality & Extra Quality `03`/`35` (`78.6% / $0.240 / 109s` CritPt v2 — still winning Extra Quality IIA outright at `k = 0.0125` by `0.0030` over `Carbon/M` `82.3%` at 9.7× cost / 8.6× latency), Balance drafting (`38`: **50.9% / $1.00** docx), and Balance/Quality local edits (`38e`).
   - **`Helium/H`** wins Balance terminal recovery (`56`: **59.6% / $1.13 hot** CLI TB v4; **58.6% / $2.42** II TB 4.1) and handles Quality/Extra Quality fixed work (`02`), image-only reads (`05`), Balance non-terminal recovery (`56o`), and Extra Quality local edits (`38e`: `AI Writing Benchmark 92.8`, `AA-Briefcase 1652.9 Elo`).
   - **`Helium/X`** holds every niche where it genuinely beats `Neon/X` across all 3 tiers: `MLCR-AA` (`14`: **35.56%** overall, `51.4%` accuracy, `64.8%` completeness, `$0.197/task` vs `Neon/X` `31.67%` — winning Balance, Quality, and Extra Quality IIA outright & invariantly) and `AA-Briefcase` editable deliverables (`52`: **1751.4 Elo / $3.10** vs `Neon/X` `1690.7 Elo / $6.69`, lowest PersonalityBench `slop = 1437.8`, highest `naturalSounding = 998.2`), plus Balance `Industry` (`09p`), Balance/Quality `39`, Balance `44`/`48`, Quality `38`/`56o`.
   - **`Hydrogen/L`** & **`Hydrogen/H`** handle voice-led English script writing (`38v`: `ToneBench` `Hydrogen/L` `1682 Elo / $0.052 / 30s` in Balance; `Hydrogen/H` top `1724 Elo / 80.7`, `88.6` AI Writing, halved Omniscience hallucination `8.7%` vs `18.8%` — departed in Quality and **adopted outright & invariantly in Extra Quality**), while `Hydrogen/H` stays retained on Balance/Quality single-path trace (`13`) and reference checks (`18`).
   - **`Neon/L`** takes `12` (`GDP.pdf` checklist synthesis) across **all 3 presets** with the **highest all-pass rate of all 15 Gemini variants (43.6% / $0.175 / 51.8s)** — winning Quality and Extra Quality IIA outright & invariantly, and sitting within `0.0008` utility of `Hydrogen/M` (`41.8%`) in Balance.
   - **`Neon/M`–`H`** cover Balance/Quality evidence (`09`), `HLE-Diamond` (`31h`), Quality `Industry` (`09p`), Quality `44`/`56`, Balance `14c`/`57t`, and Extra Quality bounded work (`13`, `18`, `39`, `64a`) plus Extra Quality drafting (`38`: departs `Carbon/H` → **`Neon/H`** at `59.2% / $4.06` `#1` non-Carbon `briefcase-docx`, `44%` error-free `NewsLabs`, `91.5` Chinese `ModelDial`, `13.9%` Omniscience hal).
   - **`Neon/X`** serves as Quality & Extra Quality coordinator (`01`) and unleashes across **24 of 39 rows in Extra Quality** — winning **9 of 14 evaluated Extra Quality panels directly** (`09p` `#1` across all 6 Capability Indexes, `14c` `67.74%` CLI QA, `30` `5.83%` Harvey LAB-AA, `31h` `71.3%` HLE-Diamond, `44` `43.0%` CLI FC / `58.81%` CLI Index, `73` `1219.1 Elo` AA-3D, `48` `89.25%` AutomationBench with lowest `38` violations, `56` `65.66%` CLI TB ahead of `Carbon/H` `64.65%`, `57t` `71.90%` TB-Science) plus `09`/`31`/`33`/`37`/`44m`/`71`/`56o` (`56.5%` MKA)/`55`/`57`/`58`/`60`/`63`/`64`/`70`.
   - **`Carbon`** still requires **zero default slots across all 3 presets**: `Neon/X` dominates `Carbon/H` on `aa-3d`, `harvey-lab-aa`, `vials-aa`, `tinkerbench-aa`, native `CLI` (including `CLI:TB` `65.66%` vs `64.65%`), `FC 2.0`, `TB-Science`, `AutomationBench`, and all 6 Capability Indexes; on `briefcase-docx` (`38`), Extra Quality departs `Carbon/H` (`$8.16`, `34.1m`, `slop = 1658.4`, lowest `direct = 380.7` & `structured = 934.0`) → `Neon/H`; on `critpt-v2` (`35`), `Helium/M` still wins Extra Quality IIA outright (`Carbon/M` `82.3% / 69.0%` Hard, `4.2%` Omniscience hal, `$2.33–$3.09` / `15.6–20.3m` remains an explicit Extra Quality manual escalation for Hard-tier physics, alongside `Carbon/?` `94.1` on Chinese `ModelDial`).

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

- All 247 cost-input rows verify with **246 exact matches, 0 mismatches, and 1 unknown** (`Carbon/low` on `mlcr-aa`, where AA publishes no `evalCost`).
- Capability Index weighted USD/task values are reconstructed using AA's exact methodology weights and component denominators (`automationbench-aa = 100` unique tasks, `frontierphysics = 54` tasks), verified to `8.88e-16` across 112 upstream rows and `4.44e-16` across all 18 flagship Gemini index rows.
- Unavailable measurements remain blank (never zero-filled). AA API costs are benchmark cost proxies, not Antigravity subscription quota billing.
