# Antigravity Agent Presets（Gemini 4 / Helium）

**v0.11.0** *（上游基线 `v0.11.0`）* · [English](README.md)

面向 **Google Antigravity** 的原生插件，提供基于 AA 实证数据的 **Gemini 4 / Helium**（`Helium`、`Hydrogen`、`Neon`、`Carbon`）子代理与 `/swarm` 分工预设，全面同步 [codex-agent-presets](https://github.com/CyberChun0329/codex-agent-presets)（`v0.11.0`，`0c196f6`）的 **IIA + `C/p` 极小化最大遗憾** 选型模型、**38 分支按验收分流决策树**、分片查证与跨交付物一致性规范、预授权同级返修/复验流程、按风险选择盲审者机制及八角色契约。

每一项选型均以 [Gemini 4 / Helium 评测依据](EVIDENCE.zh-CN.md) 与 [可复算 AA 评测数据](benchmarks/README.zh-CN.md)（`2026-12-27` 同口径快照、16 个 Gemini 变体、评估全部 15 个可选配对、`AutomationBench v1.5` 300 轮、实时 6 大行业能力指数、10 行 `Antigravity CLI v2.1` 及 61 条核验写作观测）为实证基础。

> [!IMPORTANT]
> **默认已开启 Auto-Swarm 自动模式（`skills/auto-swarm/SKILL.md` + `rules/AGENTS.md`）。**
> 开启 **Auto-Swarm** 后，插件按校准后的三档阶梯执行并统一使用 **`v0.10.0` 10 档精确钉定**（`Helium/L·M·H·X`、`Hydrogen/L·H`、`Neon/L·M·H·X`）：纯问答、1–2 步查验和 1–2 文件小改留在**主对话直办**；单模块任务、常规 3–5 文件改动、1–2 条并行切片或作者 + 盲审交接走精确 **`invoke_subagent`**（零 swarm 启动开销，且 `scout`/`reviewer` 等角色工具级硬只读）；重型协作（≥3 条并行工作流、≥5 个批处理目标、大型跨模块重构/审计或 `/goal` 长程任务）自动触发 **`/swarm`**。你也可以随时手打 `/swarm` / `/goal /swarm`，或在 **Gemini 4 / Helium Presets** 面板中一键开关 Auto-Swarm。

## 为什么收敛为两档 + `v0.10.0` 10 档实证池？

按上游 `v0.10.0` 的 **IIA + `C/p` 极小化最大遗憾** 模型在 **全部 15 个 Antigravity 可选 Gemini 配对** 上统一评估后（仅排除不可选的 `Helium/minimal`，不再人为屏蔽 `Low` 或 `Carbon`），共实证采纳 **10 个默认配对**，**`Carbon` 默认占 0 席**：

- **`Helium/X`** 全面扩面：新发布于 `MLCR-AA`（`14`：`35.56%` / `$0.197/题`），拿下 Balance 6 域完整覆盖 `Industry` 最优（`09p`）、`CLI:FC`（`39`/`44` Balance）、Balance `AutomationBench v1.5`（`48`：`85.19%`，`49` 次违规）以及 Quality 起草改写（`38`：`AA-Briefcase` 第 1 `1751.4 Elo`，`PersonalityBench` 最低套话 `1437.8`）。
- **`Neon/L`** 在 `GDP.pdf` 按要点综合（`12`）上创下全部 15 个 Gemini 变体最高全通率（`43.6%` / `$0.175` / `51.8 s`），双预设统一采纳。
- **`Hydrogen/L·H`** 承接文风/叙事主导英文剧本写作（`38v`：`ToneBench`）；**`Hydrogen/H`** 凭 `8.7%` 低 Omniscience 幻觉继续保留用于单路径追因（`13`）与既定参照评判（`18`）。
- **`Neon/X`** 担任 Quality 主协调器（`01`），并在直接证据支撑其成本的高风险/高难任务中担任专项 Worker（`30` `Harvey LAB-AA`、`33`、`44m`、`73` `AA-3D`、Quality `14c`/`48`/`55`/`57t`/`63`/`64`/`71`）。
- **排除出常规默认**：`Helium/Minimal`（平台不可选）、`Hydrogen/M`、`Hydrogen/X` 及 `Carbon/L,M,H`（`Carbon/M` 在 CritPt v2 `82.3% / 69.0%` 与 `Carbon/?` 在中文 `ModelDial` `94.1` 仅作手工特化备选）。

| 档位 | 偏好 | 主对话 / Coordinator | Worker 重心 |
| --- | --- | --- | --- |
| [Balance](profiles/balance.md) | 兼顾质量与成本（`k = 0.05`） | `gemini-4-neon-high`（或 `xhigh`） | **`Helium/L·M·H·X`** + `Hydrogen/L·H` + `Neon/L·M·H`（`Neon/X` 仅用于 `30`/`33`/`44m`/`73`） |
| [Quality](profiles/quality.md) *(默认)* | 愿为更可靠的结果付费（`k = 0.025`） | `gemini-4-neon-xhigh` | **`Helium/M·H·X`** + `Hydrogen/H` + `Neon/L·H·X`（`Neon/X` 用于 `14c`/`30`/`33`/`44m`/`48`/`55`/`57t`/`63`/`64`/`71`/`73`） |

## `/swarm` 与 `invoke_subagent` 统一精确模型钉定

全部 **10 个 `v0.10.0` 采纳配对** 在 `/swarm` 与 `invoke_subagent` 之间 **1:1 完全一致**（`2026-12-27` 经 `swarm{action:"models", all:true}` 实测确认）：

| 档位 | `/swarm` `model` slug | `invoke_subagent` 精确 `Model` 显示名 |
| --- | --- | --- |
| `Helium/L` | `gemini-helium-low` | `"Gemini Helium (Low)"` |
| `Helium/M` | `gemini-helium-medium` | `"Gemini Helium (Medium)"` |
| `Helium/H` | `gemini-helium-high` | `"Gemini Helium (High)"` |
| `Helium/X` | `gemini-helium-xhigh` | `"Gemini Helium (XHigh)"` |
| `Hydrogen/L` | `gemini-4-hydrogen-low` | `"Gemini Hydrogen (Low)"` |
| `Hydrogen/H` | `gemini-4-hydrogen-high` | `"Gemini Hydrogen (High)"` |
| `Neon/L` | `gemini-4-neon-low` | `"Gemini Neon (Low)"` |
| `Neon/M` | `gemini-4-neon-medium` | `"Gemini Neon (Medium)"` |
| `Neon/H` | `gemini-4-neon-high` | `"Gemini Neon (High)"` |
| `Neon/X` | `gemini-4-neon-xhigh` | `"Gemini Neon (XHigh)"` |

- **`/swarm` 模式**：原生 `/swarm` 默认不传 `model`（会继承主对话模型）。本插件通过 `swarm{action:"models"}` 查询可用模型并用 `swarm{action:"add", model:"<slug>"}` 精确钉定每个 worker，同时完整保留原生共享看板并行能力（无重复劳动的独立目标粒度、早期并行 `verifier`、点对点交接、`fork`、worker 子助手、`tasks`/`n` 池及 `channels`）。
- **`invoke_subagent` 模式**：直接传入上表精确显示名驱动 8 个最小权限原生角色（`agents/*.md`，`scout`、`bounded-analyst`、`analyst`、`reviewer` 工具级硬只读）；不要省略 `Model` 或依赖无档位通用别名。

## 子代理如何协作

同一交付物指定一人做整体验收。分片查证记录时，先明确各片覆盖范围；各负责人交回来源、缺口与冲突，由集成负责人核对跨片遗漏。多个交付物共用数字时，先统一数据来源，最后核对跨成品一致性。

输入就绪即可开始，无需等待整组齐备。重叠改动、同一界面以及会修改共享状态的检查同一时间只由一人持有（并发编辑使用 `Workspace: "share"` / `"branch"`；交接前确认上一写入者已停止、写入已落盘并回读结果）。

**每项任务最多直接返修、复验一轮（`invoke_subagent`）。** 主代理可提前将这两项条件步骤分别交给原负责人和复核人，向双方明确身份、检查项、允许修改的范围和高成本测试。队友只能通过 `send_message` 触发事先分配的步骤，不能扩大范围：

1. 检查失败时，复核人通知主代理，并把出错版本、失败检查项和证据直接交给原负责人。
2. 原负责人将修订版和证据交回同一位复核人，其他独立工作继续推进。
3. 复核人向主代理汇报该版本的结论和证据，主代理核对完整交付物并最终验收。

在 **`/swarm`** 中，非盲审的早期 `verifier` 保留原生 `author <-> verifier` 看板交接（`post_message` `@name` 原生唤醒零空闲 token 的 `waiting` 成员直至检查通过，范围/权限漂移或未解决失败时交回 `@coordinator`）。**盲审 `reviewer`** 在首次给出结论前与共享看板保持隔离；需匿名评审或盲审复验时由主代理协调。若缺少授权、容量或工具支持、无法确认送达、范围变更、指令冲突或复验失败，同样交回主代理处理。可在控制面板 **8 个角色** 页查看可视化流程。

## 分工对照表（`00` 监控 + 38 个上游 `v0.10.0` 分支）

每一档均 1:1 同步适用于 `/swarm`（slug）与 `invoke_subagent`（精确显示名）。完整结构化路由表见 [benchmarks/routing-0.10.0.csv](benchmarks/routing-0.10.0.csv)（历史归档：[routing-0.8.1.csv](benchmarks/routing-0.8.1.csv)、[routing-0.8.0.1.csv](benchmarks/routing-0.8.0.1.csv)、[routing-0.8.0.csv](benchmarks/routing-0.8.0.csv)、[routing-0.7.3.csv](benchmarks/routing-0.7.3.csv)）。

| ID | 任务类别 | 角色 | Balance | Quality *(默认)* |
| --- | --- | --- | --- | --- |
| `00` | 卡死看门狗 `monitor`（仅 `/swarm`） | `monitor` | `Helium/M` | `Helium/M` |
| `01` | 任务入口（兜底 / 主协调器） | `primary` | `Neon/H` | `Neon/X` |
| `02` | 固定流程与定界搜索 | `scout`、`bounded-worker` | `Helium/M` | `Helium/H` |
| `03` | 可全量核对的读写与映射 | `scout` | `Helium/L` | `Helium/M` |
| `05` | 仅从图像读取 | `scout` | `Helium/H` | `Helium/H` |
| `09` | 证据判断与既有规则 | `analyst`、`reviewer` | `Neon/M` | `Neon/H` |
| `09p` | 多项专业判断 *（法律/工程低幻觉优先时 Bal 升 `Neon/H`）* | `analyst` | `Helium/X` | `Neon/H` |
| `12` | 按要点综合给定材料（`gdp-pdf`） | `bounded-analyst` | `Neon/L` | `Neon/L` |
| `13` | 单条因果或执行路径 | `bounded-analyst` | `Hydrogen/H` | `Hydrogen/H` |
| `14` | 冲突记录或多路径重建（`mlcr-aa`） | `analyst` | `Helium/X` | `Helium/X` |
| `14c` | 仅凭仓库解释交互路径（`CLI:QA`） | `analyst` | `Neon/H` | `Neon/X` |
| `18` | 相对既定参照的判断 | `bounded-analyst`、`reviewer` | `Hydrogen/H` | `Hydrogen/H` |
| `30` | 争点覆盖与记录保真（`harvey-lab-aa`） | `critical` | `Neon/X` | `Neon/X` |
| `31` | 只验最终答案 | `analyst` | `Neon/M` | `Neon/H` |
| `31h` | 高难闭卷求解（`hle-diamond`） | `analyst`、`critical` | `Neon/M` | `Neon/H` |
| `33` | 已要求高配的离线研究数学 | `critical` | `Neon/X` | `Neon/X` |
| `35` | 工具辅助的研究物理求解（`critpt-v2`；`Carbon/M` 手工备选） | `bounded-analyst` | `Helium/L` | `Helium/M` |
| `37` | 成品与操作 | `implementer` | `Helium/X` | `Neon/H` |
| `38` | 起草与整体改写 *（严格结构/引文/版式时 Qual 升 `Neon/H`）* | `bounded-worker` | `Helium/M` | `Helium/X` |
| `38e` | 局部改稿与审校 | `bounded-worker` | `Helium/M` | `Helium/M` |
| `38v` | 文风与叙事主导的创作（`ToneBench`） | `bounded-worker` | `Hydrogen/L` | `Hydrogen/H` |
| `39` | 软件实现、修复与重构 | `bounded-worker` | `Helium/X` | `Helium/X` |
| `44` | 跨组件集成与完整路径（`CLI:FC`） | `implementer` | `Helium/X` | `Neon/H` |
| `44m` | 工期与预算充足的跨语言等价迁移 | `critical` | `Neon/X` | `Neon/X` |
| `71` | 浏览器三维交互体验 | `implementer` | `Neon/H` | `Neon/X` |
| `73` | 单场景保真与交互（`aa-3d`） | `critical` | `Neon/X` | `Neon/X` |
| `48` | 授权或状态顺序决定成败的操作（`automationbench-aa`） | `operator` | `Helium/X` | `Neon/X` |
| `56` | 终端环境恢复（`CLI:TB`） | `implementer` | `Helium/H` | `Neon/H` |
| `56o` | 其他环境恢复 | `operator`、`implementer` | `Helium/H` | `Helium/X` |
| `52` | 依赖随输入更新的可编辑成品 | `implementer` | `Helium/X` | `Helium/X` |
| `55` | 迭代参数化几何 | `implementer`、`critical` | `Neon/H` | `Neon/X` |
| `57` | 按已知方法科学计算 | `implementer` | `Neon/M` | `Neon/H` |
| `57t` | 需终端验证的科学工作流（`tb-science`） | `implementer`、`critical` | `Neon/H` | `Neon/X` |
| `58` | 数值误差或稳定性 | `implementer`、`critical` | `Neon/H` | `Neon/H` |
| `60` | 新方案、规则与方法 | `critical` | `Neon/H` | `Neon/H` |
| `63` | 研究设计 | `critical` | `Neon/H` | `Neon/X` |
| `64` | 证明、推导与反例 | `critical`、`primary` | `Neon/H` | `Neon/X` |
| `64a` | 已知关键论证 | `analyst`、`critical` | `Neon/M` | `Neon/H` |
| `70` | 交互方案 | `implementer`、`critical` | `Helium/X` | `Neon/H` |

## 8 个最小权限原生子代理角色（`agents/*.md`）

| 角色 | 权限 | 工具白名单 | 职责 |
| :--- | --- | --- | --- |
| `scout` | 严格只读 | `[read_file, search_web]` | 既定范围内的可核验事实搜集与提取 |
| `bounded-analyst` | 严格只读 | `[read_file, search_web]` | 按固定标准核验、单路径代码/日志排查 |
| `analyst` | 严格只读 | `[read_file, search_web]` | 独立分析、权衡冲突约束、跨组件因果重构 |
| `reviewer` | 严格只读 | `[read_file, search_web]` | 独立风险、Diff 或采纳前只读盲审 |
| `bounded-worker` | 读写执行 | `[read_file, edit_file, write_file, run_command, manage_task, search_web]` | 固定目标修改、构建/单测门禁、补全测试 |
| `operator` | 读写执行 | `[read_file, edit_file, write_file, run_command, manage_task, search_web]` | 受状态/权限约束的既定操作流程与终态核验 |
| `implementer` | 读写执行 | `[read_file, edit_file, write_file, run_command, manage_task, search_web]` | 跨模块独立实现、端到端集成与相应验证 |
| `critical` | 读写执行 | `[read_file, edit_file, write_file, run_command, manage_task, search_web]` | 架构、算法、证明等硬骨头攻坚（仅在授权时改文件） |

## 内置图形化控制面板（MCP App UI）

插件自带零依赖的 **Gemini 4 / Helium Presets** 交互面板，由纯 Python 3 标准库 MCP 服务（[bin/presets-mcp-server.py](bin/presets-mcp-server.py)）与单文件预构建前端（[ui/app.html](ui/app.html)）驱动，安装后**无需 `npm install` 或 `pip install`**，即开即用：

- **打开入口**：Antigravity 左侧边栏（**Gemini 4 / Helium Presets**）、右侧辅助面板 **`+`** 菜单，或在对话中直接发 `Open the Gemini 4 / Helium Presets control panel`。
- **一键图形化档位与 Auto-Swarm 开关**：独立切换 **Quality** *(默认)* / **Balance** 档位与 **Auto-Swarm 自动模式** *(默认开启)*，原子化更新 `rules/AGENTS.md`（配合内置 [skills/auto-swarm/SKILL.md](skills/auto-swarm/SKILL.md)）。
- **可视化决策树、路由、角色、基准与自动/一键更新**：中英双语界面，内置随档位实时联动的 **38 分支决策树**（含 `00` 监控）与 `v0.10.0` IIA + `C/p` 选型标记、支持「仅看差异」筛选的路由矩阵、8 角色总览（含**同级返修**流程卡）、2026-12-27 AA 基准图、一键打开 `rules/AGENTS.md`，以及静默**自动检测更新** + **检查更新** + 安全**一键更新**（含 `v0.9.0.1` Windows NTFS 原地事务更新器）。

## 作为 Antigravity 原生插件安装

本仓库根目录**本身就是一个标准 Antigravity 插件**（`plugin.json` + `mcp_config.json` + `skills/auto-swarm/SKILL.md` + `agents/*.md` + `rules/AGENTS.md`），加载后自动热生效（`customization://antigravity-agent-presets`）。

### 方式一：Antigravity CLI 一行安装（最快，默认内置 `quality` 档）

```sh
agy plugin install https://github.com/CyberChun0329/antigravity-agent-presets
```

### 方式二：直接 Git 克隆安装

**全局插件（所有工作区生效）：**

```sh
git clone https://github.com/CyberChun0329/antigravity-agent-presets.git \
  ~/.gemini/config/plugins/antigravity-agent-presets
```

**仅当前项目生效：**

```sh
git clone https://github.com/CyberChun0329/antigravity-agent-presets.git \
  .agents/plugins/antigravity-agent-presets
```

推荐在 **Gemini 4 / Helium Presets** 图形面板中一键切换 `quality` / `balance`（自动保留 Auto-Swarm 状态）。命令行切换并保留 Auto-Swarm：

```sh
{
  cat ~/.gemini/config/plugins/antigravity-agent-presets/profiles/balance.md
  printf '\n'
  cat ~/.gemini/config/plugins/antigravity-agent-presets/profiles/auto-swarm.md
} > ~/.gemini/config/plugins/antigravity-agent-presets/rules/AGENTS.md
```

### 方式三：在 Antigravity 对话中粘贴提示词安装

```text
请从 https://github.com/CyberChun0329/antigravity-agent-presets 安装 Antigravity Agent Presets v0.11.0。

写入前先向我确认缺项：
1. 安装范围：全局插件（~/.gemini/config/plugins/antigravity-agent-presets）或当前项目（.agents/plugins/antigravity-agent-presets）。
2. 档位：balance 或 quality（推荐）。

写入前先用 GetAllPlugins 检查是否存在同名插件、重名技能（auto-swarm）或重名子代理（scout、bounded-analyst、bounded-worker、operator、analyst、implementer、reviewer、critical）；若有冲突先告知我。

确认后：
- 克隆或安装完整插件目录（plugin.json、mcp_config.json、UPSTREAM.json、assets/logo.svg、bin/presets-mcp-server.py、ui/app.html、benchmarks/、profiles/、skills/auto-swarm/SKILL.md、全部 8 个 agents/*.md），并由 profiles/<所选档位>.md 与 profiles/auto-swarm.md 合成 rules/AGENTS.md（除非我要求关闭 Auto-Swarm）；
- 校验 plugin.json 与 mcp_config.json 合法性、skills/auto-swarm/SKILL.md frontmatter（name: auto-swarm、disable-slash-command: true）、全部 8 个 agents/*.md frontmatter（subagent: true、mainAgent: false、最小 tools、不含 model/color），并通过 GetAllPlugins 确认加载成功。
```

## 日常使用推荐姿势

- **默认体验（Auto-Swarm 已开启）**：关闭 Orchestrate Mode，主对话选 `Gemini 4 Neon (XHigh)`（或 `Neon High`），正常提需求即可——纯问答、1–2 步查验和 1–2 文件小改留在主对话直办；常规 3–5 文件改动、1–2 并行切片或作者 + 盲审交接走精确 `invoke_subagent`；≥3 条并行工作流、≥5 个批处理目标、大型跨模块重构/审计或 `/goal` 任务自动拉起 `/swarm` 并按 `v0.10.0` 10 档 pool 精确钉定 worker。
- **长程无人值守任务**：直接发 **`/goal /swarm <你的目标>`**；单次任务不想开 swarm 可直接说“不用 swarm”，或在 **Gemini 4 / Helium Presets** 面板里关掉 Auto-Swarm 开关。

## 上游同步与版本号规则

本仓库以 [CyberChun0329/codex-agent-presets](https://github.com/CyberChun0329/codex-agent-presets)（`main`）为上游方法论、八角色契约与版本基线（同步记录见 [UPSTREAM.json](UPSTREAM.json)：上游 `v0.11.0`，提交 `0c196f6`，本地 Antigravity 版本 **`v0.11.0`**）。

- **版本号同步规则**：跟随上游同步时直接镜像上游 `X.Y.Z` 版本号；若上游版本未动而本仓单独迭代，则追加第四段小版本（如 `X.Y.Z.1`、`X.Y.Z.2`）。完整开发维护规范见 [AGENTS.md](AGENTS.md)。
