# Gemini 4 评测依据与预设设计

[English](EVIDENCE.md)

下文所有数据均取自 [benchmarks/](benchmarks/README.zh-CN.md) 中 **2026-12-10** 的 Artificial Analysis（AA）离线快照，覆盖 **Gemini 4 全部 11 个档位**（Hydrogen `low/medium/high/xhigh`、Neon `low/medium/high/xhigh`、Carbon `low/medium/high`）、**6 大 AA 行业能力指数**，以及 **AA Coding Agent Index v2.1** 中的 `antigravity-cli` 实测行。全部费用与 `v0.8.0` 选型公式均经 `python3 benchmarks/evaluate.py` 离线复算核对（`169/169` 费用完全一致，输出 28 行任务选型与 52 行端点敏感性表）。

## v0.8.0 选型数学模型与关键调整

对齐上游 `codex-agent-presets@v0.8.0`，每个评测视图在全部 **8 个非 Low Gemini 4 候选**（`Hydrogen/M,H,X`、`Neon/M,H,X`、`Carbon/M,H`，剔除得分塌陷的 `low` 端点以免扭曲归一化）上计算质量差距 `dQ = (Q_H − Q) / (Q_H − Q_L)` 与对数成本差距 `dC = log2(C / C_L) / log2(C_H / C_L)`，最小化 **`dQ² + w × dC²`**（`Balance: w = 1.0`、`Quality: w = 0.5`），并交叉核对线性损失（`dQ + w × dC`）、端点留一敏感性（`skip_anchor`）、护栏违规事件数与平均单题耗时（[selection-v0.8.0.csv](benchmarks/results/selection-v0.8.0.csv) · [sensitivity-v0.8.0.csv](benchmarks/results/sensitivity-v0.8.0.csv)）。

- **数学验证 Worker 封顶**：在 8 个非 Low 候选中，**`Neon/xhigh` 与 `Carbon/medium|high` 在 Balance 和 Quality 平方损失复算中均赢得 0/10 核心基准与 0/6 行业指数**，直接证明常规 Worker 封顶 `Neon/H` 的合理性。
- **拆分终端主导环境恢复（`routing-0.8.0.csv` 第 `11` 行）**：借鉴上游 `v0.8.0` 将终端环境恢复从非终端探索操作中拆出后，在 `Terminal-Bench 4.1` 上 **`Hydrogen/high`（56.1%、$2.80、11.5m）在分数与费用上严格支配旧版 Balance 默认的 `Neon/medium`（55.1%、$2.92、10.4m）**，并赢得 Balance 平方/线性损失（`0.166` / `0.575`）；因此 Balance 终端恢复改为 **`Hydrogen/high`**，Quality 保留 **`Neon/high`**（63.6%、$4.92、18.6m，+7.6pp，赢得线性与去端点检验）。
- **护栏违规与数值误差边界复核（第 `08`、`14` 行）**：`AutomationBench Strict` 上 `Neon/medium` 赢得平方损失（53.6%、$0.60、191 次违规），但 Quality 保留 `Neon/high`（55.3%、$0.94、5.2m）——赢得线性 Quality 且违规事件全家族最低（**173 次 / 0.263 次/题**，低于 `Neon/xhigh` 的 177 次）。`Terminal-Bench Science` 上 Balance 用 `Neon/medium`（54.8%、$4.93、$9.00/次通过），误差界或稳定性决定验收时升 `Neon/high`（65.7%、$10.15、+11.0pp）。
- **已定主张文字表达（第 `05` 行）与诚实保留缺口**：主张已定的改写润色统一用 `Hydrogen/high`（在 `AA-Briefcase` 上赢得 Balance 平方/线性损失，$1.73、10.3m）；对于 Gemini 4 在 AA 尚缺分档实测的上游 `v0.8.0` 分支（如缺少分档实测的 `SWE-Atlas-QnA`、`Vals Migration`、`MMMU-Pro`），**不作无依据外推**，多路径仓库问答继续沿用重构默认。

## 官方 API 价目与成本结构

