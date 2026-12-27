# 评测证据与预设选型（Gemini 4 / Helium）

[English](EVIDENCE.md)

`v0.10.0` 的 Balance 与 Quality 共用全部 38 个上游任务规则（另加 `00` 行用于 `/swarm` 卡死看门狗 `monitor`），包含上级默认与触发条件更具体的分支。先看交付物和决定验收的检查，条件明确时走更具体的分支，相互依赖的判断与核验由同一负责人承担。[选型表](benchmarks/routing-0.10.0.csv) · [评测数据说明](benchmarks/README.zh-CN.md)

**2026-12-27** 同口径快照涵盖 **Helium**、**Hydrogen**、**Neon**、**Carbon** 共 16 个 Gemini 变体，基于 AA **Intelligence Index v5.1**、**AutomationBench v1.5**（`100` 题 × `3` 轮 = `300` 次实测）、实时 **6 大 AA 行业能力指数**（`92` 行得分）、刷新后的 **10 行原生 `antigravity-cli`**（`Coding Agent Index v2.1`）以及 **61** 条实测核验的写作观测。评估器对比全部 **15 个 Antigravity 可选配对**（仅排除平台不可选的 `Helium/minimal`，不再人为屏蔽 `Low` 或 `Carbon`），实证采纳 **10 个配对**（`Helium/L·M·H·X`、`Hydrogen/L·H`、`Neon/L·M·H·X`，`Carbon` 默认占 **0** 席）。L、M、H、X 依次表示 Low、Medium、High、Xhigh。[观测表](benchmarks/data/observations.csv) · [写作观测表](benchmarks/writing-0.10.0.csv)

## 官方 API 价目

| 模型家族 | 输入（$/1M） | 输出（$/1M） | 缓存命中（$/1M） | 上下文窗口 |
| --- | ---: | ---: | ---: | ---: |
| `gemini-helium` | $1.50 | $7.50 | $0.075 | 1,000,000 |
| `gemini-4-hydrogen` | $1.50 | $7.50 | $0.075 | 1,000,000 |
| `gemini-4-neon` | $3.00 | $15.00 | $0.150 | 1,000,000 |
| `gemini-4-carbon` | $4.00 | $20.00 | $0.200 | 1,000,000 |

## 从评测结果到默认组合

在同一项评测内，将观测得分除以量纲尺度再扣除费用项：`U(pair) = (score / scale) - k × log₂(cost_eff)`。有效费用翻倍时，Balance（`k = 0.05`）需多得 **5** 个标准化分点才盈亏平衡，Quality（`k = 0.025`）需多得 **2.5** 个。比例、百分制/指数分、Omniscience 有符号净分和 Elo 的尺度分别为 `1`、`100`、`200`、`1,000`。通过率类基准（`gdp-pdf`、`mlcr-aa`、`CLI:QA`、`CLI:TB`、`terminalbench-4-1`、`terminal-bench-science`、`hle-diamond`、`critpt-v2`、`frontierphysics`、`vials-aa`）取 `cost_eff = cost / score`（跳过 `score == 0`），并同时记录 `single` 单次费用选型作对照。

多情景评测以各情景最优有价效用为参照，最小化跨情景的最大遗憾值。原生 `antigravity-cli` 分项（`CLI:FC`、`CLI:QA`、`CLI:TB`）在冷缓存（`cache=0`）和缓存命中（`cache=1`）两种计价下取最大遗憾；行业比较（`Industry`）在 6 大 AA 行业能力指数间取最大遗憾。若缺测组合在已测情景的最大遗憾不大于最佳完整组合，则原始信号标为 `unresolved`。[评测数据说明](benchmarks/README.zh-CN.md) · [离线评估器](benchmarks/evaluate.py)

