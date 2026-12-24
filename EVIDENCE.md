# Benchmark Evidence and Preset Design (Gemini 4 / Helium)

[简体中文](EVIDENCE.zh-CN.md)

All numbers below come from the refreshed **2026-12-19** Artificial Analysis (AA) like-for-like snapshot in [benchmarks/](benchmarks/README.md), covering **16 Gemini variants** (`Helium` minimal/low/medium/high/xhigh, `Hydrogen` low/medium/high/xhigh, `Neon` low/medium/high/xhigh, `Carbon` low/medium/high), **AutomationBench v1.5** (`300` tasks), refreshed **`gdp-pdf`** scoring, and **AA Coding Agent Index v2.1** (`10` native `antigravity-cli` rows). Every selection replay keeps upstream `codex-agent-presets@v0.8.0`'s normalized squared-loss framework (`dQ² + w × dC²`, Balance `w = 1.0`, Quality `w = 0.5`) paired with linear cross-checks, `skip_anchor` sensitivity, guardrail violations, and per-task time ([selection-v0.8.0.1.csv](benchmarks/results/selection-v0.8.0.1.csv) · [sensitivity-v0.8.0.1.csv](benchmarks/results/sensitivity-v0.8.0.1.csv)).

> [!NOTE]
> The 2026-12-19 snapshot updates `AutomationBench` from 657 tasks to **v1.5 (300 tasks)** and refreshes `gdp-pdf` scores across all families; comparisons below are strictly within this single like-for-like snapshot rather than mixed with 2026-12-10 numbers.

## Official API Pricing & Output Efficiency

| Family | Input ($/1M) | Output ($/1M) | Cache Read ($/1M) | Context Window |
| --- | ---: | ---: | ---: | ---: |
| `gemini-helium` | $1.50 | $7.50 | $0.075 | 1,000,000 |
| `gemini-4-hydrogen` | $1.50 | $7.50 | $0.075 | 1,000,000 |
| `gemini-4-neon` | $3.00 | $15.00 | $0.150 | 1,000,000 |
| `gemini-4-carbon` | $4.00 | $20.00 | $0.200 | 1,000,000 |