| 模型家族 | 输入（$/1M） | 输出（$/1M） | 缓存命中（$/1M） | 上下文窗口 |
| --- | ---: | ---: | ---: | ---: |
| `gemini-4-hydrogen` | $1.50 | $7.50 | $0.075 | 1,000,000 |
| `gemini-4-neon` | $3.00 | $15.00 | $0.150 | 1,000,000 |
| `gemini-4-carbon` | $4.00 | $20.00 | $0.200 | 1,000,000 |

Neon 的标价仅为 Hydrogen 的 **2 倍**（且比 Carbon 便宜 25%）。由于 Neon 达到同等以上正确率所需的推理 token 远少于 `Hydrogen/xhigh`，**`Neon/medium` 往往以接近甚至低于 `Hydrogen/high` 的单题费用拿到显著更高的得分**。

## 支撑两档设计的 4 项核心实证结论

### 1. 为什么两档预设全面排除 `Hydrogen/xhigh`
在 **10 项核心基准中的 8 项** 以及 **6 项 AA 行业指数中的全部 6 项** 上，`Hydrogen/xhigh` 均严格**跌出 Pareto 前沿**：
- **AA Intelligence Index v5**：`Neon/medium` 得 **54.91**、单题 **$1.90**，直接高于且便宜 40% 于 `Hydrogen/xhigh` 的 **54.07**、**$3.16**。
- **Terminal-Bench 4.1**：连 `Hydrogen/high`（**56.1%**，$2.80）都直接反超 `Hydrogen/xhigh`（**55.1%**，$3.66）。
- **GDP.pdf 全项通过率**：`Hydrogen/medium`（**32.8%**，$0.17）和 `Hydrogen/high`（**30.0%**，$0.20）双双击败 `Hydrogen/xhigh`（**27.6%**，$0.44）。
- **MLCR 综合**：`Hydrogen/high`（**27.2%**，$0.099）以一半费用领先 `Hydrogen/xhigh`（**21.1%**，$0.19）达 6.1 个百分点。
- **Terminal-Bench Science**：`Neon/medium`（**54.8%**，$4.93）高出 `Hydrogen/xhigh`（**49.5%**，$8.30）5.3 个百分点且便宜 41%。
- **HLE-Diamond**：`Neon/medium`（**63.6%**，$0.28）高出 `Hydrogen/xhigh`（**58.8%**，$1.29）4.8 个百分点且便宜 4.6 倍。
- **Omniscience**：`Neon/medium`（**51.10**，$0.019）高出 `Hydrogen/xhigh`（**46.27**，$0.17）4.83 分且便宜 8.8 倍。

这也是普通对话里必须避开 `invoke_subagent(Model: "pro")` 的核心证据（Antigravity 当前把 `"pro"` 固定映射到了 `gemini-4-hydrogen-tiered-xhigh`）。

### 2. 为什么拉全 `Carbon` 后确认常规分工不选 `Carbon`
拉齐 `Carbon` 全部三档（`low` / `medium` / `high`）后，数据证明 **`Neon` 在软件工程与通用代理任务上全面压制 `Carbon`**：
- **6 大 AA 行业指数**：`Carbon` **0 次**进入 Pareto 前沿（金融、运营、法律、医疗、工程、经济学全被 `Neon` 支配）。
- **FrontierCode 2.0**：`Neon/high`（**43.3%**，$4.91）以 41% 的费用领先 `Carbon/high`（**40.6%**，$12.02）2.7 个百分点。
- **Terminal-Bench Science**：`Neon/high`（**65.7%**，$10.15）以一半费用超过 `Carbon/high`（**64.8%**，$19.97）；`Neon/xhigh` 达 **70.0%**（$18.38）。
- **AutomationBench 严格通过率与违规次数**：`Neon/high` 严格通过率打平 `Carbon/high`（**55.3%**），违规次数更低（**0.263** vs **0.309 次/题**），费用仅一半（**$0.94** vs **$1.89**）。
- **MLCR 与 GDP.pdf**：`Neon/high` 为 **28.9%** / **33.4%**，大幅领先 `Carbon/high` 的 **19.4%** / **28.4%**。
- **AA Coding Agent Index v2.1（`antigravity-cli`）**：`Neon/xhigh` 三项全胜 `Carbon/high` —— **58.64%**（SWE-Atlas-QnA 67.7%、TermBench 4.1 65.2%、FrontierCode 2.0 43.0%，单题 **$6.86**、1,829 秒）vs `Carbon/high` **55.47%**（63.7% / 64.6% / 38.0%，单题 **$9.75**、2,015 秒）。
- **唯一窄例外（按需手动切换）**：**CritPt v2 / Hard** 离线研究级物理题上，`Carbon/medium` 拿到 **82.3% / 69.0%**（$2.33 / $3.09），打平 `Carbon/high` 且便宜 23%，优于 `Neon`。为这一个窄物理题单开一整套档位没有必要，做这类题时手动选用 `Carbon/medium` 即可。

