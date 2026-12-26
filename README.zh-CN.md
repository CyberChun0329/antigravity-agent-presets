# Antigravity Agent Presets（Gemini 4 / Helium）

**v0.9.0.1** *（上游基线 `v0.9.0`）* · [English](README.md)

面向 **Google Antigravity** 的原生插件，提供基于 AA 实证数据的 **Gemini 4 / Helium**（`Helium`、`Hydrogen`、`Neon`、`Carbon`）子代理与 `/swarm` 分工预设，沿用 [codex-agent-presets](https://github.com/CyberChun0329/codex-agent-presets)（`v0.9.0`）的归一化平方损失选型框架（`dQ² + w × dC²`）、按验收条件分流决策树、`v0.9.0` 多轮协作规范与八角色契约。

每一项选型均以 [Gemini 4 / Helium 评测依据](EVIDENCE.zh-CN.md) 与 [可复算 AA 评测数据](benchmarks/README.zh-CN.md)（`2026-12-19` 同口径快照、16 个 Gemini 变体、`AutomationBench v1.5` 300 题、10 行 `Antigravity CLI v2.1` 及 `v0.8.0.1` 平方损失复算）为实证基础。

> [!IMPORTANT]
> **默认已开启 Auto-Swarm 自动模式（`skills/auto-swarm/SKILL.md` + `rules/AGENTS.md`）。**
> 开启 **Auto-Swarm** 后，插件按校准后的三档阶梯执行并统一使用 **Option B** 精确钉定（`Helium/M-H-X`、`Hydrogen/H`、`Neon/M-H`）：纯问答、1–2 步查验和 1–2 文件小改留在**主对话直办**；单模块任务、常规 3–5 文件改动、1–2 条并行切片或作者 + 盲审交接走精确 **`invoke_subagent`**（零 swarm 启动开销，且 `scout`/`reviewer` 等角色工具级硬只读）；重型协作（≥3 条并行工作流、≥5 个批处理目标、大型跨模块重构/审计或 `/goal` 长程任务）自动触发 **`/swarm`**。你也可以随时手打 `/swarm` / `/goal /swarm`，或在 **Gemini 4 / Helium Presets** 面板中一键开关 Auto-Swarm。

## 为什么收敛为两档 + Option B（6 档 Worker 池）？

Gemini Helium（`2026-12-18` 发布，API 标价与 Hydrogen 相同：`$1.50/$7.50/$0.075` / 1M）在编码、终端、自动化、Briefcase 成品和 CritPt 上全面领先 Hydrogen——**但盲目 1:1 替换会在两类场景显著退步**：只读仓库问答（`SWE-Atlas-QnA`：`Helium/H` `46.0%` vs `Hydrogen/H` `54.6%`）、知识幻觉（`Omniscience`：`15.8–19.9%` vs `Hydrogen/H` `8.7%` 与 `Neon/H` `13.9%`），以及 `GDP.pdf`（`Helium/H-X` 回退 `-5.6pp / -4.6pp`）。因此 Option B 收敛为 **6 档 Worker 池**：

- **启用 Worker**：`Helium/M`、`Helium/H`、`Helium/X`、`Hydrogen/H`（专责单路径追踪与 Balance 只读仓库问答）、`Neon/M`、`Neon/H`。
- **排除 Worker**：`Minimal`、`Low`、`Hydrogen/M`、`Hydrogen/X`、`Neon/X`（仅主对话）及 `Carbon`（仅手动 CritPt 特例）。

两个聚焦档位完整覆盖 Pareto 最优空间，没有任何凑数档位：

| 档位 | 偏好 | 主对话 / Coordinator | Swarm Worker 重心 |
| :--- | --- | --- | --- |
| [Balance](profiles/balance.md) | 最高质量/额度性价比（基准档） | `gemini-4-neon-high`（或 `xhigh`） | **`Helium/M-H-X`** + `Hydrogen/H` 追踪/问答 + `Neon/M` 评审/科学/HLE + `Neon/H` E2E 与架构 |
| [Quality](profiles/quality.md) *(默认)* | 为任务相关质量付费，同时避免 worker `Neon/X` 溢价 | `gemini-4-neon-xhigh` | **`Helium/X`** 编码/操作/成品 + `Helium/H` 门禁 + `Helium/M` 检索/改写 + `Hydrogen/H` 追踪 + `Neon/M` `GDP.pdf` + `Neon/H` 盲审/恢复/E2E/科学/HLE |

## `/swarm` 与 `invoke_subagent` 统一精确模型钉定

`/swarm` 与 `invoke_subagent` 对全部 6 档 Option B 模型与推理强度均实现 **1:1 精确钉定**（`2026-12-21` 实测确认）：

| 档位 | `/swarm` `model` slug | `invoke_subagent` 精确 `Model` 显示名 |
| :--- | --- | --- |
| `Helium/M` | `gemini-helium-medium` | `"Gemini Helium (Medium)"` |
| `Helium/H` | `gemini-helium-high` | `"Gemini Helium (High)"` |
| `Helium/X` | `gemini-helium-xhigh` | `"Gemini Helium (XHigh)"` |
| `Hydrogen/H` | `gemini-4-hydrogen-high` | `"Gemini Hydrogen (High)"` |
| `Neon/M` | `gemini-4-neon-medium` | `"Gemini Neon (Medium)"` |
| `Neon/H` | `gemini-4-neon-high` | `"Gemini Neon (High)"` |

- **`/swarm` 模式**：原生 `/swarm` 默认不传 `model`（会继承主对话模型）。本插件通过 `swarm{action:"models"}` 查询可用模型并用 `swarm{action:"add", model:"<slug>"}` 精确钉定每个 worker，同时叠加共享看板并行能力（无重复劳动的独立目标粒度、早期并行 `verifier`、点对点交接、`fork`、worker 子助手、`tasks`/`n` 池及 `channels`）。
- **`invoke_subagent` 模式**：直接传入上表精确显示名驱动 8 个最小权限原生角色（`agents/*.md`，`scout`、`bounded-analyst`、`analyst`、`reviewer` 工具级硬只读）；不要省略 `Model` 或依赖无档位通用别名。

## 子代理如何协作

一项工作所需的输入就绪后就可以开始，无需等待整组齐备。结果返回或检查失败时，可独立开展的后续工作并行推进，并在角色、权限、模型档位和上下文仍匹配时交回原负责人继续处理（`/swarm` 中处于 `waiting` 状态的成员不消耗 token）。例如，一个子代理在出错的版本上复现问题，另一个在独立的 `Workspace: "share"` / `"branch"` 副本里修复。重叠写入、同一界面以及会修改共享状态的检查同一时间只由一个负责人执行；交接控制权前，先确认上一写入者已停止、待落盘写入已完成并回读结果。

在线队友可在各自权限范围内通过 `/swarm` 看板或 `send_message` 交换发现与阻塞（同级代理不能扩大范围或授权越界工作）。来源变化后，相关负责人会复核受影响的结果——例如数据修订后，图表和据此得出的结论都可能需要更新。合并后由一个集成负责人对照原始要求检查整体结果（包括分工之间的衔接缺口），主代理最终验收。盲审者在所有通道保持隔离，只接收约定的材料和审查标准。

## 分工对照表（17 行 Option B）

每一档均 1:1 同步适用于 `/swarm`（slug）与 `invoke_subagent`（精确显示名）。

| # | 任务类别 | 角色 | Balance | Quality *(默认)* |
| --- | :--- | --- | --- | --- |
| `01` | 卡死看门狗 `monitor`（仅 `/swarm`） | `monitor` | `Helium/M` | `Helium/M` |
| `02` | 字面读写、字段整理、既定范围搜证 | `scout` | `Helium/M` | `Helium/M` |
| `03` | 汇集给定材料明示事实的文档综合（`GDP.pdf`） | `bounded-analyst` | `Helium/M` | `Neon/M` |
| `04` | 单路径代码/日志排查、对照参照复核 | `bounded-analyst` | `Hydrogen/H` | `Hydrogen/H` |
| `05` | 已定主张文字改写与编辑 | `bounded-worker` | `Helium/M` | `Helium/M` |
| `06` | 构建、测试、ABI 与既定校验门禁 | `bounded-worker` | `Helium/H` | `Helium/H` |
| `07` | 单组件功能实现/修复/重构（带契约测试） | `bounded-worker` | `Helium/X` | `Helium/X` |
| `08` | 按既定步骤执行并跟踪状态/权限的多步操作 *（仅最高完成率优先时 Qual 升 `Neon/H`）* | `operator` | `Helium/H` | `Helium/X` |
| `09` | 取证与规则判断、独立只读盲审（Diff / 风险） | `analyst`、`reviewer` | `Neon/M` | `Neon/H` |
| `10` | 冲突记录或跨组件交互路径重构 *（Balance 纯只读仓库问答可用 `Hydrogen/H`）* | `analyst` | `Neon/M` | `Neon/H` |
| `11` | 终端主导的失效环境恢复 *（预算紧张时 Qual 可用 `Helium/X`）* | `implementer` | `Helium/H` | `Neon/H` |
| `12` | 非终端探索式工具任务、可编辑/视觉密集成品交付 | `implementer` | `Helium/H` | `Helium/X` |
| `13` | 跨模块端到端代码集成（单一 E2E 负责人） | `implementer` | `Neon/H` | `Neon/H` |
| `14` | 科学计算与数值验证 *（误差界或稳定性决定验收时 Balance 升 `Neon/H`）* | `implementer`、`critical` | `Neon/M` | `Neon/H` |
| `15` | 答案固定的困难推理题 | `analyst`、`critical` | `Neon/M` | `Neon/H` |
| `16` | CritPt 离线研究级物理题 | `critical` | `Helium/M` | `Helium/M` |
| `17` | 系统契约、原创架构、视觉/交互方案、证明/推导/反例 *（仅关键步骤明确时降档；仅跑既定检查器归入 `06` `Helium/H`）* | `critical` / 主对话 | `Neon/H` *（步骤明确证明：`Neon/M`）* | `Neon/H` *（缺关键推理证明：主对话 `Neon/X`）* |

完整结构化路由表见 [benchmarks/routing-0.8.1.csv](benchmarks/routing-0.8.1.csv)（历史归档：[routing-0.8.0.1.csv](benchmarks/routing-0.8.0.1.csv)、[routing-0.8.0.csv](benchmarks/routing-0.8.0.csv)、[routing-0.7.3.csv](benchmarks/routing-0.7.3.csv)）。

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
- **一键图形化档位与 Auto-Swarm 开关**：独立切换 **Quality** *(默认)* / **Balance** 档位与 **Auto-Swarm 自动模式** *(默认开启)*——原子化更新 `rules/AGENTS.md` 并配合内置 [skills/auto-swarm/SKILL.md](skills/auto-swarm/SKILL.md)，让重型协作（≥3 并行工作流、≥5 批处理目标、大型跨模块重构/审计或 `/goal` 任务）自动开启 `/swarm`，常规 3–5 文件改动 / 1–2 切片 / 作者 + 盲审交接走精确 `invoke_subagent`，问答与 1–2 文件小改留在主对话直办，下一轮立即生效，自动适配亮/暗主题。
- **可视化决策树、路由、角色、基准与自动/一键更新**：中英双语界面（自动随宿主语言切换，右上角可手切 `中 / EN`），内置随档位实时联动的**可视化决策树**（统一展示同步适用于 `/swarm` 与 `invoke_subagent` 的 Option B 精确档位，点击任意分支展开 AA 实证依据）、支持「仅看差异」筛选的 17 项分工矩阵、8 角色工具白名单总览、11 项 AA Pareto 柱状图（同屏对比得分、单题费用、平均耗时、`AutomationBench v1.5` 护栏违规数及 `v0.8.0.1` 平方损失选型，含 10 行 `Antigravity CLI v2.1`）、一键在侧边栏打开 `rules/AGENTS.md`，以及打开面板时静默**自动检测更新** + 手动**检查更新** + 安全**一键更新**（自动保留你当前选中的档位与 Auto-Swarm 开关状态）。

## 作为 Antigravity 原生插件安装

本仓库根目录**本身就是一个标准 Antigravity 插件**（`plugin.json` + `mcp_config.json` + `skills/auto-swarm/SKILL.md` + `agents/*.md` + `rules/AGENTS.md`）。放进 Antigravity 插件目录后**下一轮自动热加载生效、无需重启**，并可直接在 Customizations 页面一键开关（`customization://antigravity-agent-presets`）。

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

在 `quality`（默认）和 `balance` 之间切换，推荐直接在 **Gemini 4 / Helium Presets** 图形面板中点击开关（自动保留你的 Auto-Swarm 开关状态）。若通过命令行切换并保留 Auto-Swarm：

```sh
{
  cat ~/.gemini/config/plugins/antigravity-agent-presets/profiles/balance.md
  printf '\n'
  cat ~/.gemini/config/plugins/antigravity-agent-presets/profiles/auto-swarm.md
} > ~/.gemini/config/plugins/antigravity-agent-presets/rules/AGENTS.md
```

### 方式三：在 Antigravity 对话中粘贴提示词安装

```text
请从 https://github.com/CyberChun0329/antigravity-agent-presets 安装 Antigravity Agent Presets v0.9.0.1。

写入前先向我确认缺项：
1. 安装范围：全局插件（~/.gemini/config/plugins/antigravity-agent-presets）或当前项目（.agents/plugins/antigravity-agent-presets）。
2. 档位：balance 或 quality（推荐）。

写入前先用 GetAllPlugins 检查是否存在同名插件、重名技能（auto-swarm）或重名子代理（scout、bounded-analyst、bounded-worker、operator、analyst、implementer、reviewer、critical）；若有冲突先告知我。

确认后：
- 克隆或安装完整插件目录（plugin.json、mcp_config.json、UPSTREAM.json、assets/logo.svg、bin/presets-mcp-server.py、ui/app.html、benchmarks/、profiles/、skills/auto-swarm/SKILL.md、全部 8 个 agents/*.md），并由 profiles/<所选档位>.md 与 profiles/auto-swarm.md 合成 rules/AGENTS.md（除非我要求关闭 Auto-Swarm）；
- 校验 plugin.json 与 mcp_config.json 合法性、skills/auto-swarm/SKILL.md frontmatter（name: auto-swarm、disable-slash-command: true）、全部 8 个 agents/*.md frontmatter（subagent: true、mainAgent: false、最小 tools、不含 model/color），并通过 GetAllPlugins 确认加载成功。
```

## 日常使用推荐姿势

- **默认体验（Auto-Swarm 已开启）**：关闭 Orchestrate Mode，主对话选 `Gemini 4 Neon (XHigh)`（或 `Neon High`），正常提需求即可——纯问答、1–2 步查验和 1–2 文件小改留在主对话直办；常规 3–5 文件改动、1–2 并行切片或作者 + 盲审交接走精确 `invoke_subagent`；≥3 条并行工作流、≥5 个批处理目标、大型跨模块重构/审计或 `/goal` 任务自动拉起 `/swarm` 并按 Option B 精确钉定 worker（`Helium/M-H-X` / `Hydrogen/H` / `Neon/M-H`）。
- **长程无人值守任务**：直接发 **`/goal /swarm <你的目标>`**（组合其他 Skill 时写 `/goal /swarm /<skill> <目标>`）；单次任务不想开 swarm 可直接说“不用 swarm”，或在 **Gemini 4 / Helium Presets** 面板里关掉 Auto-Swarm 开关。

## 上游同步与版本号规则

本仓库以 [CyberChun0329/codex-agent-presets](https://github.com/CyberChun0329/codex-agent-presets)（`main`）为上游方法论、八角色契约与版本基线（同步记录见 [UPSTREAM.json](UPSTREAM.json)：上游 `v0.9.0`，提交 `203858d`，本地 Antigravity 修订 **`v0.9.0.1`**）。

- **版本号同步规则**：跟随上游同步时直接镜像上游 `X.Y.Z` 版本号；若上游版本未动而本仓单独迭代，则追加第四段小版本（如 `0.8.0.1`、`0.8.0.2`）。完整开发维护规范见 [AGENTS.md](AGENTS.md)。