Gemini Helium (released `2026-12-18`; Antigravity IDE/UI defaults to `High` thinking, while AA's bare `gemini-helium` default slug maps to `Xhigh`, matching `Hydrogen/xhigh` and `Neon/xhigh`) shares Hydrogen's exact list pricing (`$1.50 / $7.50 / $0.075` per 1M). On coding and CLI workloads it cuts output tokens sharply (`Antigravity CLI`: `Helium/H` `57.9k` vs `Hydrogen/H` `92.8k` = **-38%**, `Helium/X` `82.9k` vs `Hydrogen/X` `199.1k` = **-58%**; `FrontierCode 2.0`: `Helium/X` **-33.8%** output cost) and runs up to **2.0× faster** (`FrontierCode 2.0` `6.9m` vs `13.8m`; `HLE-Diamond` `Helium/H` `1.8m` vs `3.6m`). It uses *more* output tokens than Hydrogen on `GDP.pdf`, `AA-Briefcase`, and `Omniscience` at `High`/`Xhigh` (`6.90M` vs `5.52M`; `88.12M` vs `63.23M`), whereas `Helium/M` (`1.59M`) uses less than half of `Hydrogen/M` (`3.39M`) — reinforcing why Option B avoids blind 1:1 replacement.

## Why Option B (6-Tier Worker Pool) — Not Blind 1:1 Replacement

Option B keeps **`Helium/M`**, **`Helium/H`**, **`Helium/X`**, **`Hydrogen/H`**, **`Neon/M`**, and **`Neon/H`**, excluding `Minimal`, `Low`, `Hydrogen/M`, `Hydrogen/X`, `Neon/X` (coordinator-only), and `Carbon` (manual CritPt niche option). Three non-obvious empirical findings drive the split:

### 1. `Helium/M` Drops Sharply on Coding — Restrict to Non-Coding Low-Cost Lanes
- **FrontierCode 2.0**: `Helium/M` **23.8%** (`$1.32`, `1.9m`) trails `Hydrogen/M` **31.5%** (`$0.96`, `3.5m`) by **-7.8 pp**.
- **Antigravity CLI v2.1**: `Helium/M` averages **33.79%** (`FC` `23.8%`, `QA` `30.6%`, `TB` `47.0%`, `$0.63`, `500 s`).
- **Where `Helium/M` wins**: Stall `monitor` (`01`), literal lookup/field mapping (`02`), settled writing (`05`, `AA-Briefcase` **1518.1 Elo** / `1750` pres / `$0.92` / `5.3m` vs `Hydrogen/M` `1295.0 Elo`), Balance `GDP.pdf` (`03`, **42.0%** / `$0.16` / `0.7m`), and `CritPt v2` / `Hard` (`16`, **78.6%** / `$0.24` / `1.6m` and **62.5%** / `$0.30` / `1.9m`, beating `Hydrogen/M`).

### 2. `Helium/Xhigh` Is No Longer Dominated (Unlike `Hydrogen/Xhigh`)
- **FrontierCode 2.0 (`07`)**: `Helium/X` hits **40.2%** (`$3.32`, `6.9m`, **2.0× faster** & cheaper than `Hydrogen/X` `39.0%` / `$4.47` / `13.8m`). On native `Antigravity CLI v2.1`, `Helium/X` reaches **39.7%** (`$0.95` at 100% cache hit; `$1.75` avg across the CLI index, `800 s`).
- **AutomationBench v1.5 (300 tasks, `08`)**: `Helium/H` (**80.5%**, `$0.20`, `1.8m`, `102` violations) wins Balance; `Helium/X` (**85.2%**, `$0.32`, `2.9m`, **`49` violations / `0.163/task`**) wins Quality — **29% fewer violations** than `Neon/H` (`69` / `0.230/task`) at 64% of the cost (`Neon/H` reaches `87.3%` at `$0.50`, retained only as escalation when maximum completion overrides cost).
- **AA-Briefcase & MKA (`12`)**: `Helium/X` hits **`1752.8 Elo`** (`1884` pres, `60.1%` rubric, **`$3.10`**, `15.8m`), **beating `Neon/X` (`1692.5 Elo`, `$6.69`) by +60 Elo at 46% of the cost**, and reaches **`53.8%`** (`$2.11`, `8.1m`) on `MKA` (`Helium/H` hits `1652.5 Elo` / `$2.08` for Balance).
- **Terminal-Bench 4.1 (`06`, `11`)**: `Helium/H` hits **58.1%** (`$2.45`, `7.3m`) — beating `Hydrogen/H` (`56.1%`, `$2.80`, `10.8m`) and `Neon/M` (`55.1%`, `$2.92`, `8.8m`) — and ties `Hydrogen/H` on native CLI (`59.1%`, `$1.13` cache=1 / `$1.27` CLI avg).

### 3. Helium's Two Measured Weaknesses Retain `Hydrogen/H` and `Neon/M–H`
- **Read-only repo Q&A (`SWE-Atlas-QnA`, `04` & `10`)**: On native `Antigravity CLI v2.1`, `Helium/H` (**46.0%**) and `Helium/X` (**50.8%**) trail **`Hydrogen/H` (`54.6%`)** by **-8.6 pp / -3.8 pp**, while `Neon/H` reaches **59.4%** (`Neon/X` **67.7%**). Option B therefore retains `Hydrogen/H` for single-path trace / fixed-reference review (`04`) and optional Balance pure read-only repo Q&A (`10`).
- **Knowledge hallucination & `GDP.pdf` mid/high regression (`03` & `09`)**: On `Omniscience`, Helium hallucinates **15.8–19.9%** (`Helium/M` `43.5` / `19.9%`, `Helium/H` `46.5` / `15.8%`, `Helium/X` `48.0` / `18.1%`) vs **`Hydrogen/H` `8.7%`** (`43.7`) and **`Neon/H` `13.9%`** (`53.8`, `$0.047`; `Neon/M` `51.1` / `16.2%` / `$0.019`). On refreshed `GDP.pdf`, `Helium/H` (**36.4%**) and `Helium/X` (**37.4%**) regress **-5.6 pp / -4.6 pp** vs `Helium/M` (`42.0%`), so Quality routes `03` to **`Neon/M` (`43.2%`, `$0.35`, `1.7m`)**.
- **Where `Neon/M–H` remain decisive (`13`, `14`, `15`, `17`)**:
  - **Cross-component E2E (`13`)**: `Neon/H` leads II `FC2.0` (**43.3%**, `$4.91`) and native CLI (**55.16%**, `FC` `41.4%`, `TB` `64.6%`, `$4.10`).
  - **Scientific computing (`14`)**: `TB-Science` `Neon/M` (**54.8%**, `$4.93`, `16.1m`) and `Neon/H` (**65.7%**, `$10.15`, `28.2m`) beat `Helium/H` (`50.0%`, `$6.09`) and `Helium/X` (`59.0%`, `$10.83`).
  - **Hard fixed-answer QA (`15`)**: On `HLE-Diamond`, `Neon/H` (**68.4%**, `$0.74`, `5.7m`) strictly dominates `Helium/X` (`64.7%`, `$1.35`), while `Neon/M` (**63.6%**, `$0.28`, `2.3m`) adds **+6.5 pp** over Pareto-frontier `Helium/H` (`57.1%`, `$0.23`) for `+$0.05` and wins Balance (`Neon/H` wins Quality).
  - **Proofs, derivations & counterexamples (`17`, `v0.8.1`)**: Step down effort only when key steps are clear (`Neon/M` in Balance, `Neon/H` in Quality); when a key inference or construction is missing, keep `Neon/H` (Balance) or primary `Neon/X` (Quality). Running a fixed checker alone is prescribed work (`06`, `Helium/H`). AA observations do not separate known-step proofs from novel-construction proofs.
- **`Carbon` & `Neon/X` worker cap**: `Carbon` still loses across SE/agentic tasks (`FC2.0` `40.6%`/`$12.02`, `AutomationBench v1.5` `77.5%`/`144` violations, CLI `55.47%`/`$9.75`); `Carbon/M` (`82.3% / 69.0%` on `CritPt v2 / Hard`) remains a manual niche option. `Neon/X` remains coordinator-only.

## Antigravity CLI v2.1 (All 10 Native Rows, `2026-12-19`)

| Model | Default | Index | `FC 2.0` | `SWE-Atlas-QnA` | `TB v4` | Avg Cost | Avg Time | Out Tok |
| --- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `Gemini 4 Neon (Xhigh)` | Yes | **58.64%** | 43.0% | 67.7% | 65.2% | $6.86 | 1,829 s | 125.6k |
| `Gemini 4 Carbon (High)` | No | 55.47% | 38.0% | 63.7% | 64.6% | $9.75 | 2,015 s | 120.5k |
| `Gemini 4 Neon (High)` | No | 55.16% | 41.4% | 59.4% | 64.6% | $4.10 | 1,406 s | 79.9k |
| `Gemini 4 Hydrogen (Xhigh)` | Yes | 52.32% | 36.6% | 60.2% | 60.1% | $4.45 | 1,926 s | 199.1k |
| `Gemini 4 Hydrogen (High)` | No | 50.41% | 37.6% | **54.6%** | 59.1% | $2.24 | 1,186 s | 92.8k |
| `Gemini Helium (Xhigh)` | Yes | 49.69% | **39.7%** | 50.8% | 58.6% | $1.75 | **800 s** | 82.9k |
| `Gemini Helium (High)` | No | 46.71% | 35.1% | 46.0% | **59.1%** | $1.27 | **803 s** | 57.9k |
| `Gemini 4 Argon (High)` | No | 45.50% | 24.8% | 55.1% | 56.6% | $9.46 | 2,264 s | 126.9k |
| `Gemini Helium (Medium)` | No | 33.79% | 23.8% | 30.6% | 47.0% | $0.63 | 500 s | 29.5k |
| `Gemini Helium (Low)` | No | 13.77% | 8.6% | 19.1% | 13.6% | $0.22 | 232 s | 11.6k |

## Antigravity Runtime Caveats
- AA costs reflect API token rates under AA's harness, not Antigravity subscription quotas; relative token, time, and cost ratios remain informative for quota burn and latency.
- Live verification on `2026-12-21` confirmed all 6 Option B `invoke_subagent` exact display-name strings (`"Gemini Helium (Medium)"`, `"Gemini Helium (High)"`, `"Gemini Helium (XHigh)"`, `"Gemini Hydrogen (High)"`, `"Gemini Neon (Medium)"`, `"Gemini Neon (High)"`) resolve 1:1 identically to their `/swarm` slugs (`gemini-helium-medium`, `gemini-helium-high`, `gemini-helium-xhigh`, `gemini-4-hydrogen-high`, `gemini-4-neon-medium`, `gemini-4-neon-high`); always pin these exact display names rather than untiered generic aliases.
- Use `/swarm` whenever multi-slice parallelism, workspace isolation, or independent blind review is warranted.