在全部 **76** 个任务与档位组合（`38 × 2`）中，**28** 个使用了直接、相关或复核评测（**20** 个采用初选，**8** 个复核调整），其余 **48** 个因证据较间接而沿用上级/上下文默认。采用初选的 20 个选择中，有 **14** 个在全部敏感性扰动（`k × (0.75, 1, 1.25)`、Elo 尺度 `(700, 1000, 1250)`、`single` vs `pass` 口径）下保持稳定。该比例衡量对计分假设的敏感度，外推仍取决于评测是否贴近真实交付物。[初选与最终选择](benchmarks/results/selection-v0.10.0.csv) · [敏感性表](benchmarks/results/sensitivity-v0.10.0.csv)

## 复核调整的八项选择

| 任务和档位 | 初选 → 最终采用 | 理由 |
| --- | --- | --- |
| 多项专业判断（`09p`），Balance | `unresolved` → `Helium/X` | `Helium/H` 缺医疗域，触发部分覆盖 `unresolved`（5 域最大遗憾 `0.0155`）。在全部 11 个 6 域完整配对中，`Helium/X` 最大遗憾最低（`0.0246`），金融（`64.16`）、战略（`66.35`）、医疗（`59.40`）领先且费用约为 `Neon/X` 一半（为 `Neon/H` 的 `74%–92%`：金融 `$1.35`、战略 `$1.37`、医疗 `$1.17`）。若法律/工程低幻觉优先，升级 `Neon/H`。 |
| 多项专业判断（`09p`），Quality | `Neon/X` → `Neon/H` | `Neon/H` 为 6 域完整配对第 2（最大遗憾 `0.0126` vs `0.0079`），法律（`64.36`）领先，加权费用与耗时约降 43%（金融 `$1.58` vs `$2.74`，工程 `$3.35` vs `$5.88`）。 |
| 按要点综合给定材料（`12`），Balance | `Hydrogen/M` → `Neon/L` | `gdp-pdf`（`C/p`）上，`Neon/L` 与 `Hydrogen/M` 效用差距仅 `0.0008`（在 `±25%` 敏感区间内），且拥有全部 15 个 Gemini 变体最高全通率（`43.6%` / `$0.175` / `51.8 s` vs `41.8%` / `$0.129` / `50.0 s`），同时避免为单任务保留 `Hydrogen/M`。 |
| 仅凭仓库解释交互路径（`14c`），Balance | `Neon/X` → `Neon/H` | 原生 `CLI:QA`（`C/p`，`cache=0/1`）上，`Neon/H`（`59.68%`）仅次于 `Neon/X`（`67.74%`），热缓存降费 **43%**（`$1.39` vs `$2.44`）、冷缓存降费 **47%**（`$15.97` vs `$30.12`），耗时缩短 **7.2 分钟**（`1,398 s` vs `1,829 s`）。Quality 采用 `Neon/X`。 |
| 起草与整体改写（`38`），Quality | `Carbon/H` → `Helium/X` | `briefcase-docx` 上，`Carbon/H`（`63.3%` / `$8.16`、约 `34 m`、PersonalityBench 套话 `slop = 1658.4`）被替换为 `Helium/X`（`58.0%` / `$3.00`、快约 2×、`AA-Briefcase` 第 1 `1751.4 Elo`、最低套话 `1437.8`、最高自然度 `998.2`）。结构/引文/版式严格同验时升级 `Neon/H`（`docx 59.2%`、`NewsLabs` 无错率 `44%`、`ModelDial 91.5`）。 |
| 文风与叙事主导的创作（`38v`），Quality | `Hydrogen/L` → `Hydrogen/H` | `ToneBench` 上，`Hydrogen/H` 距 `Hydrogen/L` 的 Quality IIA 遗憾仅 `0.0064`（在 `alternatives` 内），拿下 Gemini 最高 Elo（`1724` vs `1682`）和得分（`80.7` vs `80.5`）、AI Writing Benchmark `88.6`，且 Omniscience 幻觉率减半（`8.7%` vs `18.8%`），事实更可靠。 |
| 跨组件集成与完整路径（`44`），Quality | `Helium/X` → `Neon/H` | 单看 `CLI:FC` 时 `Helium/X` 领先（`39.68%` / `$0.95` 热缓存），但 `Neon/H` 赢得独立 `frontiercode-2-0` Quality（`43.28%` vs `40.16%`），并在 `CLI:Index`（`55.25%` vs `50.12%`）、`CLI:QA`（`59.68%`）和 `CLI:TB`（`64.65%`）全面领先。 |
| 需终端验证的科学工作流（`57t`），Balance | `Neon/X` → `Neon/H` | `terminal-bench-science`（`C/p`）上，`Neon/H`（`65.71%` / `$9.98` / `28.0 m`，Balance IIA 第 2）相比 `Neon/X`（`71.90%` / `$18.54` / `40.2 m`）降费 **46%**、省时 **12.2 分钟**。Quality 采用 `Neon/X`。 |

