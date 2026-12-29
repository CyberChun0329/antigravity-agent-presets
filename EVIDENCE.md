# Benchmark evidence and preset selection (Gemini 4 / Helium)

[简体中文](EVIDENCE.zh-CN.md)

Balance, Quality, and Extra Quality share all 38 cases (plus row `00` for `/swarm` stall `monitor`), including fallback rows and narrower conditions. Start with the deliverable and the check that determines acceptance. Apply a narrower condition when its requirements are clear. Keep interdependent decisions and checks with one owner. The routing table gives the adopted defaults. [Routing table](benchmarks/routing-0.11.0.1.csv) · [Benchmark guide](benchmarks/README.md)

The **2026-12-27** snapshot covers 16 Gemini variants across **Helium**, **Hydrogen**, **Neon**, and **Carbon** under AA **Intelligence Index v5.1**, **AutomationBench v1.5** (`300` runs across `100` unique tasks), live **6 AA Capability Indexes** (`92` scored rows), refreshed **10 native `antigravity-cli` rows** (`Coding Agent Index v2.1`), and **61** verified writing observations. The evaluator compares all **15 Antigravity-selectable pairs** (excluding only unavailable `Helium/minimal`; no arbitrary `Low` or `Carbon` ban) across all **3 presets** and adopts **10 pairs** (`Helium/L·M·H·X`, `Hydrogen/L·H`, `Neon/L·M·H·X`, zero `Carbon` defaults). L, M, H, and X stand for Low, Medium, High, and Xhigh. [Observations](benchmarks/data/observations.csv) · [Writing observations](benchmarks/writing-0.10.0.csv)

## Official API pricing

| Family | Input ($/1M) | Output ($/1M) | Cache Read ($/1M) | Context Window |
| --- | ---: | ---: | ---: | ---: |
| `gemini-helium` | $1.50 | $7.50 | $0.075 | 1,000,000 |
| `gemini-4-hydrogen` | $1.50 | $7.50 | $0.075 | 1,000,000 |
| `gemini-4-neon` | $3.00 | $15.00 | $0.150 | 1,000,000 |
| `gemini-4-carbon` | $4.00 | $20.00 | $0.200 | 1,000,000 |

## From measurements to defaults

On a matched evaluation, divide the observed score by its scale and subtract a cost term: `U(pair) = (score / scale) - k × log₂(cost_eff)`. A doubling in effective cost therefore requires **5** normalized score points in Balance (`k = 0.05`), **2.5** in Quality (`k = 0.025`), and **1.25** in Extra Quality (`k = 0.0125`) to break even. The score scales are `1` for fractions, `100` for percentages and index points, `200` for signed Omniscience net scores, and `1,000` for Elo. On pass-rate benchmarks (`gdp-pdf`, `mlcr-aa`, `CLI:QA`, `CLI:TB`, `terminalbench-4-1`, `terminal-bench-science`, `hle-diamond`, `critpt-v2`, `frontierphysics`, `vials-aa`), `cost_eff = cost / score` (skipping `score == 0`) alongside a `single` per-attempt reference.

For multi-scenario groups, measure the regret from each scenario's best priced utility and minimize the maximum gap across scenarios. The native `antigravity-cli` components (`CLI:FC`, `CLI:QA`, `CLI:TB`) minimize max regret across `cache=0` (cold input) and `cache=1` (cached read) pricing. The industry comparison (`Industry`) minimizes max regret across all six AA Capability Indexes. If a partially measured pair's observed max regret is no greater than the best complete pair's max regret, the raw signal is marked `unresolved`. [Benchmark guide](benchmarks/README.md) · [Offline evaluator](benchmarks/evaluate.py)

