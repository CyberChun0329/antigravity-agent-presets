# Gemini 4 / Helium 评测依据与预设设计

[English](EVIDENCE.md)

下文所有数据均取自 [benchmarks/](benchmarks/README.zh-CN.md) 中 **2026-12-19** 的 Artificial Analysis（AA）同口径离线快照，覆盖 **16 个 Gemini 变体**（`Helium` minimal/low/medium/high/xhigh、`Hydrogen` low/medium/high/xhigh、`Neon` low/medium/high/xhigh、`Carbon` low/medium/high）、**AutomationBench v1.5**（`300` 题）、刷新口径的 **`gdp-pdf`**，以及 **AA Coding Agent Index v2.1**（`10` 行原生 `antigravity-cli` 实测）。选型复算沿用上游 `codex-agent-presets@v0.8.0` 的归一化平方损失框架（`dQ² + w × dC²`，Balance `w = 1.0`、Quality `w = 0.5`），并交叉核对线性损失、`skip_anchor` 端点留一敏感性、护栏违规数与单题平均耗时（[selection-v0.8.0.1.csv](benchmarks/results/selection-v0.8.0.1.csv) · [sensitivity-v0.8.0.1.csv](benchmarks/results/sensitivity-v0.8.0.1.csv)）。

> [!NOTE]
> 2026-12-19 快照将 `AutomationBench` 更新至 **v1.5（300 题）**并刷新了各家族 `gdp-pdf` 得分；下文所有横向对比均严格限定在本次同口径快照内，不与 2026-12-10 旧数字混比。

## 官方 API 价目与输出效率

| 模型家族 | 输入（$/1M） | 输出（$/1M） | 缓存命中（$/1M） | 上下文窗口 |
| --- | ---: | ---: | ---: | ---: |
| `gemini-helium` | $1.50 | $7.50 | $0.075 | 1,000,000 |
| `gemini-4-hydrogen` | $1.50 | $7.50 | $0.075 | 1,000,000 |
| `gemini-4-neon` | $3.00 | $15.00 | $0.150 | 1,000,000 |
| `gemini-4-carbon` | $4.00 | $20.00 | $0.200 | 1,000,000 |

Gemini Helium（`2026-12-18` 发布；Antigravity IDE/UI 默认 `High` 思考，而 AA 不带后缀的 `gemini-helium` 默认 slug 对应 `Xhigh`，与 `Hydrogen/xhigh`、`Neon/xhigh` 一致）API 标价与 Hydrogen 完全一致（`$1.50 / $7.50 / $0.075` / 1M）。在编码和 CLI 任务中，Helium 大幅压缩输出 token（`Antigravity CLI`：`Helium/H` `57.9k` vs `Hydrogen/H` `92.8k` = **-38%**，`Helium/X` `82.9k` vs `Hydrogen/X` `199.1k` = **-58%**；`FrontierCode 2.0`：`Helium/X` 输出成本 **-33.8%**），速度提升可达 **2.0 倍**（`FrontierCode 2.0` `6.9m` vs `13.8m`；`HLE-Diamond` `Helium/H` `1.8m` vs `3.6m`）。而在 `GDP.pdf`、`AA-Briefcase` 以及 `Omniscience` 的 `High`/`Xhigh` 档上，Helium 输出反而多于 Hydrogen（`6.90M` vs `5.52M`；`88.12M` vs `63.23M`），但 `Helium/M`（`1.59M`）不到 `Hydrogen/M`（`3.39M`）的一半——这也强化了不作盲目 1:1 替换的理由。

## 为什么选择 Option B（6 档 Worker 池），而非盲目 1:1 替换

Option B 启用 **`Helium/M`**、**`Helium/H`**、**`Helium/X`**、**`Hydrogen/H`**、**`Neon/M`**、**`Neon/H`**，排除 `Minimal`、`Low`、`Hydrogen/M`、`Hydrogen/X`、`Neon/X`（仅主对话）及 `Carbon`（仅手动 CritPt 特例）。支撑该划分的 3 条关键非直觉结论如下：

### 1. `Helium/M` 编码骤降——仅限非编码低成本场景
- **FrontierCode 2.0**：`Helium/M` **23.8%**（`$1.32`、`1.9m`）落后 `Hydrogen/M` **31.5%**（`$0.96`、`3.5m`）达 **-7.8 pp**。
- **Antigravity CLI v2.1**：`Helium/M` 综合仅 **33.79%**（`FC` `23.8%`、`QA` `30.6%`、`TB` `47.0%`、`$0.63`、`500 s`）。
- **`Helium/M` 胜出场景**：卡死看门狗 `monitor`（`01`）、字面查找/字段整理（`02`）、已定主张改写（`05`，`AA-Briefcase` **1518.1 Elo** / `1750` 呈现分 / `$0.92` / `5.3m`，远超 `Hydrogen/M` `1295.0 Elo`）、Balance `GDP.pdf`（`03`，**42.0%** / `$0.16` / `0.7m`）及 `CritPt v2` / `Hard`（`16`，**78.6%** / `$0.24` / `1.6m` 与 **62.5%** / `$0.30` / `1.9m`，全面压制 `Hydrogen/M`）。