值得单列的直接采纳项：新发布于 **`MLCR-AA`**（`14`）的 `Helium/X` 直接通吃双预设（综合 `35.56%`、准确率 `51.40%`、完整度 `64.80%`、`$0.197/题`）；`Neon/X` 在 **`Harvey LAB-AA`**（`30`：`5.83%`、`$7.57`、`1,421 s` vs `Carbon/H` `3.89%`、`$9.10`、`1,904 s`）和 **`AA-3D`**（`73`：`1219.1 Elo`、`$7.96`、`1,776 s` vs `1174.2 Elo`、`$8.81`、`2,389 s`）严格支配 `Carbon/H`，并在 **`AutomationBench v1.5`** 取得最低护栏违规（`48` Quality：`89.25%`、`$0.78`、`38` 次违规 / `0.127/题`；Balance 选 `Helium/X`：`85.19%`、`$0.32`、`49` 次违规 / `0.163/题`）；`CritPt v2`（`35`）Balance 采纳 `Helium/L`（`74.0%`、`$0.081`、`43.8 s`），Quality 采纳 `Helium/M`（`78.6%`、`$0.240`、`108.7 s`、Hard `62.5%`；`Carbon/M` `82.3% / 69.0%` 仅作手工备选）。**`Carbon` 在默认路由中占 0 席。**

## 写作与编辑

| 交付物 | Balance · Quality | 证据 |
| --- | --- | --- |
| 保留原作者措辞的局部改稿与审校（`38e`） | `Helium/M` · `Helium/M` | 沿用上下文默认，仍缺跨强度检验原稿保真的同稿对比（`AI Writing Benchmark` `Helium/H` `92.8`、`AA-Briefcase` `1517.9 Elo` / `$0.92`、`docx 50.9%` / `$1.00`）。交付前对照原稿核对改动。 |
| 材料与论点已定的起草或整体改写（`38`） | `Helium/M` · `Helium/X` | `AA-Briefcase docx`（17 题按 token 分摊成本）上 `Helium/M` 为 `50.9%` / `$1.00`；`Helium/X` 为 `58.0%` / `$3.00`，并列 `AA-Briefcase` 总分第 1（`1751.4 Elo`）、`PersonalityBench` 套话最低（`1437.8`）、自然度最高（`998.2`）。 |
| 指定文风且叙事效果决定验收的创作（`38v`） | `Hydrogen/L` · `Hydrogen/H` | `ToneBench`（Google 系列 9 个 Gemini 4 配对，英文脚本）中，`Hydrogen/L` 为 `1682 Elo` / `80.5`（`$0.052` / `30 s`，风格 `75.5` 与清晰度 `79.7` 均第 1）；`Hydrogen/H` 领跑 `1724 Elo` / `80.7`（`$0.199` / `120 s`）、AI Writing `88.6`、Omniscience 幻觉率 `8.7%`。 |
| 同时验收结构、引文与版式的起草或改写 | Quality 可升级 `Neon/H` | `NewsLabs` 无错率 `44%`（`$0.272` / `98.9 s`）、`briefcase-docx` `59.2%`、中文 `ModelDial` `91.5`（叙事 `100`）。 |

中文 `ModelDial`（`Carbon/?` `94.1`、`Neon/?` `91.5`、`Helium/?` `88.3`、`Hydrogen/?` `78.8`）**未标注推理强度**，仅作旁证（中文叙事写作可考虑 `Neon/H` 或 `Helium/H`；`Carbon/?` 仅作手工备选）。`HealthBench Professional` 写作分项（`Neon/M` `63.2%`、`Neon/H` `63.0%`、`Neon/X` `64.1%`、`Hydrogen/H` `60.1%`）供领域参考。交付前对照已确认材料核对事实、数字、引文、限定词和语气。[写作观测表](benchmarks/writing-0.10.0.csv)

