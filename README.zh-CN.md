# Antigravity Agent Presets（Gemini 4）

**v0.8.0** *（上游基线 `v0.8.0`）* · [English](README.md)

面向 **Google Antigravity** 的原生插件，提供基于 AA 实证数据的 **Gemini 4**（`Hydrogen`、`Neon`、`Carbon`）子代理与 `/swarm` 分工预设，沿用 [codex-agent-presets](https://github.com/CyberChun0329/codex-agent-presets)（`v0.8.0`）的归一化平方损失选型框架（`dQ² + w × dC²`）、按验收条件分流决策树与八角色契约。

每一项选型均以 [Gemini 4 评测依据](EVIDENCE.zh-CN.md) 与 [可复算 AA 评测数据](benchmarks/README.zh-CN.md)（`2026-12-10` 快照、`169/169` 费用核对通过 + `v0.8.0` 平方损失与端点敏感性复算）为实证基础。

> [!IMPORTANT]
> **默认已开启 Auto-Swarm 自动模式（`skills/auto-swarm/SKILL.md` + `rules/AGENTS.md`）。**
> 在 Antigravity 中，普通 `invoke_subagent` 受限于粗粒度枚举（`flash` / `pro` / `inherit`），主对话开 `Neon XHigh` 时无法为子代理指定 `Neon Medium` 或 `Neon High`；开启 **Auto-Swarm** 后，非琐碎工程任务（≥3 文件改动、多模块并行、系统优化/审计，或实现 + 独立测试/盲审）默认自动触发 `/swarm` 并按档位精确钉定每个 worker（`Hydrogen Medium/High`、`Neon Medium/High`），仅纯问答、1–2 步查验和 1–2 文件小改留在普通对话。你也可以随时手打 `/swarm` / `/goal /swarm`，或在 **Gemini 4 Presets** 面板中一键开关 Auto-Swarm。

## 为什么收敛为两档（而不是四档）？

OpenAI 体系有 15 个有效候选组合（价格横跨 50 倍），需要四档区分；而在 Gemini 4 的 AA 实证数据中，剔除跌出 Pareto 前沿的 `Hydrogen/X`（10 项核心基准 8 项被支配、6 项行业指数 0 次上榜）、常规 `Carbon`（8/10 项与 6/6 行业指数全被 `Neon` 支配）及收益递减且在文档/合规上回退的 worker `Neon/X` 后，真正有价值的 worker 模型池正好收敛为 **4 个档位**（`Hydrogen/M`、`Hydrogen/H`、`Neon/M`、`Neon/H`）。

因此两个聚焦档位就完整覆盖了最优空间，没有任何凑数档位：

| 档位 | 偏好 | 主对话 / Coordinator | Swarm Worker 重心 |
| :--- | --- | --- | --- |
| [Balance](profiles/balance.md) | 最高质量/额度性价比（基准档） | `gemini-4-neon-high`（或 `xhigh`） | **`Neon/M`** + `Hydrogen/M-H`，E2E 集成与架构用 `Neon/H` |
| [Quality](profiles/quality.md) *(默认)* | 为任务相关质量付费，同时避免 worker XHigh 退化 | `gemini-4-neon-xhigh` | **`Neon/H`** + `Neon/M` 单组件 + `Hydrogen/H` 门禁 + `Hydrogen/M` 检索/看门狗 |

## Antigravity 双控制面（一套插件同时适配）

1. **`/swarm` 模式（满血精确指派）**
   - 原生 `/swarm` 默认不传 `model`，主对话用 `Neon XHigh` 时会把所有 worker 全部开成 `Neon XHigh`；
   - 启用本插件后，Coordinator 保持 `Neon XHigh` 统筹，task worker 通过 `swarm{action:"models"}` 查询可用模型并用 `swarm{action:"add", model:...}` 精确钉定在 `gemini-4-hydrogen-medium`、`gemini-4-hydrogen-high`、`gemini-4-neon-medium`、`gemini-4-neon-high` 上，同时完整保留 `/swarm` 第 1 轮并行垂直切片与 `inherit`/`share` 提速机制。
2. **普通 `invoke_subagent` 模式（对齐真实运行时映射的优雅折叠）**
   - 经本机 213 次真实调用实测：
     - `"flash"` → `gemini-4-hydrogen-tiered-high`（**Hydrogen High**）
     - `"pro"` → `gemini-4-hydrogen-tiered-xhigh`（**Hydrogen XHigh**，*不是* Neon，且在 8/10 项核心基准跌出前沿）
     - `"inherit"` → 1:1 继承父对话模型与档位（**Neon XHigh** 或 **Neon High**）
   - 两档均默认避开 `"pro"`，Hydrogen 任务走 `"flash"`、Neon 任务走 `"inherit"`，并配套 8 个最小权限原生角色（`scout`、`bounded-analyst`、`analyst`、`reviewer` 工具级硬只读）。

## 分工对照表

| 任务类别 | 角色 | Balance（`/swarm`） | Quality *(默认，`/swarm`)* | `invoke_subagent` |
| :--- | --- | --- | --- | --- |
| 卡死看门狗 `monitor`、字面读写、字段整理、既定范围搜证、CritPt 物理题 | `monitor`、`scout`、`critical` | `Hydrogen/M` | `Hydrogen/M` | `"flash"` |
| 汇集给定材料明示事实的文档综合 | `bounded-analyst` | `Hydrogen/M` | `Neon/H` | `"flash"`（balance）/ `"inherit"`（quality） |
| 单路径代码/日志排查、对照参照复核、已定主张改写、构建/单测门禁 | `bounded-analyst`、`bounded-worker` | `Hydrogen/H` | `Hydrogen/H` | `"flash"` |
| 终端主导的失效环境恢复并复跑失败检查 | `implementer` | `Hydrogen/H` | `Neon/H` | `"flash"`（balance）/ `"inherit"`（quality） |
| 常规单组件功能实现/修复/重构（带契约测试） | `bounded-worker` | `Neon/M` | `Neon/M` | `"flash"`（固定规格）/ `"inherit"`（复杂） |
| 按既定步骤执行并跟踪状态/权限的多步操作 | `operator` | `Neon/M` | `Neon/H` | `"inherit"` |
| 取证与规则判断、独立只读盲审（Diff / 风险） | `analyst`、`reviewer` | `Neon/M` | `Neon/H` | `"inherit"` |
| 冲突记录或跨组件交互路径重构 | `analyst` | `Neon/M` | `Neon/H` | `"inherit"` |
| 非终端探索式工具任务、可编辑/视觉密集成品交付 | `implementer` | `Neon/M` | `Neon/H` | `"inherit"` |
| 困难跨模块端到端代码集成（单一 E2E 负责人） | `implementer` | `Neon/H` | `Neon/H` | `"inherit"` |
| 科学计算与数值验证 *（误差界或稳定性决定验收时 Balance 升 `Neon/H`）* | `implementer`、`critical` | `Neon/M` | `Neon/H` | `"inherit"` |
| 答案固定的困难推理题 | `analyst`、`critical` | `Neon/M` | `Neon/H` | `"inherit"` |
| 系统契约、原创架构、视觉/交互方案、持续困难证明与推导 | `critical` / 主对话 | `Neon/H` | `Neon/H`（或主对话 `Neon/X`） | `"inherit"`（或主对话） |

完整结构化路由表见 [benchmarks/routing-0.8.0.csv](benchmarks/routing-0.8.0.csv)（历史归档：[routing-0.7.3.csv](benchmarks/routing-0.7.3.csv)）。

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

插件自带零依赖的 **Gemini 4 Presets** 交互面板，由纯 Python 3 标准库 MCP 服务（[bin/presets-mcp-server.py](bin/presets-mcp-server.py)）与单文件预构建前端（[ui/app.html](ui/app.html)）驱动，安装后**无需 `npm install` 或 `pip install`**，即开即用：

- **打开入口**：Antigravity 左侧边栏（**Gemini 4 Presets**）、右侧辅助面板 **`+`** 菜单，或在对话中直接发 `Open the Gemini 4 Presets control panel`。
- **一键图形化档位与 Auto-Swarm 开关**：独立切换 **Quality** *(默认)* / **Balance** 档位与 **Auto-Swarm 自动模式** *(默认开启)*——原子化更新 `rules/AGENTS.md` 并配合内置 [skills/auto-swarm/SKILL.md](skills/auto-swarm/SKILL.md)，让多模块并行或需独立盲审的复杂任务自动开启 `/swarm`（简单问答和单文件改动保持普通对话），下一轮立即生效，自动适配亮/暗主题。
- **可视化决策树、路由、角色、基准与自动/一键更新**：中英双语界面（自动随宿主语言切换，右上角可手切 `中 / EN`），内置随档位和控制面实时联动的**可视化决策树**（点击任意分支展开 AA 实证依据）、支持「仅看差异」筛选的 17 项分工矩阵、8 角色工具白名单总览、11 项 AA Pareto 柱状图（同屏对比得分、单题费用、平均耗时、护栏违规数及 `v0.8.0` 平方损失选型，含 `Antigravity CLI v2.1`）、一键在侧边栏打开 `rules/AGENTS.md`，以及打开面板时静默**自动检测更新** + 手动**检查更新** + 安全**一键更新**（自动保留你当前选中的档位与 Auto-Swarm 开关状态）。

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

在 `quality`（默认）和 `balance` 之间切换，推荐直接在 **Gemini 4 Presets** 图形面板中点击开关（自动保留你的 Auto-Swarm 开关状态）。若通过命令行切换并保留 Auto-Swarm：

```sh
{
  cat ~/.gemini/config/plugins/antigravity-agent-presets/profiles/balance.md
  printf '\n'
  cat ~/.gemini/config/plugins/antigravity-agent-presets/profiles/auto-swarm.md
} > ~/.gemini/config/plugins/antigravity-agent-presets/rules/AGENTS.md
```

### 方式三：在 Antigravity 对话中粘贴提示词安装

```text
请从 https://github.com/CyberChun0329/antigravity-agent-presets 安装 Antigravity Agent Presets v0.8.0。

写入前先向我确认缺项：
1. 安装范围：全局插件（~/.gemini/config/plugins/antigravity-agent-presets）或当前项目（.agents/plugins/antigravity-agent-presets）。
2. 档位：balance 或 quality（推荐）。

写入前先用 GetAllPlugins 检查是否存在同名插件、重名技能（auto-swarm）或重名子代理（scout、bounded-analyst、bounded-worker、operator、analyst、implementer、reviewer、critical）；若有冲突先告知我。

确认后：
- 克隆或安装完整插件目录（plugin.json、mcp_config.json、UPSTREAM.json、assets/logo.svg、bin/presets-mcp-server.py、ui/app.html、benchmarks/、profiles/、skills/auto-swarm/SKILL.md、全部 8 个 agents/*.md），并由 profiles/<所选档位>.md 与 profiles/auto-swarm.md 合成 rules/AGENTS.md（除非我要求关闭 Auto-Swarm）；
- 校验 plugin.json 与 mcp_config.json 合法性、skills/auto-swarm/SKILL.md frontmatter（name: auto-swarm、disable-slash-command: true）、全部 8 个 agents/*.md frontmatter（subagent: true、mainAgent: false、最小 tools、不含 model/color），并通过 GetAllPlugins 确认加载成功。
```

## 日常使用推荐姿势

- **默认体验（Auto-Swarm 已开启）**：关闭 Orchestrate Mode，主对话选 `Gemini 4 Neon (XHigh)`（或 `Neon High`），正常提需求即可——纯问答和 1–2 个文件小改留在普通对话，≥3 文件改动、多模块开发/优化/审计或需要独立测试/盲审的任务会自动拉起 `/swarm` 并按档位精确钉定 worker。
- **长程无人值守任务**：直接发 **`/goal /swarm <你的目标>`**（组合其他 Skill 时写 `/goal /swarm /<skill> <目标>`）；单次任务不想开 swarm 可直接说“不用 swarm”，或在 **Gemini 4 Presets** 面板里关掉 Auto-Swarm 开关。

## 上游同步与版本号规则

本仓库以 [CyberChun0329/codex-agent-presets](https://github.com/CyberChun0329/codex-agent-presets)（`main`）为上游方法论、八角色契约与版本基线（同步记录见 [UPSTREAM.json](UPSTREAM.json)，当前对齐 `v0.8.0`）。

- **版本号同步规则**：跟随上游同步时直接镜像上游 `X.Y.Z` 版本号；若上游版本未动而本仓单独迭代，则追加第四段小版本（如 `0.7.3.1`、`0.7.3.2`）。完整开发维护规范见 [AGENTS.md](AGENTS.md)。