### 3. 为什么 `Neon/high` 是 worker 绝对甜点（`quality` 封顶 `Neon/high`）
worker 从 `Neon/high` 升到 `Neon/xhigh` 边际收益急剧衰减，并在两项任务出现倒退：
- **FrontierCode 2.0**：仅增 +1.1pp（43.3% → 44.4%），费用涨 **1.76 倍**（$4.91 → $8.65）。
- **Terminal-Bench 4.1**：仅增 +1.5pp（63.6% → 65.2%），费用涨 **1.36 倍**（$4.92 → $6.70）。
- **AutomationBench**：严格通过率增 +1.4pp（55.3% → 56.6%），费用涨 **1.55 倍**（$0.94 → $1.45），但防护违规次数反而从 **0.263** 微升到 **0.269 次/题**。
- **GDP.pdf**：**直接倒退 -5.4pp**（33.4% → 28.0%），费用反而涨 **1.87 倍**（$0.47 → $0.87）。
- **Omniscience**：仅增 +1.0 分（53.77 → 54.77），费用暴涨 **8.3 倍**（$0.047 → $0.395）。

因此 `balance` 与 `quality` 两档均将 `/swarm` worker 封顶在 `Neon/high`（`quality` 主对话 / Coordinator 保留 `Neon/xhigh`，`balance` 以 `Neon/medium` 为 worker 主力），无需再为凑数保留 `economy` 或 `extra-quality`。

### 4. 四个 Pareto 胜者 worker 的精确分工边界
- **`Hydrogen/medium`**：极低成本看门狗（`monitor`）、字面查找（`scout`）与低预算文档明示事实问答（GDP.pdf **32.8%**，$0.17）。
- **`Hydrogen/high`**：终端执行、Balance 档终端环境恢复、已定主张文字改写与验证门禁首选（Terminal-Bench 4.1 **56.1%**，$2.80，11.5m，同时严格支配 `Hydrogen/xhigh` 和 `Neon/medium`）及低成本 MLCR（**27.2%**，$0.099，0.4m）。
- **`Neon/medium`**：中段性价比黑马——在 FrontierCode 2.0（**36.9%** / $2.42 vs 36.3% / $2.58）、TB-Science（**54.8%** / $4.93 vs 41.4% / $5.27）、HLE-Diamond（**63.6%** / $0.28 vs 54.9% / $0.37）和 Omniscience（**51.1** / $0.019）上严格支配 `Hydrogen/high`。
- **`Neon/high`**：复杂任务主力——FrontierCode 2.0（**43.3%** / $4.91）、Terminal-Bench 4.1（**63.6%** / $4.92）、AutomationBench 最低违规（**0.263 次/题**）、GDP.pdf 最高分（**33.4%** / $0.47）与 AA-Briefcase（**1631.4 Elo**、58.2% 评分项通过率）。

## Antigravity 运行环境限制说明
- AA 费用按标准 API 费率与评测框架估算，不等同于 Antigravity 订阅配额扣减，但各档位之间的 token 倍数与耗时差异对配额和速度仍有直接指导意义。
- AA Coding Agent Index v2.1 目前仅收录 `antigravity-cli` 默认档位（`Neon/xhigh`、`Hydrogen/xhigh`、`Carbon/high`、`Argon/high`），尚未公布 `Neon/high` 等非默认档位。
- 在非 swarm 的普通 `invoke_subagent` 中，受粗枚举限制，主对话开 `Neon/xhigh` 时无法直接指派 `Neon/medium` 或 `Neon/high`；需要精确按档分派时应直接使用 `/swarm`。