## Antigravity CLI v2.1 全量实测（全部 10 行，2026-12-27）

| 模型 | 默认 | 综合指数 | `FC 2.0` | `SWE-Atlas-QnA` | `TB v4` | 单题均价 | 单题耗时 | 输出 Token |
| --- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `Gemini 4 Neon (Xhigh)` | 是 | **58.81%** | **43.0%** | **67.7%** | **65.7%** | $9.96 | 1,829 s | 125.5k |
| `Gemini 4 Carbon (High)` | 否 | 55.47% | 38.0% | 63.7% | 64.6% | $9.75 | 2,015 s | 120.5k |
| `Gemini 4 Neon (High)` | 否 | 55.25% | 41.4% | 59.7% | 64.6% | $4.10 | 1,398 s | 79.9k |
| `Gemini 4 Hydrogen (Xhigh)` | 是 | 52.32% | 36.6% | 60.2% | 60.1% | $4.42 | 1,922 s | 198.0k |
| `Gemini 4 Hydrogen (High)` | 否 | 50.41% | 37.6% | 54.6% | 59.1% | $2.25 | 1,140 s | 93.0k |
| `Gemini Helium (Xhigh)` | 是 | 50.12% | 39.7% | 51.1% | 59.6% | $1.72 | 942 s | 81.6k |
| `Gemini Helium (High)` | 否 | 46.88% | 35.1% | 46.0% | 59.6% | $1.27 | 829 s | 58.0k |
| `Gemini 4 Argon (High)` | 否 | 45.50% | 24.8% | 55.1% | 56.6% | $9.47 | 2,267 s | 127.0k |
| `Gemini Helium (Medium)` | 否 | 33.79% | 23.8% | 30.6% | 47.0% | $0.63 | 500 s | 29.5k |
| `Gemini Helium (Low)` | 否 | 13.77% | 8.6% | 19.1% | 13.6% | $0.30 | 232 s | 11.6k |

## 数据的适用范围

- **找与验收对应的分项。** 单看 `CLI:FC` 时 `Helium/X` 领先（`39.68%` / `$0.95` 热缓存），而 `Neon/H` 赢得独立 `frontiercode-2-0` Quality（`43.28%` vs `40.16%`）并领跑 `CLI:Index`（`55.25%`）。同理，`Helium/X` 虽在 `MLCR-AA`（`14`：`35.56%`）夺冠，但 `Omniscience` 幻觉率（`18.1%`）高于 `Hydrogen/H`（`8.7%`）与 `Neon/H`（`13.9%`）；幻觉风险压倒长记录完整度时应升级至 `Neon/H` 或 `Neon/X`。
- **核对费用和耗时口径。** 原生 CLI 场景按冷缓存（`cache=0`）和缓存命中（`cache=1`）两种 API 单价套算均值 token（`246` 匹配、`0` 失配、`1` 未知：`mlcr-aa` 上的 `Carbon/low`）。AA 费用只是 API 基准估算，不等同于 Antigravity 订阅额度；实际开销还受缓存写入、长上下文阶梯、复核与返工影响。
- **把每通过成本读作批次比值。** `gdp-pdf`（`12`）上，Balance 从 `Hydrogen/M`（`41.8%` / `$0.129`）偏离至 `Neon/L`（`43.6%` / `$0.175`，全部 15 个 Gemini 变体最高全通率）。每通过成本用单次费用除以观测到的全通过率，单题重试费用仍未测得。
- **运行钉定已核验，协作收益另行判断。** `2026-12-27` 实测（`swarm{action:"models", all:true}`）确认全部 10 个采纳 `/swarm` slug 与 `invoke_subagent` 精确显示名 1:1 完全一致。评测样本仅反映单一模型与推理强度，具体任务分片、并行或独立复核的收益需另行观察。
