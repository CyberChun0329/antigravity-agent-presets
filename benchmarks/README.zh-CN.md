# Gemini 4 与 Helium Artificial Analysis 评测数据与复算说明（`v0.10.0`）

[English](README.md)

本目录收录 **2026-12-27** 从 Artificial Analysis（AA）及公开写作基准抓取的同口径离线快照，覆盖 **全部 16 个 Gemini 变体**——**Helium**（`minimal`、`low`、`medium`、`high`、`xhigh`）、**Hydrogen**（`low`、`medium`、`high`、`xhigh`）、**Neon**（`low`、`medium`、`high`、`xhigh`）、**Carbon**（`low`、`medium`、`high`）——采用 **Intelligence Index v5.1**、**AutomationBench v1.5**（`100` 题 × `3` 轮 = `300` 次实测）、实时 **6 大 AA 行业能力指数**、刷新后的 **10 行原生 `antigravity-cli`**（**AA Coding Agent Index v2.1**）以及经过实测核验的 **写作基准**（`ToneBench`、`ModelDial`、`AI Writing Benchmark`、`NewsLabs`、`AA PersonalityBench`、`AA HealthBench Professional` 与 `AA-Briefcase` `docx`/`xlsx` 分项）。

与上游 `codex-agent-presets@v0.10.0`（`4ffd8b229db954993ad6dc7e7c022dfd901d4e91`）严格对齐：评估脚本在 **全部 15 个 Antigravity 可选 Gemini 配对** 上（仅排除平台不可选的 `Helium/minimal`，不再人为屏蔽 `Low` 或 `Carbon`）执行完全一致的 **IIA + `C/p` 极小化最大遗憾（minimax regret）** 效用模型，覆盖全部 **38 个上游任务分支**（另含 `00` `/swarm` 监控守卫行），实证采纳 **10 个配对**（`Helium/L·M·H·X`、`Hydrogen/L·H`、`Neon/L·M·H·X`）。

## 文件清单

| 文件 | 行数 | 说明 |
| --- | ---: | --- |
| [data/models.csv](data/models.csv) | 16 | 全部 16 个 Gemini 模型/推理档位的官方 API 费率（Helium/Hydrogen `$1.50/$7.50/$0.075`，Neon `$3/$15/$0.15`，Carbon `$4/$20/$0.20`）、Intelligence Index v5.1、Progress Index、输出速度与 TTFT |
| [data/observations.csv](data/observations.csv) | 295 | 覆盖 29 个 AA 评测视图的原始得分、原单位、总评测费用、单题费用与单题耗时（新增 `aa-inboxbench`、`aa-calendarbench`、`deeprsi`、`tinkerbench-aa`、`atlas-finance-aa`、`mlcr-aa` `Helium/xhigh`、`vials-aa` `Hydrogen/xhigh` & `Neon/xhigh` 及核验后的 54 题 `frontierphysics` 单题费用） |
| [data/cost-inputs.csv](data/cost-inputs.csv) | 247 | 覆盖 26 个 AA 评测 API 的输入/回答/推理/缓存读写 token 明细、官方单价与标称题数 |
| [data/components.csv](data/components.csv) | 16 | 风险与分项指标：Omniscience 幻觉率/弃答率、AutomationBench v1.5 完成度与护栏违规数（`observedTaskCount = 300`）、Briefcase Elo/评分项/分析/呈现与文件类型分项，以及 MLCR（含新发布的 `Helium/xhigh`） |
| [data/sources.json](data/sources.json) | — | 抓取日期（`2026-12-27`）、来源链接、全部 API/RSC/写作载荷 SHA-256、标称题数、AA 行业指数费用分母、计费公式与限制说明 |
| [aa-capability-indexes.csv](aa-capability-indexes.csv) | 92 | 2026-12-27 实时版 6 大 AA 行业能力指数 × 全部 16 个 Gemini 变体（`92` 行得分、`91` 行含费率；`Helium/X` 覆盖全部 6 域，`Helium/Min–H` 覆盖除医疗外 5 域；加权单题费用与 AA 口径误差 `≤ 8.88e-16`） |
| [antigravity-agent-2.1.csv](antigravity-agent-2.1.csv) | 10 | 2026-12-27 刷新版 AA Coding Agent Index v2.1 全部 10 行原生 `antigravity-cli` 实测（`Helium` L/M/H/X、`Hydrogen` H/X、`Neon` H/X、`Carbon` H、`Argon` H），含 `FC 2.0`、`SWE-Atlas-QnA`、`TB v4` 分项 token |
| [writing-0.10.0.csv](writing-0.10.0.csv) | 61 | 2026-12-27 实测核验的 Gemini 写作观测：`HealthBench Professional`（8）、`PersonalityBench`（4）、`ToneBench` Google 系列（9）、`ModelDial` 中文（4）、`AI Writing Benchmark`（2）、`NewsLabs`（2）及 `AA-Briefcase` 按 token 分摊单题成本的 `docx`（16）与 `xlsx`（16） |
| [evaluate.py](evaluate.py) | — | 仅依赖 Python 标准库的离线评估与核对脚本：Pareto 前沿、全部 15 个可选配对的精确 `v0.10.0` IIA + `C/p` minimax-regret 复算、敏感性 `alternatives` 与 fail-closed 费用/路由校验 |
| [routing-0.10.0.csv](routing-0.10.0.csv) | 39 | 当前生效的 `v0.10.0` 路由表：`00`（`/swarm` `monitor`）+ 全部 38 个上游 `v0.10.0` 分支映射到 10 档采纳配对池（`Helium/L·M·H·X`、`Hydrogen/L·H`、`Neon/L·M·H·X`），附 `parent`/`conditional` 决策树元数据 |
| [routing-0.8.1.csv](routing-0.8.1.csv) | 17 | 归档的 `v0.8.1` Option B 路由表 |
| [routing-0.8.0.1.csv](routing-0.8.0.1.csv) | 17 | 归档的 `v0.8.0.1` Option B AA 复算基线 |
| [routing-0.8.0.csv](routing-0.8.0.csv) | 17 | 归档的 `v0.8.0` Gemini 4 历史路由表（`2026-12-10` 快照） |
| [routing-0.7.3.csv](routing-0.7.3.csv) | 15 | 归档的 `v0.7.3` 历史路由表 |
| [results/selection-v0.10.0.csv](results/selection-v0.10.0.csv) | 76 | `v0.10.0` 全部 38 个上游任务 × 2 预设的 IIA + `C/p` 选型复算（`20 adopt`、`8 override`、`48 retain`），与上游 `selection.csv` 结构完全一致 |
| [results/sensitivity-v0.10.0.csv](results/sensitivity-v0.10.0.csv) | 102 | 51 个评测面板 × 2 预设的 IIA 选型（含 6 域 `Industry` 与 `CLI:FC/QA/TB` 的 `cache=0`/`cache=1` minimax-regret、写作面板）、单次成本对照、采纳池选型与敏感性 `alternatives` |
| [results/comparisons.csv](results/comparisons.csv) | 285 | 全部 16 个 Gemini 变体的 Pareto 前沿与精确偏好区间 |
| [results/comparisons-no-carbon.csv](results/comparisons-no-carbon.csv) | 231 | 排除 Carbon 后（13 个 Helium + Hydrogen + Neon 变体）的 Pareto 前沿与精确偏好区间 |
| [results/cost-checks.csv](results/cost-checks.csv) | 247 | 按 token 与官方价目复算费用与 AA 报告 `evalCost` 的逐行核对（`246 match`、`0 mismatch`、`1 unknown`） |
| [results/summary.json](results/summary.json) | — | 输入文件 SHA-256、费用核对汇总、`v0.10.0` IIA 选型与决策统计及各评测 Pareto 前沿列表 |