Across **114** case and preset combinations (`38 × 3`), the review used a direct, related, or review evaluation for **42**: it adopted the initial choice for **33** and departed from it for **9**. The other **72** retained context defaults because the available evidence was too indirect. Per tier: Balance (`14` evaluated: `10` adopted [`7` invariant], `4` departed, `24` retained), Quality (`14` evaluated: `10` adopted [`7` invariant], `4` departed, `24` retained), and Extra Quality (`14` evaluated: `13` adopted [`10` invariant], `1` departed, `24` retained). Overall, **24** of the 33 adopted initial choices held invariant across all tested perturbations (`k × (0.75, 1, 1.25)`, Elo scales `(700, 1000, 1250)`, and `single` vs `pass` cost basis). That count measures sensitivity to scoring assumptions; applicability still depends on how closely each evaluation matches the real deliverable. [Selection replay](benchmarks/results/selection-v0.11.0.1.csv) · [Sensitivity table](benchmarks/results/sensitivity-v0.11.0.1.csv)

## Nine departures from the initial choices

| Case and preset | Initial → adopted | Reason |
| --- | --- | --- |
| Combined professional judgment (`09p`), Balance | `unresolved` → `Helium/X` | `Helium/H` lacks Healthcare, triggering partial-coverage `unresolved` (`0.0155` max regret on 5 domains). Among all 11 complete 6-domain pairs, `Helium/X` has the lowest max regret (`0.0246`), leading Finance (`64.16`), Strategy (`66.35`), and Healthcare (`59.40`) at roughly half the cost of `Neon/X` (`74%–92%` of `Neon/H`: Finance `$1.35`, Strategy `$1.37`, Healthcare `$1.17`). Escalate to `Neon/H` when Legal or Engineering non-hallucination governs. |
| Combined professional judgment (`09p`), Quality | `Neon/X` → `Neon/H` | `Neon/H` is the #2 complete 6-domain pair (`0.0126` vs `0.0079` max regret), leads Legal (`64.36`), and cuts weighted task cost and latency roughly 43% (`$1.58` vs `$2.74` Finance, `$3.35` vs `$5.88` Engineering). *(Extra Quality adopts `Neon/X` outright & invariantly: `#1` across all 6 domains — Finance `65.93`, Strategy `68.47`, Legal `65.65`, Healthcare `61.90`, Engineering `63.55`, Economics `63.88`.)* |
| Checklist across supplied records (`12`), Balance | `Hydrogen/M` → `Neon/L` | On `gdp-pdf` (`C/p`), `Neon/L` is within `0.0008` utility of `Hydrogen/M` (inside `±25%` sensitivity), achieves the highest full-pass rate of all 15 Gemini variants (`43.6%` at `$0.175` / `51.8 s` vs `41.8%` at `$0.129` / `50.0 s`), and avoids a single-use `Hydrogen/M` tier. *(Quality and Extra Quality adopt `Neon/L` outright & invariantly.)* |
| Interacting paths from code alone (`14c`), Balance | `Neon/X` → `Neon/H` | On native `CLI:QA` (`C/p`, `cache=0/1`), `Neon/H` (`59.68%`) is #2 behind `Neon/X` (`67.74%`), cutting hot cost **43%** (`$1.39` vs `$2.44`), cold cost **47%** (`$15.97` vs `$30.12`), and wall time by **7.2 min** (`1,398 s` vs `1,829 s`). *(Quality and Extra Quality adopt `Neon/X`.)* |
| Drafting and substantive rewriting (`38`), Quality | `Carbon/H` → `Helium/X` | On `briefcase-docx`, `Carbon/H` (`63.3%` / `$8.16`, `34.1 m`, PersonalityBench `slop = 1658.4`) is replaced by `Helium/X` (`58.0%` / `$3.00`, ~2× faster, `#1 AA-Briefcase` `1751.4 Elo`, lowest `slop = 1437.8`, highest `naturalSounding = 998.2`). Escalate Quality to `Neon/H` (`59.2%` docx, `44%` error-free `NewsLabs`, `91.5` `ModelDial`) when strict citation/format constraints govern. |
| Drafting and substantive rewriting (`38`), Extra Quality | `Carbon/H` → `Neon/H` | On `briefcase-docx`, `Carbon/H` (`63.3%` / `$8.16`, `34.1 m`, `AA-Briefcase` overall `1610.6 Elo`, PersonalityBench high `slop = 1658.4` and lowest `direct = 380.7`, `structured = 934.0`, `informationDense = 1342.8`, `answerFirst = 772.4`) is replaced by `Neon/H` (`59.2%` / `$4.06`, `18.3 m`, `#1` non-Carbon `briefcase-docx` score & Extra Quality IIA utility `mr = 0.0288` vs `Helium/X` `0.0352`, `44%` error-free `NewsLabs`, `91.5` Chinese `ModelDial`, `13.9%` Omniscience hal). Use `Helium/X` (`1751.4 Elo`, lowest `slop = 1437.8`, highest `naturalSounding = 998.2`) when natural low-slop prose outweighs strict citation/format constraints. |
| Style-led or narrative writing (`38v`), Quality | `Hydrogen/L` → `Hydrogen/H` | On `ToneBench`, `Hydrogen/H` sits within `0.0064` Quality IIA regret of `Hydrogen/L` (inside `alternatives`), delivers the top Gemini Elo (`1724` vs `1682`) and score (`80.7` vs `80.5`), scores `88.6` on AI Writing Benchmark, and halves Omniscience hallucination (`8.7%` vs `18.8%`) for fact fidelity. *(Extra Quality adopts `Hydrogen/H` outright & invariantly.)* |
| Integration and end-to-end behavior (`44`), Quality | `Helium/X` → `Neon/H` | On `CLI:FC` alone `Helium/X` leads IIA (`39.68%` / `$0.95` hot), but `Neon/H` wins standalone `frontiercode-2-0` Quality (`43.28%` vs `40.16%`) and leads `CLI:Index` (`55.25%` vs `50.12%`), `CLI:QA` (`59.68%`), and `CLI:TB` (`64.65%`) when E2E spans repository exploration, edits, and terminal checks. *(Extra Quality adopts `Neon/X` outright: `43.0%` CLI FC, `44.41%` standalone FC 2.0, `58.81%` CLI Index.)* |
| Scientific workflow with terminal validation (`57t`), Balance | `Neon/X` → `Neon/H` | On `terminal-bench-science` (`C/p`), `Neon/H` (`65.71%` / `$9.98` / `28.0 m`, #2 Balance IIA) cuts cost **46%** and wait time by **12.2 min** vs `Neon/X` (`71.90%` / `$18.54` / `40.2 m`). *(Quality and Extra Quality adopt `Neon/X`.)* |

Notable direct adoptions worth highlighting across all 3 tiers:
- **`MLCR-AA` (`14`)**: newly published `Helium/X` wins Balance, Quality, and Extra Quality outright & invariantly (`35.56%` overall, `51.40%` accuracy, `64.80%` completeness, `$0.197/task` vs `Neon/X` `31.67%`).
- **`Harvey LAB-AA` (`30`) & `AA-3D` (`73`)**: `Neon/X` strictly dominates `Carbon/H` on both (`30`: `5.83%`, `$7.57`, `1,421 s` vs `3.89%`, `$9.10`, `1,904 s`; `73`: `1219.1 Elo`, `$7.96`, `1,776 s` vs `1174.2 Elo`, `$8.81`, `2,389 s`).
- **`AutomationBench v1.5` (`48`)**: `Neon/X` posts the lowest guardrail violations (`89.25%`, `$0.78`, `38` violations / `0.127/task`; adopted in Quality & invariant in Extra Quality); Balance uses `Helium/X` (`85.19%`, `$0.32`, `49` violations / `0.163/task`).
- **`CLI:TB` (`56`) vs `terminalbench-4-1`**: on native `CLI:TB`, Extra Quality directly adopts `Neon/X` (`65.66%` / `$4.38` hot / `1,829 s`), beating `Carbon/H` on score, hot cost, and speed (`64.65%` / `$5.73` hot / `2,015 s`) even though `Carbon/H` edges standalone `terminalbench-4-1` (`66.7%` / `$10.04` / `34.5 m` vs `Neon/X` `65.2%` / `$6.70` / `22.0 m`).
- **`CritPt v2` (`35`)**: Balance adopts `Helium/L` (`74.0%`, `$0.081`, `43.8 s`); Quality **and Extra Quality** adopt `Helium/M` outright (`78.6%`, `$0.240`, `108.7 s`, `62.5%` Hard — beating `Carbon/M` `82.3% / 69.0%` Hard by `0.0030` Extra Quality IIA utility because `Carbon/M` costs `9.7×` at `$2.33` and runs `8.6×` slower at `935 s`). `Carbon/M` (`4.2%` Omniscience hal, winner on `critpt-v2-hard` at `$3.09` / `1,218 s`) remains an explicit Extra Quality manual escalation for Hard-tier physics.
- **`MKA` (`56o`)**: Extra Quality keeps `Neon/X` on the `context` row, where `Neon/X` leads the `mka` panel outright (`56.5%` / `$5.36` vs `Carbon/H` `54.3%` / `$6.29`, `alternatives = Neon/X`).

**`Carbon` requires zero default slots across all 3 presets.**

## Writing and editing

| Deliverable | Balance · Quality · Extra Quality | Evidence |
| --- | --- | --- |
| Local edits and proofreading while preserving the author's wording (`38e`) | `Helium/M` · `Helium/M` · `Helium/H` | Context retain pending a same-text fidelity comparison across efforts (`AI Writing Benchmark` `Helium/H` `92.8`, `AA-Briefcase` `1652.9 Elo` vs `Helium/M` `1517.9 Elo` / `$0.92`, Omniscience hal `15.8%` vs `19.9%`). Compare edits against the source. |
| Drafting or substantive rewriting from settled material (`38`) | `Helium/M` · `Helium/X` · `Neon/H` | On `AA-Briefcase` `docx` (17 tasks, allocated USD), `Helium/M` hits `50.9%` / `$1.00`; `Helium/X` hits `58.0%` / `$3.00` with `#1` overall `AA-Briefcase` (`1751.4 Elo`), lowest `PersonalityBench` `slop` (`1437.8`), and highest `naturalSounding` (`998.2`); `Neon/H` hits `59.2%` / `$4.06` (`#1` non-Carbon `docx`, `44%` error-free `NewsLabs`, `91.5` `ModelDial`). |
| Style-led or narrative writing where voice determines acceptance (`38v`) | `Hydrogen/L` · `Hydrogen/H` · `Hydrogen/H` | On `ToneBench` (Google family, 9 Gemini 4 pairs; English scripts), `Hydrogen/L` scores `1682 Elo` / `80.5` (`$0.052` / `30 s`, top style `75.5` and clarity `79.7`); `Hydrogen/H` leads at `1724 Elo` / `80.7` (`$0.199` / `120 s`), `88.6` AI Writing, and `8.7%` Omniscience hallucination. |
| Simultaneous structural, citation, and format requirements | Quality may use `Neon/H` *(Extra Quality default)* | On `NewsLabs`, `Neon/H` reaches `44%` error-free stories (`$0.272` / `98.9 s`), `59.2%` on `briefcase-docx`, and `91.5` (`narrative 100`) on Chinese `ModelDial`. |

Chinese-language `ModelDial` scores (`Carbon/?` `94.1`, `Neon/?` `91.5`, `Helium/?` `88.3`, `Hydrogen/?` `78.8`) have **unspecified effort levels** and serve as supporting evidence only (for Chinese narrative prose, consider `Neon/H` or `Helium/H`; `Carbon/?` remains manual-only). `HealthBench Professional` writing slices (`Neon/M` `63.2%`, `Neon/H` `63.0%`, `Neon/X` `64.1%`, `Hydrogen/H` `60.1%`) provide domain context. Always verify facts, numbers, citations, qualifications, and voice against agreed material. [Writing observations](benchmarks/writing-0.10.0.csv)

## Antigravity CLI v2.1 (all 10 native rows, 2026-12-27)

| Model | Default | Index | `FC 2.0` | `SWE-Atlas-QnA` | `TB v4` | Avg Cost | Avg Time | Out Tok |
| --- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `Gemini 4 Neon (Xhigh)` | Yes | **58.81%** | **43.0%** | **67.7%** | **65.7%** | $9.96 | 1,829 s | 125.5k |
| `Gemini 4 Carbon (High)` | No | 55.47% | 38.0% | 63.7% | 64.6% | $9.75 | 2,015 s | 120.5k |
| `Gemini 4 Neon (High)` | No | 55.25% | 41.4% | 59.7% | 64.6% | $4.10 | 1,398 s | 79.9k |
| `Gemini 4 Hydrogen (Xhigh)` | Yes | 52.32% | 36.6% | 60.2% | 60.1% | $4.42 | 1,922 s | 198.0k |
| `Gemini 4 Hydrogen (High)` | No | 50.41% | 37.6% | 54.6% | 59.1% | $2.25 | 1,140 s | 93.0k |
| `Gemini Helium (Xhigh)` | Yes | 50.12% | 39.7% | 51.1% | 59.6% | $1.72 | 942 s | 81.6k |
| `Gemini Helium (High)` | No | 46.88% | 35.1% | 46.0% | 59.6% | $1.27 | 829 s | 58.0k |
| `Gemini 4 Argon (High)` | No | 45.50% | 24.8% | 55.1% | 56.6% | $9.47 | 2,267 s | 127.0k |
| `Gemini Helium (Medium)` | No | 33.79% | 23.8% | 30.6% | 47.0% | $0.63 | 500 s | 29.5k |
| `Gemini Helium (Low)` | No | 13.77% | 8.6% | 19.1% | 13.6% | $0.30 | 232 s | 11.6k |

## Limits of the evidence

- **Match the score to the check.** On `CLI:FC` alone `Helium/X` leads Balance & Quality (`39.68%` / `$0.95` hot), whereas `Neon/H` wins standalone `frontiercode-2-0` Quality (`43.28%` vs `40.16%`) and `Neon/X` leads overall `CLI:Index` (`58.81%`) and Extra Quality `CLI:FC` (`43.0%`). Similarly, `Helium/X` leads `MLCR-AA` (`14`: `35.56%`) yet has higher `Omniscience` hallucination (`18.1%`) than `Hydrogen/H` (`8.7%`) and `Neon/H` (`13.9%`); escalate `14` to `Neon/H` or `Neon/X` when hallucination risk dominates over long-record completeness.
- **Read cost and time in context.** Native CLI scenarios apply cold (`cache=0`) and cached-read (`cache=1`) API rates to mean token counts (`246` exact matches, `0` mismatches, `1` unknown — `Carbon/low` on `mlcr-aa`). AA API costs are benchmark cost proxies rather than Antigravity subscription quota billing; actual costs also depend on cache writes, long-context tiers, review, and rework.
- **Read cost per pass as a batch ratio.** On `gdp-pdf` (`12`), Balance departs `Hydrogen/M` (`41.8%` / `$0.129`) → `Neon/L` (`43.6%` / `$0.175`, highest full-pass rate across all 15 Gemini variants). Per-pass cost divides test cost by observed full-pass rate; individual retry costs remain unknown.
- **Runtime pinning verified; collaboration evidence kept separate.** Live verification on `2026-12-27` (`swarm{action:"models", all:true}`) confirmed all 10 adopted `/swarm` slugs map 1:1 to their exact `invoke_subagent` display names. Published benchmark scores measure single model/effort pairs; the gains from splitting, parallelizing, or independently reviewing a specific task remain separate from these measurements.
