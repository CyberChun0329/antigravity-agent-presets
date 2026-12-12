# Benchmark Evidence and Preset Design (Gemini 4)

[简体中文](EVIDENCE.zh-CN.md)

All numbers below come from the **2026-12-10** Artificial Analysis (AA) offline snapshot in [benchmarks/](benchmarks/README.md), covering all **11 Gemini 4 variants** (`Hydrogen` low/medium/high/xhigh, `Neon` low/medium/high/xhigh, `Carbon` low/medium/high), all **6 AA Capability Indexes**, and **AA Coding Agent Index v2.1** (`antigravity-cli`). Every token-to-cost calculation and `v0.8.0` selection replay was independently verified offline (`169/169` exact cost matches, 28 task selection rows, 52 sensitivity rows via `python3 benchmarks/evaluate.py`).

## v0.8.0 Selection Method & Decisions

Aligned with upstream `codex-agent-presets@v0.8.0`, each matched benchmark panel evaluates all **8 non-low Gemini 4 variants** (`Hydrogen/M,H,X`, `Neon/M,H,X`, `Carbon/M,H`, excluding collapsed `low` anchors) by normalizing quality gap `dQ = (Q_H − Q) / (Q_H − Q_L)` and log2 cost gap `dC = log2(C / C_L) / log2(C_H / C_L)`, then minimizing **`dQ² + w × dC²`** (`Balance: w = 1.0`, `Quality: w = 0.5`). Each initial pick is cross-checked against linear loss (`dQ + w × dC`), endpoint leave-one-out sensitivity (`skip_anchor`), guardrail violations, and average per-task time ([selection-v0.8.0.csv](benchmarks/results/selection-v0.8.0.csv) · [sensitivity-v0.8.0.csv](benchmarks/results/sensitivity-v0.8.0.csv)).

- **Mathematical proof of the worker cap**: Across all 8 non-low candidates, **`Neon/xhigh` and `Carbon/medium|high` win 0 of 10 core benchmarks and 0 of 6 AA Capability Indexes** in both Balance and Quality squared-loss replays.
- **Terminal-led recovery split (`routing-0.8.0.csv` row `11`)**: Separating terminal-led environment recovery from non-terminal exploratory workflows reveals that on `Terminal-Bench 4.1`, **`Hydrogen/high` (`56.1%`, `$2.80`, `11.5 min`) strictly dominates our previous Balance default `Neon/medium` (`55.1%`, `$2.92`, `10.4 min`)** and wins Balance squared/linear loss outright (`0.166` / `0.575`). Balance therefore switches terminal-led recovery to **`Hydrogen/high`**, while Quality keeps **`Neon/high`** (`63.6%`, `$4.92`, `18.6 min`, +7.6 pp, winning linear Quality & `skip_anchor`).
- **Guardrail-checked operations & error-bound science (`rows 08 & 14`)**: On `AutomationBench Strict`, `Neon/medium` wins squared loss (`53.6%`, `$0.60`, `191` violations), while Quality keeps `Neon/high` (`55.3%`, `$0.94`, `5.2 min`) because it wins linear Quality and achieves the **lowest guardrail violation count** across all 11 variants (`173` events, `0.263/task`, vs `177` for `Neon/xhigh`). On `Terminal-Bench Science`, Balance uses `Neon/medium` (`54.8%`, `$4.93`, `$9.00/pass`) and escalates to `Neon/high` (`65.7%`, `$10.15`, +11.0 pp) when numerical error bounds or stability govern acceptance.
- **Settled writing/editing (`row 05`) & honest data gaps**: Settled wording/copy-editing routes to `Hydrogen/high` across both profiles (winning Balance squared/linear on `AA-Briefcase`, `$1.73`, `10.3 min`). Codex-only `v0.8.0` splits lacking per-effort Gemini 4 data (`SWE-Atlas-QnA`, `Vals Migration`, `MMMU-Pro`) are **not** extrapolated; multi-path repository Q&A stays with reconstruction until per-effort Gemini 4 rows are published on AA.

## Official API Pricing & Speed Baseline

