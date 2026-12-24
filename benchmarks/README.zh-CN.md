# Gemini 4 与 Helium Artificial Analysis 评测数据与复算说明

[English](README.md)

本目录收录 **2026-12-19** 从 Artificial Analysis（AA）抓取的完整同口径离线基准快照，覆盖 **全部 16 个 Gemini 变体**——**Helium**（`minimal`、`low`、`medium`、`high`、`xhigh`）、**Hydrogen**（`low`、`medium`、`high`、`xhigh`）、**Neon**（`low`、`medium`、`high`、`xhigh`）、**Carbon**（`low`、`medium`、`high`）——采用 **Intelligence Index v5.1**、**AutomationBench v1.5**（`300` 题）、刷新口径的 **`gdp-pdf`**，以及 **AA Coding Agent Index v2.1** 中全部 **10 行原生 `antigravity-cli`** 实测数据。

## 文件清单

| 文件 | 行数 | 说明 |
| --- | ---: | --- |
| [data/models.csv](data/models.csv) | 16 | 全部 16 个 Gemini 模型/推理档位的官方 API 费率（Helium/Hydrogen `$1.50/$7.50/$0.075`，Neon `$3/$15/$0.15`，Carbon `$4/$20/$0.20`）、Intelligence Index v5.1、输出速度与 TTFT |
| [data/observations.csv](data/observations.csv) | 276 | 覆盖 24 个 AA 评测视图的原始得分、原单位、总评测费用、单题费用与单题耗时（AutomationBench v1.5 采用 `300` 题分母；因 v1.5 `strictScore` 为空，移除旧 `automation-strict` 派生行） |
| [data/cost-inputs.csv](data/cost-inputs.csv) | 228 | 覆盖 21 个 AA 评测 API 的输入/回答/推理/缓存读写 token 明细、官方单价与标称题数 |
| [data/components.csv](data/components.csv) | 16 | 风险与分项指标：Omniscience 幻觉率/弃答率、AutomationBench v1.5 完成度与护栏违规数（`observedTaskCount = 300`）、Briefcase Elo/评分项/分析/呈现与文件类型分项，以及已发布档位的 MLCR |
| [data/sources.json](data/sources.json) | — | 抓取日期（`2026-12-19`）、来源链接、全部 API/数据载荷 SHA-256、标称题数、计费公式与限制说明 |
| [aa-capability-indexes.csv](aa-capability-indexes.csv) | 66 | 保留的 2026-12-10 版 6 个 AA 行业能力指数 × 11 个 Gemini 4 档位快照（含加权单题费用、子分项、Pareto 前沿与精确 `v` 偏好区间） |
| [antigravity-agent-2.1.csv](antigravity-agent-2.1.csv) | 10 | AA Coding Agent Index v2.1 中全部 10 行原生 `antigravity-cli` 实测（`Helium` L/M/H/X、`Hydrogen` H/X、`Neon` H/X、`Carbon` H、`Argon` H），含 `FC 2.0`、`SWE-Atlas-QnA`、`TB v4` 分项输入/输出 token |
| [evaluate.py](evaluate.py) | — | 仅依赖 Python 标准库的离线复算与核对程序（Pareto 前沿 + `v0.8.0.1` Option B 平方损失、原生 CLI `cache=0`/`cache=1` 与 `skip_anchor` 复算） |
| [routing-0.8.1.csv](routing-0.8.1.csv) | 17 | 当前生效的 `v0.8.1` Option B 路由表（6 档 Worker 池 `Helium/M·H·X · Hydrogen/H · Neon/M·H`，`/swarm` 与 `invoke_subagent` 统一精确指定；第 `17` 行细化步骤明确证明时的降档规则） |
| [routing-0.8.0.1.csv](routing-0.8.0.1.csv) | 17 | `v0.8.0.1` Option B AA 复算基线（归档保留，供 `evaluate.py` 哈希核对） |
| [routing-0.8.0.csv](routing-0.8.0.csv) | 17 | 归档的 `v0.8.0` Gemini 4 历史路由表（`2026-12-10` 快照） |
| [routing-0.7.3.csv](routing-0.7.3.csv) | 15 | 归档的 `v0.7.3` 历史路由表 |
| [results/selection-v0.8.0.1.csv](results/selection-v0.8.0.1.csv) | 28 | `v0.8.0.1` 任务级平方损失（`dQ² + w × dC²`）、线性对照、Option B Worker 池选型与复核结论 |
| [results/sensitivity-v0.8.0.1.csv](results/sensitivity-v0.8.0.1.csv) | 64 | 32 个评测面板（含 `CLI:Index` 与 `CLI:FC/QA/TB` 的 `cache=0`/`cache=1`）的 `v0.8.0.1` 平方损失选型、线性对照与 `skip_anchor` 端点留一敏感性 |
| [results/selection-v0.8.0.csv](results/selection-v0.8.0.csv) | 28 | 归档的 `v0.8.0` 任务级选型表 |
| [results/sensitivity-v0.8.0.csv](results/sensitivity-v0.8.0.csv) | 52 | 归档的 `v0.8.0` 面板敏感性表 |
| [results/comparisons.csv](results/comparisons.csv) | 249 | 全部 16 个 Gemini 变体的 Pareto 前沿与精确偏好区间 |
| [results/comparisons-no-carbon.csv](results/comparisons-no-carbon.csv) | 201 | 排除 Carbon 后（13 个 Helium + Hydrogen + Neon 变体）的 Pareto 前沿与精确偏好区间 |
| [results/cost-checks.csv](results/cost-checks.csv) | 228 | 按 token 与官方价目复算费用与 AA 报告 `evalCost` 的逐行核对（`227 match`、`0 mismatch`、`1 unknown`） |
| [results/summary.json](results/summary.json) | — | 输入文件 SHA-256、费用核对汇总、`v0.8.0.1` 选型摘要与各评测 Pareto 前沿列表 |