## 离线复算

在仓库根目录执行：

```sh
python3 benchmarks/evaluate.py
```

脚本完全离线运行、仅使用 Python 标准库，强断言费用复算 **0 mismatch**，在全部 15 个 Antigravity 可选 Gemini 配对上复算上游 `v0.10.0` IIA + `C/p` minimax-regret 模型与敏感性扰动，强校验 `routing-0.10.0.csv` 与 `selection-v0.10.0.csv` 一致，并输出 `benchmarks/results/` 下的全部文件。

## 上游 `v0.10.0` IIA + `C/p` 极小化最大遗憾模型

在单个评测或计费情景内，最大化效用：

```text
U(pair) = (q / scale) - k * log2(cost_eff)
```

- **成本权重 `k`**：**Balance** 取 `0.05`，**Quality** 取 `0.025`（费用翻倍需分别带来 `+5` 或 `+2.5` 归一化得分才盈亏平衡）。
- **量纲 `scale`**：比例类为 `1`，百分制/指数分为 `100`，Omniscience 有符号净分为 `200`，Elo 分为 `1000`。
- **单次通过成本（`C/p`）**：通过率类基准（`gdp-pdf`、`mlcr-aa`、`CLI:QA`、`CLI:TB`、`terminalbench-4-1`、`terminal-bench-science`、`hle-diamond`、`critpt-v2`、`frontierphysics`、`vials-aa`）使用 `cost_eff = cost / score`（跳过 `score == 0`），同时在 `single` 列展示单次尝试成本的选型对照。
- **多情景极小化最大遗憾与缺失覆盖**：多情景组合（6 域 `Industry`；`CLI:FC`、`CLI:QA`、`CLI:TB` 的冷/热缓存 `cache=0/1`）取各情景最大遗憾最小者；若存在部分缺失配对（如 Balance `Industry` 中缺医疗域的 `Helium/H`）其已观测最大遗憾不大于最佳完整配对，则原始信号记为 `unresolved`。
- **敏感性 `alternatives`**：同时遍历 `k × (0.75, 1.0, 1.25)`、Elo 尺度 `(700, 1000, 1250)` 及适用时的 `single`/`pass` 口径。

## 核心实证结论（2026-12-27 快照）