| Family | Input ($/1M) | Output ($/1M) | Cache Read ($/1M) | Context Window |
| --- | ---: | ---: | ---: | ---: |
| `gemini-4-hydrogen` | $1.50 | $7.50 | $0.075 | 1,000,000 |
| `gemini-4-neon` | $3.00 | $15.00 | $0.150 | 1,000,000 |
| `gemini-4-carbon` | $4.00 | $20.00 | $0.200 | 1,000,000 |

Neon's list price is only **2×** Hydrogen's (and 25% cheaper than Carbon's). Because Neon solves tasks with substantially fewer reasoning tokens than `Hydrogen/xhigh`, **`Neon/medium` frequently costs the same as or less than `Hydrogen/high` per task while scoring materially higher**.

## Four Empirical Pillars Driving the Presets

### 1. Why `Hydrogen/xhigh` is Excluded Across Both Profiles
On **8 of 10** core benchmarks and **6 of 6** AA Capability Indexes, `Hydrogen/xhigh` lies strictly **off the Pareto frontier**:
- **AA Intelligence Index v5**: `Neon/medium` scores **54.91** at **$1.90/task** vs `Hydrogen/xhigh` **54.07** at **$3.16/task** (`Neon/medium` is higher quality AND 40% cheaper).
- **Terminal-Bench 4.1**: Even `Hydrogen/high` (**56.1%**, $2.80) beats `Hydrogen/xhigh` (**55.1%**, $3.66).
- **GDP.pdf All-Pass**: `Hydrogen/medium` (**32.8%**, $0.17) and `Hydrogen/high` (**30.0%**, $0.20) both beat `Hydrogen/xhigh` (**27.6%**, $0.44).
- **MLCR Overall**: `Hydrogen/high` (**27.2%**, $0.099) beats `Hydrogen/xhigh` (**21.1%**, $0.19) by +6.1 pp at half the cost.
- **Terminal-Bench Science**: `Neon/medium` (**54.8%**, $4.93) beats `Hydrogen/xhigh` (**49.5%**, $8.30) by +5.3 pp at 41% lower cost.
- **HLE-Diamond**: `Neon/medium` (**63.6%**, $0.28) beats `Hydrogen/xhigh` (**58.8%**, $1.29) by +4.8 pp at 4.6× lower cost.
- **Omniscience**: `Neon/medium` (**51.10**, $0.019) beats `Hydrogen/xhigh` (**46.27**, $0.17) by +4.83 pts at 8.8× lower cost.

This also explains why avoiding `invoke_subagent(Model: "pro")` (which Antigravity currently maps to `gemini-4-hydrogen-tiered-xhigh`) is critical in non-swarm sessions.

### 2. Why `Carbon` is Excluded from Routine Routing
Pulling all three `Carbon` variants (`low`, `medium`, `high`) proves that **`Neon` strictly dominates `Carbon` across software engineering and general agentic workloads**:
- **AA Capability Indexes**: `Carbon` appears on **0 of 6** industry Pareto frontiers (`Finance`, `Strategy & Ops`, `Legal`, `Healthcare`, `Engineering`, `Economics`).
- **FrontierCode 2.0**: `Neon/high` (**43.3%**, $4.91) beats `Carbon/high` (**40.6%**, $12.02) by +2.7 pp at 41% of the cost.
- **Terminal-Bench Science**: `Neon/high` (**65.7%**, $10.15) beats `Carbon/high` (**64.8%**, $19.97) at half the cost; `Neon/xhigh` reaches **70.0%** ($18.38).
- **AutomationBench Strict & Violations**: `Neon/high` ties `Carbon/high` on strict pass (**55.3%**) with fewer guardrail violations (**0.263** vs **0.309/task**) at half the cost (**$0.94** vs **$1.89**).
- **MLCR & GDP.pdf**: `Neon/high` scores **28.9%** / **33.4%** vs `Carbon/high` **19.4%** / **28.4%**.
- **AA Coding Agent Index v2.1 (`antigravity-cli`)**: `Neon/xhigh` beats `Carbon/high` on all three sub-benchmarks — **58.64%** (`SWE-Atlas-QnA` 67.7%, `Terminal-Bench 4.1` 65.2%, `FrontierCode 2.0` 43.0%) at **$6.86/task** and **1,829 s**, versus `Carbon/high` **55.47%** (63.7% / 64.6% / 38.0%) at **$9.75/task** and **2,015 s**.
- **Single narrow exception (manual niche option)**: On **CritPt v2 / Hard** (offline research physics), `Carbon/medium` achieves **82.3% / 69.0%** ($2.33 / $3.09), tying `Carbon/high` at 23% lower cost and beating `Neon`. Rather than adding a whole profile for one niche benchmark, users running CritPt-like physics tasks can select `Carbon/medium` manually.

### 3. Why `Neon/high` is the Worker Sweet Spot (and `quality` Caps Workers at `Neon/high`)
Moving a worker from `Neon/high` to `Neon/xhigh` carries sharp diminishing returns and two concrete regressions:
- **FrontierCode 2.0**: +1.1 pp (43.3% → 44.4%), cost **1.76×** ($4.91 → $8.65).
- **Terminal-Bench 4.1**: +1.5 pp (63.6% → 65.2%), cost **1.36×** ($4.92 → $6.70).
- **AutomationBench**: +1.4 pp strict pass (55.3% → 56.6%), cost **1.55×** ($0.94 → $1.45), while guardrail violations **increase** from **0.263** to **0.269/task**.
- **GDP.pdf**: **Regresses -5.4 pp** (33.4% → 28.0%) while costing **1.87×** ($0.47 → $0.87).
- **Omniscience**: +1.0 pt (53.77 → 54.77), cost **8.3×** ($0.047 → $0.395).

Accordingly, both `balance` and `quality` cap `/swarm` workers at `Neon/high` (keeping the primary/coordinator on `Neon/xhigh` in `quality` and `Neon/high` or `Neon/xhigh` in `balance`), eliminating the need for separate `economy` or `extra-quality` profiles.

### 4. Exact Role Split Among the Four Worker Pareto Winners
- **`Hydrogen/medium`**: Ultra-cheap watchdog (`monitor`), literal lookup (`scout`), and low-budget supplied-text Q&A (`GDP.pdf` **32.8%**, $0.17).
- **`Hydrogen/high`**: Best low-cost terminal, recovery (Balance), settled editing, and verification gate (`Terminal-Bench 4.1` **56.1%**, $2.80, `11.5 min` — strictly dominates both `Hydrogen/xhigh` and `Neon/medium`!) and low-cost MLCR (**27.2%**, $0.099, `0.4 min`).
- **`Neon/medium`**: High-efficiency mid-tier workhorse — strictly dominates `Hydrogen/high` on FrontierCode 2.0 (**36.9%**, $2.42 vs 36.3%, $2.58), TB-Science (**54.8%**, $4.93 vs 41.4%, $5.27), HLE-Diamond (**63.6%**, $0.28 vs 54.9%, $0.37), and Omniscience (**51.1**, $0.019).
- **`Neon/high`**: Primary complex worker — FrontierCode 2.0 (**43.3%**, $4.91), Terminal-Bench 4.1 (**63.6%**, $4.92), lowest AutomationBench guardrail violations (**0.263/task**), peak GDP.pdf (**33.4%**, $0.47), and AA-Briefcase (**1631.4 Elo**, 58.2% rubric pass).

## Antigravity Runtime Caveats
- AA costs reflect API token rates under AA's harness, not Antigravity subscription quotas; relative token/cost ratios across effort levels remain informative for latency and quota burn.
- `antigravity-cli` rows on AA Coding Agent Index v2.1 currently cover default efforts (`Neon/xhigh`, `Hydrogen/xhigh`, `Carbon/high`, `Argon/high`); non-default Antigravity CLI efforts are not yet published.
- In standard `invoke_subagent`, Antigravity's coarse enum (`flash` / `pro` / `inherit`) cannot directly select `Neon/medium` or `Neon/high` when the primary runs `Neon/xhigh` — use `/swarm` whenever fine-grained worker pinning matters.
