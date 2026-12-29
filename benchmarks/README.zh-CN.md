# Gemini 4 与 Helium Artificial Analysis 评测数据与复算说明（`v0.11.0.1`）

[English](README.md)

本目录收录 **2026-12-27** 从 Artificial Analysis（AA）及公开写作基准抓取的同口径离线快照，覆盖 **全部 16 个 Gemini 变体**——**Helium**（`minimal`、`low`、`medium`、`high`、`xhigh`）、**Hydrogen**（`low`、`medium`、`high`、`xhigh`）、**Neon**（`low`、`medium`、`high`、`xhigh`）、**Carbon**（`low`、`medium`、`high`）——采用 **Intelligence Index v5.1**、**AutomationBench v1.5**（`100` 题 × `3` 轮 = `300` 次实测）、实时 **6 大 AA 行业能力指数**、刷新后的 **10 行原生 `antigravity-cli`**（**AA Coding Agent Index v2.1**）以及经过实测核验的 **写作基准**（`ToneBench`、`ModelDial`、`AI Writing Benchmark`、`NewsLabs`、`AA PersonalityBench`、`AA HealthBench Professional` 与 `AA-Briefcase` `docx`/`xlsx` 分项）。

与上游 `codex-agent-presets@v0.11.0`（`0c196f62bb96de706869084b0ea8708f9c00b08e`）严格对齐：评估脚本在 **全部 15 个 Antigravity 可选 Gemini 配对** 上（仅排除平台不可选的 `Helium/minimal`，不再人为屏蔽 `Low` 或 `Carbon`）面向全部 **3 个预设档位**（**Balance `k = 0.05`**、**Quality `k = 0.025`**、**Extra Quality `k = 0.0125`**）执行完全一致的 **IIA + `C/p` 极小化最大遗憾（minimax regret）** 效用模型，覆盖全部 **38 个上游任务分支**（`114` 个任务×档位组合，另含 `00` `/swarm` 监控守卫行），实证采纳 **10 个配对**（`Helium/L·M·H·X`、`Hydrogen/L·H`、`Neon/L·M·H·X`，零 `Carbon` 默认槽位）。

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
| [evaluate.py](evaluate.py) | — | 仅依赖 Python 标准库的离线评估与核对脚本：Pareto 前沿、全部 15 个可选配对的 3 档精确 `v0.11.0.1` IIA + `C/p` minimax-regret 复算（`balance`/`quality`/`extra-quality`）、敏感性 `alternatives`、与 `routing-0.10.0.csv` 的无回归校验及 fail-closed 费用/路由校验 |
| [routing-0.11.0.1.csv](routing-0.11.0.1.csv) | 39 | 当前生效的 `v0.11.0.1` 三档路由表：`00`（`/swarm` `monitor`）+ 全部 38 个上游分支在 `balance`/`quality`/`extra-quality` 下映射到 10 档采纳配对池（`Helium/L·M·H·X`、`Hydrogen/L·H`、`Neon/L·M·H·X`），附 `parent`/`conditional` 决策树元数据 |
| [routing-0.10.0.csv](routing-0.10.0.csv) | 39 | 归档的 `v0.10.0` 两档路由表（`balance`/`quality` 冻结基线） |
| [routing-0.8.1.csv](routing-0.8.1.csv) | 17 | 归档的 `v0.8.1` Option B 路由表 |
| [routing-0.8.0.1.csv](routing-0.8.0.1.csv) | 17 | 归档的 `v0.8.0.1` Option B AA 复算基线 |
| [routing-0.8.0.csv](routing-0.8.0.csv) | 17 | 归档的 `v0.8.0` Gemini 4 历史路由表（`2026-12-10` 快照） |
| [routing-0.7.3.csv](routing-0.7.3.csv) | 15 | 归档的 `v0.7.3` 历史路由表 |
| [results/selection-v0.11.0.1.csv](results/selection-v0.11.0.1.csv) | 114 | `v0.11.0.1` 全部 38 个上游任务 × 3 预设的 IIA + `C/p` 选型复算（`33 adopt`〔含 `24` 稳健不变〕、`9 override`、`72 retain`），与上游 `selection.csv` 结构完全一致 |
| [results/sensitivity-v0.11.0.1.csv](results/sensitivity-v0.11.0.1.csv) | 153 | 51 个评测面板 × 3 预设的 IIA 选型（含 6 域 `Industry` 与 `CLI:FC/QA/TB` 的 `cache=0`/`cache=1` minimax-regret、写作面板）、单次成本对照、采纳池选型与敏感性 `alternatives` |
| [results/selection-v0.10.0.csv](results/selection-v0.10.0.csv) | 76 | 归档的 `v0.10.0` 两档任务复算（`20 adopt`、`8 override`、`48 retain`） |
| [results/sensitivity-v0.10.0.csv](results/sensitivity-v0.10.0.csv) | 102 | 归档的 `v0.10.0` 两档敏感性表 |
| [results/comparisons.csv](results/comparisons.csv) | 285 | 全部 16 个 Gemini 变体的 Pareto 前沿与精确偏好区间 |
| [results/comparisons-no-carbon.csv](results/comparisons-no-carbon.csv) | 231 | 排除 Carbon 后（13 个 Helium + Hydrogen + Neon 变体）的 Pareto 前沿与精确偏好区间 |
| [results/cost-checks.csv](results/cost-checks.csv) | 247 | 按 token 与官方价目复算费用与 AA 报告 `evalCost` 的逐行核对（`246 match`、`0 mismatch`、`1 unknown`） |
| [results/summary.json](results/summary.json) | — | 输入文件 SHA-256、费用核对汇总、`v0.11.0.1` 三档 IIA 选型与决策统计及各评测 Pareto 前沿列表 |