### 2. `Helium/Xhigh` 不再被支配（与旧版 `Hydrogen/Xhigh` 截然不同）
- **FrontierCode 2.0（`07`）**：`Helium/X` 达 **40.2%**（`$3.32`、`6.9m`，比 `Hydrogen/X` `39.0%` / `$4.47` / `13.8m` 快 **2.0 倍**且更便宜）；原生 `Antigravity CLI v2.1` 上达 **39.7%**（100% 缓存命中估算 `$0.95`；CLI 综合均值 `$1.75`、`800 s`）。
- **AutomationBench v1.5（300 题，`08`）**：`Helium/H`（**80.5%**、`$0.20`、`1.8m`、`102` 次违规）赢下 Balance；`Helium/X`（**85.2%**、`$0.32`、`2.9m`、**`49` 次违规 / `0.163/题`**）赢下 Quality——违规数比 `Neon/H`（`69` 次 / `0.230/题`）**低 29%**，费用仅 64%（`Neon/H` 得分 `87.3%` / `$0.50`，仅在最高完成率压倒成本时升级）。
- **AA-Briefcase 与 MKA（`12`）**：`Helium/X` 斩获 **`1752.8 Elo`**（`1884` 呈现分、`60.1%` 评分项通过、**`$3.10`**、`15.8m`），以 **46% 的成本领先 `Neon/X`（`1692.5 Elo`、`$6.69`）+60 Elo**，且 `MKA` 达 **`53.8%`**（`$2.11`、`8.1m`）；Balance 选 `Helium/H`（`1652.5 Elo` / `$2.08`）。
- **Terminal-Bench 4.1（`06`、`11`）**：`Helium/H` 达 **58.1%**（`$2.45`、`7.3m`），击败 `Hydrogen/H`（`56.1%`、`$2.80`、`10.8m`）和 `Neon/M`（`55.1%`、`$2.92`、`8.8m`）；原生 CLI 与 `Hydrogen/H` 打平 **59.1%**（100% 缓存命中 `$1.13` / CLI 均值 `$1.27`）。

### 3. Helium 的两项实测短板——保留 `Hydrogen/H` 与 `Neon/M–H`
- **只读仓库问答（`SWE-Atlas-QnA`，`04` & `10`）**：原生 `Antigravity CLI v2.1` 上 `Helium/H`（**46.0%**）与 `Helium/X`（**50.8%**）分别落后 **`Hydrogen/H`（`54.6%`）** 达 **-8.6 pp / -3.8 pp**，而 `Neon/H` 达 **59.4%**（`Neon/X` **67.7%**）。因此 Option B 保留 `Hydrogen/H` 专责单路径追踪/对照参照复核（`04`）及 Balance 纯只读仓库问答可选项（`10`）。
- **知识幻觉与 `GDP.pdf` 中高档回退（`03` & `09`）**：`Omniscience` 上 Helium 幻觉率 **15.8–19.9%**（`Helium/M` `43.5` / `19.9%`、`Helium/H` `46.5` / `15.8%`、`Helium/X` `48.0` / `18.1%`），显著高于 **`Hydrogen/H` `8.7%`**（`43.7`）与 **`Neon/H` `13.9%`**（`53.8` / `$0.047`；`Neon/M` `51.1` / `16.2%` / `$0.019`）。刷新口径的 `GDP.pdf` 上，`Helium/H`（**36.4%**）和 `Helium/X`（**37.4%**）相对 `Helium/M`（`42.0%`）回退 **-5.6 pp / -4.6 pp**，因此 Quality `03` 走 **`Neon/M`（`43.2%`、`$0.35`、`1.7m`）**。
- **`Neon/M–H` 仍具决定性优势的场景（`13`、`14`、`15`、`17`）**：
  - **跨模块端到端集成（`13`）**：`Neon/H` 领跑 II `FC2.0`（**43.3%**、`$4.91`）及原生 CLI（**55.16%**、`FC` `41.4%`、`TB` `64.6%`、`$4.10`）。
  - **科学计算（`14`）**：`TB-Science` `Neon/M`（**54.8%**、`$4.93`、`16.1m`）与 `Neon/H`（**65.7%**、`$10.15`、`28.2m`）领先 `Helium/H`（`50.0%`、`$6.09`）与 `Helium/X`（`59.0%`、`$10.83`）。
  - **困难固定答案推理（`15`）**：`HLE-Diamond` 上，`Neon/H`（**68.4%**、`$0.74`、`5.7m`）严格支配 `Helium/X`（`64.7%`、`$1.35`）；`Neon/M`（**63.6%**、`$0.28`、`2.3m`）以 `+$0.05` 领先位于 Pareto 前沿的 `Helium/H`（`57.1%`、`$0.23`）达 **+6.5 pp**，并赢得 Balance（Quality 选 `Neon/H`）。
  - **证明、推导与反例（`17`，`v0.8.1`）**：仅在关键步骤已明确时下调推理强度（Balance 用 `Neon/M`、Quality 用 `Neon/H`）；缺少关键推理或构造时保持 `Neon/H`（Balance）或主对话 `Neon/X`（Quality）。仅运行既定检查器属于规定性工作（`06`，`Helium/H`）。现有 AA 观测未区分“步骤已知”与“需新构造”的证明任务。