1. **从 15 个可选配对中实证采纳 10 档 Gemini 路由池（`Helium/L·M·H·X`、`Hydrogen/L·H`、`Neon/L·M·H·X`）**：
   - **`Helium/L`**：拿下 Balance 机械可核验读写（`03`）与 Balance `CritPt v2` 研究物理（`35`：**74.0% / $0.081 / 44s**，比 `Helium/M` 便宜 3×、快 2.5×）。
   - **`Helium/M`**：负责 `/swarm` `monitor`（`00`）、Balance 固定流程（`02`）、Quality `03`/`35`（`CritPt v2` **78.6% / $0.240**）、Balance 起草改写（`38`：`docx` **50.9% / $1.00**）及局部审校（`38e`）。
   - **`Helium/H`**：拿下 Balance 终端恢复（`56`：CLI TB v4 **59.6% / $1.13 热缓存**；II TB 4.1 **58.6% / $2.42**），并承担 Quality 固定流程（`02`）、纯图像读取（`05`）与 Balance 非终端恢复（`56o`）。
   - **`Helium/X`**：在 `v0.10.0` 进一步扩张——新发布于 `MLCR-AA` 即以 **35.56%**（准确率 `51.4%`、完整度 `64.8%`、`$0.197/题`）通吃 Balance/Quality `14`；在 6 域完整覆盖配对中领跑 Balance `Industry`（最大遗憾 `0.0246`，金融 `64.16`、战略 `66.35`、医疗 `59.40`）；同时领跑 `CLI:FC`（`39.68% / $0.95 热缓存`）、Balance `AutomationBench v1.5`（`85.19% / $0.318`，`49` 次违规）与 `AA-Briefcase`（`1751.4 Elo / $3.10`，PersonalityBench 最低套话 `slop = 1437.8`、最高自然度 `998.2`）。
   - **`Hydrogen/L` 与 `Hydrogen/H`**：承担文风/叙事主导写作（`38v`：`ToneBench` Balance 采纳 `Hydrogen/L` `1682 Elo / $0.052 / 30s`，风格 `75.5`、清晰度 `79.7` 均列第一；Quality 复核偏离至 `Hydrogen/H` `1724 Elo / 80.7`，Omniscience 幻觉率从 `18.8%` 降至 `8.7%`）；`Hydrogen/H` 继续保留用于单路径追因（`13`）与既定参照评判（`18`）。
   - **`Neon/L`**：在 `GDP.pdf` 按要点综合（`12`）上创下 **全部 15 个 Gemini 变体最高全通率（43.6% / $0.175 / 51.8s）**，直接赢得 Quality IIA，在 Balance 中与 `Hydrogen/M`（`41.8%`）差距仅 `0.0008`，双预设统一采纳 `Neon/L`。
   - **`Neon/M`–`H`**：主导证据与规则判断（`09`）、`HLE-Diamond`（`31h`：`63.6% / $0.28` Balance，`68.4% / $0.74` Quality）、Quality `Industry`（`09p`）、Quality 端到端集成（`44`：`FC 2.0` `43.28%`、CLI 综合 `55.25%`）、Quality `CLI:TB`（`56`：`64.65% / $2.67 热缓存`）及 Balance `CLI:QA`/`TB-Science`（`14c`、`57t`）。
   - **`Neon/X`**：担任 Quality 主协调器（`01`），并在直接 IIA + `C/p` 证据明确支撑其成本的高风险/高难任务中作为专项 Worker：Quality `14c`（CLI SWE-Atlas-QnA **67.74%**，领先 `Neon/H` +8.1 个百分点）、`30`（`Harvey LAB-AA` `5.83%`）、`73`（`AA-3D` `1219.1 Elo`）、Quality `48`（`AutomationBench v1.5` `89.25%`，全场最低 `38` 次违规 / `0.127 次/题`，`InboxBench` 第一 `40.0%`）、Quality `57t`（`TB-Science` `71.90%`），以及 `33`/`44m`/Quality `55`/`63`/`64`/`71`。
   - **`Carbon`**：默认路由无需启用任何档位（在 `aa-3d`、`harvey-lab-aa`、`vials-aa`、`tinkerbench-aa`、`CLI`、`FC 2.0`、`TB-Science`、`AutomationBench` 与全部 6 个行业指数上均落后于 `Neon/X`）；`Carbon/M`（`CritPt v2` `82.3% / 69.0%` Hard）与 `Carbon/?`（`ModelDial` 中文写作 `94.1`）仅作手工特化备选。

## 费用口径与限制

- 247 行费用复算实现 **246 match、0 mismatch、1 unknown**（`mlcr-aa` 上 `Carbon/low` 缺少 AA 报告的 `evalCost`）。
- 6 大行业能力指数加权单题费用依据 AA 官方方法论权重与分项分母（`automationbench-aa = 100` 唯一题、`frontierphysics = 54` 题）精确复算，经 112 行上游 Codex 数据（误差 `≤ 8.88e-16`）与 18 行 Gemini 旗舰指数行（误差 `≤ 4.44e-16`）交叉验证。
- 缺失观测一律留空、绝不补零；以上费用均为 AA API 基准估算，不等同于 Antigravity 订阅额度计费。