## 离线复算

在仓库根目录执行：

```sh
python3 benchmarks/evaluate.py
```

脚本完全离线运行、仅使用 Python 标准库，强断言费用复算 **0 mismatch**，在全部 15 个 Antigravity 可选 Gemini 配对上复算上游 3 档 IIA + `C/p` minimax-regret 模型（`balance`、`quality`、`extra-quality`）与敏感性扰动，强校验 `routing-0.11.0.1.csv` 与 `selection-v0.11.0.1.csv` 一致（并断言 `balance`/`quality` 与归档 `routing-0.10.0.csv` 零回归），最后输出 `benchmarks/results/` 下的全部文件。

## 上游三档 IIA + `C/p` 极小化最大遗憾模型

在单个评测或计费情景内，最大化效用：

```text
U(pair) = (q / scale) - k * log2(cost_eff)
```

- **成本权重 `k`**：**Balance** 取 `0.05`，**Quality** 取 `0.025`，**Extra Quality** 取 `0.0125`（费用翻倍需分别带来 `+5`、`+2.5` 或 `+1.25` 归一化得分才盈亏平衡）。
- **量纲 `scale`**：比例类为 `1`，百分制/指数分为 `100`，Omniscience 有符号净分为 `200`，Elo 分为 `1000`。
- **单次通过成本（`C/p`）**：通过率类基准（`gdp-pdf`、`mlcr-aa`、`CLI:QA`、`CLI:TB`、`terminalbench-4-1`、`terminal-bench-science`、`hle-diamond`、`critpt-v2`、`frontierphysics`、`vials-aa`）使用 `cost_eff = cost / score`（跳过 `score == 0`），同时在 `single` 列展示单次尝试成本的选型对照。
- **多情景极小化最大遗憾与缺失覆盖**：多情景组合（6 域 `Industry`；`CLI:FC`、`CLI:QA`、`CLI:TB` 的冷/热缓存 `cache=0/1`）取各情景最大遗憾最小者；若存在部分缺失配对（如 Balance `Industry` 中缺医疗域的 `Helium/H`）其已观测最大遗憾不大于最佳完整配对，则原始信号记为 `unresolved`。
- **敏感性 `alternatives`**：同时遍历 `k × (0.75, 1.0, 1.25)`、Elo 尺度 `(700, 1000, 1250)` 及适用时的 `single`/`pass` 口径。

## 核心实证结论（2026-12-27 快照）