- **`Carbon` 与 `Neon/X` Worker 封顶**：`Carbon` 在软件工程与代理任务上仍全面落后（`FC2.0` `40.6%`/`$12.02`、`AutomationBench v1.5` `77.5%`/`144` 次违规、CLI `55.47%`/`$9.75`）；`Carbon/M`（`CritPt v2 / Hard` `82.3% / 69.0%`）保持手动特例。`Neon/X` 仍仅作主对话/Coordinator。

## Antigravity CLI v2.1 全量实测（全部 10 行，`2026-12-19`）

| 模型 | 默认 | 综合指数 | `FC 2.0` | `SWE-Atlas-QnA` | `TB v4` | 单题均价 | 单题耗时 | 输出 Token |
| --- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `Gemini 4 Neon (Xhigh)` | 是 | **58.64%** | 43.0% | 67.7% | 65.2% | $6.86 | 1,829 s | 125.6k |
| `Gemini 4 Carbon (High)` | 否 | 55.47% | 38.0% | 63.7% | 64.6% | $9.75 | 2,015 s | 120.5k |
| `Gemini 4 Neon (High)` | 否 | 55.16% | 41.4% | 59.4% | 64.6% | $4.10 | 1,406 s | 79.9k |
| `Gemini 4 Hydrogen (Xhigh)` | 是 | 52.32% | 36.6% | 60.2% | 60.1% | $4.45 | 1,926 s | 199.1k |
| `Gemini 4 Hydrogen (High)` | 否 | 50.41% | 37.6% | **54.6%** | 59.1% | $2.24 | 1,186 s | 92.8k |
| `Gemini Helium (Xhigh)` | 是 | 49.69% | **39.7%** | 50.8% | 58.6% | $1.75 | **800 s** | 82.9k |
| `Gemini Helium (High)` | 否 | 46.71% | 35.1% | 46.0% | **59.1%** | $1.27 | **803 s** | 57.9k |
| `Gemini 4 Argon (High)` | 否 | 45.50% | 24.8% | 55.1% | 56.6% | $9.46 | 2,264 s | 126.9k |
| `Gemini Helium (Medium)` | 否 | 33.79% | 23.8% | 30.6% | 47.0% | $0.63 | 500 s | 29.5k |
| `Gemini Helium (Low)` | 否 | 13.77% | 8.6% | 19.1% | 13.6% | $0.22 | 232 s | 11.6k |

## Antigravity 运行环境限制说明
- AA 费用按标准 API 费率与评测框架估算，不等同于 Antigravity 订阅配额扣减，但各档位之间的 token、耗时与成本比例对配额和延迟仍有直接指导意义。
- `2026-12-21` 实测确认：全部 6 个 Option B `invoke_subagent` 精确显示名（`"Gemini Helium (Medium)"`、`"Gemini Helium (High)"`、`"Gemini Helium (XHigh)"`、`"Gemini Hydrogen (High)"`、`"Gemini Neon (Medium)"`、`"Gemini Neon (High)"`）均与对应 `/swarm` slug（`gemini-helium-medium`、`gemini-helium-high`、`gemini-helium-xhigh`、`gemini-4-hydrogen-high`、`gemini-4-neon-medium`、`gemini-4-neon-high`）1:1 完全一致；调用时始终显式钉定这些精确显示名，不要使用无档位通用别名。
- 需要多切片并行、工作区隔离或独立只读盲审时，优先使用 `/swarm`。
