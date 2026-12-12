# Gemini 4 Artificial Analysis 评测数据与复算说明

[English](README.md)

本目录收录 **2026-12-10** 从 Artificial Analysis（AA）抓取的完整离线基准快照，覆盖 **Gemini 4 全部 11 个档位**——**Hydrogen**（`low`、`medium`、`high`、`xhigh`）、**Neon**（`low`、`medium`、`high`、`xhigh`）、**Carbon**（`low`、`medium`、`high`）——以及 AA Coding Agent Index v2.1 中的 **Antigravity CLI** 实测行。

## 文件清单

| 文件 | 行数 | 说明 |
| --- | ---: | --- |
| [data/models.csv](data/models.csv) | 11 | 全部 11 个 Gemini 4 模型/推理档位的官方 API 费率、Intelligence Index v5、Progress Index、输出速度与 TTFT |
| [data/observations.csv](data/observations.csv) | 214 | 覆盖 25 个 AA 评测视图的原始得分、原单位、总评测费用、单题费用与单题耗时 |
| [data/cost-inputs.csv](data/cost-inputs.csv) | 170 | 各评测的输入/回答/推理/缓存读写 token 明细、单价与标称题数 |
| [data/components.csv](data/components.csv) | 11 | 风险与分项指标：Omniscience 幻觉率/弃答率、AutomationBench 严格通过率与违规次数、Briefcase 评分项与文件类型分项、MLCR 准确性与完整性 |
| [data/sources.json](data/sources.json) | — | 抓取时间、来源链接、全部 API/数据文件 SHA-256、题数分母、计费公式与限制说明 |
| [aa-capability-indexes.csv](aa-capability-indexes.csv) | 66 | 6 个 AA 行业能力指数 × 11 个 Gemini 4 档位（含加权单题费用、子分项、Pareto 前沿与精确 `v` 偏好区间） |
| [antigravity-agent-2.1.csv](antigravity-agent-2.1.csv) | 4 | AA Coding Agent Index v2.1 中 `antigravity-cli` 的三项得分、平均/中位费用、耗时、步数与缓存命中率 |
| [evaluate.py](evaluate.py) | — | 仅依赖 Python 标准库的离线复算与核对程序（Pareto 前沿 + `v0.8.0` 平方损失与端点敏感性复算） |
| [routing-0.8.0.csv](routing-0.8.0.csv) | 17 | 当前生效的 `v0.8.0` Gemini 4 路由表（双控制面与实证依据） |
| [routing-0.7.3.csv](routing-0.7.3.csv) | 15 | 归档的 `v0.7.3` 历史路由表 |
| [results/selection-v0.8.0.csv](results/selection-v0.8.0.csv) | 28 | `v0.8.0` 任务级平方损失（`dQ² + w × dC²`）、线性对照、Worker 池选型与复核结论 |
| [results/sensitivity-v0.8.0.csv](results/sensitivity-v0.8.0.csv) | 52 | 各评测面板的 `v0.8.0` 平方损失选型、线性对照与 `skip_anchor` 端点留一敏感性 |
| [results/comparisons.csv](results/comparisons.csv) | 194 | 全部 11 个 Gemini 4 档位的 Pareto 前沿与精确偏好区间 |
| [results/comparisons-no-carbon.csv](results/comparisons-no-carbon.csv) | 143 | 排除 Carbon 后（8 个 Hydrogen + Neon 档位）的 Pareto 前沿与精确偏好区间 |
| [results/cost-checks.csv](results/cost-checks.csv) | 170 | 按 token 与官方价目复算费用与 AA 报告 `evalCost` 的逐行核对（`169 match`、`0 mismatch`、`1 unknown`） |
| [results/summary.json](results/summary.json) | — | 输入文件 SHA-256、费用核对汇总、`v0.8.0` 选型摘要与各评测 Pareto 前沿列表 |

## 离线复算

在仓库根目录执行：

```sh
python3 benchmarks/evaluate.py
```

脚本离线运行、不发起网络请求，逐行核对费用公式、复算 `v0.8.0` 平方损失（`dQ² + w × dC²`）与 `skip_anchor` 端点敏感性、校验 `routing-0.8.0.csv` 一致性，并重新生成 `benchmarks/results/` 下的全部结果文件。

## 核心实证结论（2026-12-10 快照）

1. **`Hydrogen/xhigh` 在 10 项核心基准里有 8 项跌出 Pareto 前沿**（被 `Neon/medium` 或 `Hydrogen/high` 严格支配）。例如在 AA Intelligence Index v5 上，`Neon/medium` 为 **54.91（$1.90/题）**，直接高于且便宜 40% 于 `Hydrogen/xhigh` 的 **54.07（$3.16/题）**；在 Terminal-Bench 4.1 与 MLCR 上，甚至 `Hydrogen/high` 本身就反超 `Hydrogen/xhigh`。
2. **`Neon/high` 是子代理/worker 的主力甜点档**：`Neon/high` 升 `Neon/xhigh` 在代码与终端任务上费用涨 **1.36×–1.87×**，得分仅增 +1.1–1.5 个百分点，而 AutomationBench 违规次数反而微升（`0.263 → 0.269 次/题`），GDP.pdf 更是倒退 **-5.4 个百分点**（33.4% → 28.0%）。
3. **`Carbon` 在绝大多数软件工程与通用任务上被 `Neon` 全面压制**：`Carbon/medium` 在 10 项核心基准中 **0 次**进入 Pareto 前沿；`Carbon/high` 有 8 项被 `Neon/high` 或 `Neon/xhigh` 严格支配，且在 AA Coding Agent Index v2.1 的 `antigravity-cli` 实测中三项全败给 `Neon/xhigh`（**55.47% / $9.75** vs **58.64% / $6.86**）。
4. **意外强项——`Neon/medium`**：由于 Neon 标价（$3/$15/$0.15）仅为 Hydrogen（$1.50/$7.50/$0.075）的 2 倍且推理 token 更克制，`Neon/medium` 在 FrontierCode 2.0、TB-Science、HLE-Diamond 和 Omniscience 上以接近甚至更低的单题成本胜过 `Hydrogen/high`；而 `Hydrogen/high` 在 Terminal-Bench 4.1（**56.1% / $2.80**）和低成本 MLCR（**27.2% / $0.099**）领先，`Hydrogen/medium` 在超低成本文档问答 GDP.pdf（**32.8% / $0.17**）表现突出。

## 费用口径与限制

- 缺失分项或费用保留空值，绝不补零（`mlcr-aa` 上 `Carbon/low` 的 AA 源数据缺少 `evalCost`，记为 `cost_unknown`）。
- `FrontierPhysics` 与 `HealthBench Professional` 保留 AA 报告的精确总评测费用，在 AA 公布与 Intelligence Index 一致的单题分母前，`usd_per_task` 留空。
- 以上费用均按 AA API 计费模型估算，不等同于 Antigravity 订阅套餐的实际额度扣减。