## 离线复算

在仓库根目录执行：

```sh
python3 benchmarks/evaluate.py
```

脚本离线运行、不发起网络请求，强断言逐行费用复算 **0 mismatch**，在全部 11 个非低推理 Gemini 变体、6 档 Option B Worker 池及原生 `antigravity-cli` `cache=0`/`cache=1` 分项上复算 `v0.8.0.1` 平方损失（`dQ² + w × dC²`）与 `skip_anchor` 端点敏感性，校验 `routing-0.8.0.1.csv` 精确一致，并重新生成 `benchmarks/results/` 下的全部结果文件。

## 核心实证结论（2026-12-19 快照）

1. **Option B 6 档 Worker 池（`Helium/M·H·X`、`Hydrogen/H`、`Neon/M·H`）显著优于盲目 1:1 替换**：
   - **`Helium/M`** 领跑非代码低成本通道（`AA-Briefcase` **1518.1 Elo / $0.92 / 5.3m**、Balance `GDP.pdf` **42.0% / $0.16**、`CritPt v2` **78.6% / $0.24** 与 `Hard` **62.5% / $0.30**），但在 `FrontierCode 2.0` 骤降至 **23.8%**（落后 `Hydrogen/M` 7.8 个百分点）、原生 `antigravity-cli` 仅 **33.79%**，因此不用于编码任务。
   - **`Helium/H`** 拿下 `Terminal-Bench 4.1`（**58.1% / $2.45 / 7.3m**；原生 CLI **59.1% / $1.13** @ `cache=1`）以及 Balance 档 `AutomationBench v1.5`（**80.5% / $0.20**，`102` 次违规）与 `AA-Briefcase`（**1652.5 Elo / $2.08**）。
   - **`Helium/X`** 不再像 `Hydrogen/X` 那样被支配：它拿下 `FrontierCode 2.0`（**40.2% / $3.32 / 6.9m**，速度为 `Hydrogen/X` 的 2.0×；原生 CLI **39.7% / $0.95** @ `cache=1`）、Quality 档 `AutomationBench v1.5`（**85.2% / $0.32**，仅 **`49` 次违规 / `0.163 次/题`**，比 `Neon/H` 的 `69` 次少 29%）以及 `AA-Briefcase`（**1752.8 Elo / $3.10**，以 46% 的成本反超 `Neon/X` 的 `1692.5 Elo / $6.69`）与 `MKA`（**53.8% / $2.11**）。
2. **`Hydrogen/H` 因只读代码库问答与低幻觉优势被精准保留**：在原生 `antigravity-cli` `SWE-Atlas-QnA` 上，`Hydrogen/H`（**54.6%**）领先 `Helium/H`（**46.0%**）达 **+8.6 个百分点**（且高于 `Helium/X` 的 **50.8%**），同时 `Omniscience` 幻觉率几乎减半（**8.7%** vs **15.8%**）。
3. **`Neon/M–H` 在证据判断、复杂端到端集成、科学计算与高难推理上仍不可替代**：`Omniscience`（`Neon/M` **51.1** / `Neon/H` **53.8**，`13.9%` 幻觉率）、Quality 档 `GDP.pdf`（`Neon/M` **43.2%**，避开 `Helium/H-X` **36.4–37.4%** 倒退）、复杂端到端代码集成（`Neon/H` `FC 2.0` **43.3%**、CLI **55.16%** / `TB v4` **64.6%**）、`TB-Science`（**54.8% / 65.7%**）与 `HLE-Diamond`（**63.6% / 68.4%**）。
4. **`Carbon` 与 `Neon/X` 继续排除在常规 Worker 池之外**：`Carbon/H` 在编码与代理基准上仍全面落后（`FC 2.0` `40.6% / $12.02`、`AutomationBench v1.5` `77.5% / 144` 次违规、CLI `55.47% / $9.75`）；`Carbon/M`（`CritPt v2 / Hard` `82.3% / 69.0%`）仅作手工特化备选，`Neon/X` 仅用于主代理/协调器。

## 费用口径与限制

- 已验证 Helium 缓存写入费率为 `$1.50/1M`（输入 `$1.50`、输出 `$7.50`、缓存命中 `$0.075`），228 行评测费用核对实现 **227 match、0 mismatch**。
- 缺失分项或费用保留空值，绝不补零：AA 尚未发布 Helium 的 `mlcr-aa` 数据，且 `mlcr-aa` 上 `Carbon/low` 缺少 `evalCost`（记为 `cost_unknown`）。
- `FrontierPhysics` 与 `HealthBench Professional` 保留 AA 报告的精确总评测费用，在 AA 公布与 Intelligence Index 一致的单题分母前，`usd_per_task` 留空。
- 以上费用均按 AA API 计费模型估算，不等同于 Antigravity 订阅套餐的实际额度扣减。