1. **在全部 3 个预设档位中从 15 个可选配对实证采纳同一 10 档 Gemini 路由池（`Helium/L·M·H·X`、`Hydrogen/L·H`、`Neon/L·M·H·X`）**：
   - **`Helium/L`**：拿下 Balance 机械可核验读写（`03`）与 Balance `CritPt v2` 研究物理（`35`：**74.0% / $0.081 / 44s**，比 `Helium/M` 便宜 3×、快 2.5×）。
   - **`Helium/M`**：负责三档 `/swarm` `monitor`（`00`）、Balance 固定流程（`02`）、Quality 与 Extra Quality `03`/`35`（`CritPt v2` **78.6% / $0.240 / 109s** —— 即使在 Extra Quality `k = 0.0125` 下仍以 `0.0030` 效用优势胜过 `Carbon/M` `82.3%`，后者贵 9.7×、慢 8.6×）、Balance 起草改写（`38`：`docx` **50.9% / $1.00**）及 Balance/Quality 局部审校（`38e`）。
   - **`Helium/H`**：拿下 Balance 终端恢复（`56`：CLI TB v4 **59.6% / $1.13 热缓存**；II TB 4.1 **58.6% / $2.42**），并承担 Quality/Extra Quality 固定流程（`02`）、纯图像读取（`05`）、Balance 非终端恢复（`56o`）及 Extra Quality 局部审校（`38e`：`AI Writing Benchmark 92.8`、`AA-Briefcase 1652.9 Elo`）。
   - **`Helium/X`**：在真正跑赢 `Neon/X` 的领域贯穿全部三档——`MLCR-AA`（`14`：**35.56%** 总分、`51.4%` 准确率、`64.8%` 完整度、`$0.197/题`，力压 `Neon/X` `31.67%`，三档均稳健夺冠）与 `AA-Briefcase` 可编辑成品（`52`：**1751.4 Elo / $3.10** 领先 `Neon/X` `1690.7 Elo / $6.69`，PersonalityBench 最低套话 `slop = 1437.8`、最高自然度 `998.2`），并承担 Balance `Industry`（`09p`）、Balance/Quality `39`、Balance `44`/`48`、Quality `38`/`56o`。
   - **`Hydrogen/L` 与 `Hydrogen/H`**：承担文风/叙事主导写作（`38v`：`ToneBench` Balance 采纳 `Hydrogen/L` `1682 Elo / $0.052 / 30s`；`Hydrogen/H` 以最高 `1724 Elo / 80.7`、`88.6` AI Writing 与减半的 `8.7%` Omniscience 幻觉率在 Quality 复核偏离采纳，并在 **Extra Quality 稳健直接夺冠**）；`Hydrogen/H` 继续保留用于 Balance/Quality 单路径追因（`13`）与既定参照评判（`18`）。
   - **`Neon/L`**：在 `GDP.pdf` 按要点综合（`12`）上创下 **全部 15 个 Gemini 变体最高全通率（43.6% / $0.175 / 51.8s）**，在 Quality 与 Extra Quality 均稳健直接赢得 IIA，在 Balance 与 `Hydrogen/M`（`41.8%`）差距仅 `0.0008`，三档统一采纳 `Neon/L`。
   - **`Neon/M`–`H`**：主导 Balance/Quality 证据与规则（`09`）、`HLE-Diamond`（`31h`）、Quality `Industry`（`09p`）、Quality `44`/`56`、Balance `14c`/`57t`、Extra Quality 有界追因/参照/单组件/已知论证（`13`、`18`、`39`、`64a`）及 Extra Quality 起草改写（`38`：复核偏离 `Carbon/H` → **`Neon/H`**，`59.2% / $4.06` 非 Carbon 最高 `briefcase-docx`、`NewsLabs` `44%` 无错误、中文 `ModelDial` `91.5`、`13.9%` Omniscience 幻觉率）。
   - **`Neon/X`**：担任 Quality 与 Extra Quality 主协调器（`01`），在 **Extra Quality 中覆盖 24/39 路由行**——直接赢得 **9/14 项 Extra Quality 实测评估面板**（`09p` 6 域全第一、`14c` CLI QA `67.74%`、`30` Harvey LAB-AA `5.83%`、`31h` HLE-Diamond `71.3%`、`44` CLI FC `43.0%` / CLI Index `58.81%`、`73` AA-3D `1219.1 Elo`、`48` AutomationBench `89.25%` 最低 `38` 次违规、`56` 原生 CLI TB `65.66%` 胜过 `Carbon/H` `64.65%`、`57t` TB-Science `71.90%`），并覆盖 `09`/`31`/`33`/`37`/`44m`/`71`/`56o`（`MKA 56.5%`）/`55`/`57`/`58`/`60`/`63`/`64`/`70`。
   - **`Carbon`**：三档默认路由均**无需启用任何槽位**（在 `aa-3d`、`harvey-lab-aa`、`vials-aa`、`tinkerbench-aa`、原生 `CLI`〔含 `CLI:TB` `65.66%` vs `64.65%`〕、`FC 2.0`、`TB-Science`、`AutomationBench` 与全部 6 个行业指数上均落后于 `Neon/X`）；在 `briefcase-docx`（`38`）上 Extra Quality 偏离 `Carbon/H`（`$8.16`、`34.1 分钟`、`slop = 1658.4`、最低 `direct = 380.7` 与 `structured = 934.0`）→ `Neon/H`；在 `critpt-v2`（`35`）上 `Helium/M` 在 Extra Quality 仍直接胜出（`Carbon/M` `82.3% / 69.0%` Hard、`4.2%` Omniscience 幻觉率、`$2.33–$3.09` / `15.6–20.3 分钟` 作为 Extra Quality Hard 物理手工升级项，与中文 `ModelDial` `Carbon/?` `94.1` 一并保留为手工特化备选）。

## 费用口径与限制

- 247 行费用复算实现 **246 match、0 mismatch、1 unknown**（`mlcr-aa` 上 `Carbon/low` 缺少 AA 报告的 `evalCost`）。
- 6 大行业能力指数加权单题费用依据 AA 官方方法论权重与分项分母（`automationbench-aa = 100` 唯一题、`frontierphysics = 54` 题）精确复算，经 112 行上游 Codex 数据（误差 `≤ 8.88e-16`）与 18 行 Gemini 旗舰指数行（误差 `≤ 4.44e-16`）交叉验证。
- 缺失观测一律留空、绝不补零；以上费用均为 AA API 基准估算，不等同于 Antigravity 订阅额度计费。
