import {
  App,
  McpUiMessageResultSchema,
  applyDocumentTheme,
  applyHostFonts,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';

interface RoleInfo {
  name: string;
  description: string;
  readOnly: boolean;
  tools: string[];
}

interface RoutingRow {
  id: string;
  category: string;
  scenario: string;
  role: string;
  balance: string;
  quality: string;
  invoke_subagent_collapse: string;
  benchmark: string;
  qualification?: string;
}

interface BenchPoint {
  pair: string;
  model: string;
  effort: string;
  quality: number;
  usd_per_task: number | null;
  seconds?: number | null;
  violations?: number;
  pareto: boolean;
}

interface BenchPanel {
  slug: string;
  label: string;
  unit: string;
  v080?: { balance?: string; quality?: string };
  points: BenchPoint[];
}

interface PresetState {
  version: string;
  upstreamVersion: string;
  activeProfile: 'balance' | 'quality' | 'custom';
  autoSwarm: boolean;
  rulesBytes: number;
  rulesUri?: string;
  updatedAt?: string;
  message?: string;
  roles: RoleInfo[];
  routing: RoutingRow[];
  benchmarks: BenchPanel[];
}

interface RepoUpdateStatus {
  repo: string;
  localVersion: string;
  latestTag?: string | null;
  latestVersion: string | null;
  hasUpdate: boolean;
  releaseUrl: string;
  error: string | null;
}

interface UpdateReport {
  checkedAt: string;
  cached?: boolean;
  plugin: RepoUpdateStatus;
  upstream: RepoUpdateStatus;
  canApplyUpdate?: boolean;
  updateCommand: string;
}

interface ApplyUpdateResult {
  oldVersion: string;
  newVersion: string;
  method: 'git' | 'tarball';
  preservedProfile: string;
  serverChanged: boolean;
  state: PresetState;
}

interface TreeBranch {
  id: string;
  conditionZh: string;
  conditionEn: string;
  roles: string;
  readOnly: boolean;
  balanceSwarmZh: string;
  balanceSwarmEn: string;
  qualitySwarmZh: string;
  qualitySwarmEn: string;
  subagentZh: string;
  subagentEn: string;
  noteZh: string;
  noteEn: string;
  evidenceZh: string;
  evidenceEn: string;
}

type Lang = 'zh' | 'en';

const TREE_BRANCHES: TreeBranch[] = [
  {
    id: 'lookup',
    conditionZh: '看门狗监控、字面读写、字段整理、既定范围搜证、已定主张改写或 CritPt 物理题',
    conditionEn: 'Monitor, literal ops, field mapping, bounded search, settled writing, or CritPt physics',
    roles: 'monitor · scout · bounded-worker · critical',
    readOnly: false,
    balanceSwarmZh: 'Helium/M',
    balanceSwarmEn: 'Helium/M',
    qualitySwarmZh: 'Helium/M',
    qualitySwarmEn: 'Helium/M',
    subagentZh: 'Gemini Helium (Medium) / flash',
    subagentEn: 'Gemini Helium (Medium) / flash',
    noteZh: 'scout 只读 / 改写与 CritPt 可读写 · 避免继承主对话 Neon/X',
    noteEn: 'scout read-only / edits & CritPt read-write · avoids inheriting Neon/X',
    evidenceZh: 'Helium/M 在低成本检索、已定写作 (AA-Briefcase 1518 Elo / 1750 呈现 / $0.92 / 5.3m) 与 CritPt v2 (78.6%/$0.24/1.6m · Hard 62.5%/$0.30/1.9m) 严格支配 Hydrogen/M；代码场景避开 Helium/M。',
    evidenceEn: 'Helium/M strictly dominates Hydrogen/M on bounded search, settled writing (AA-Briefcase 1518 Elo / 1750 pres / $0.92 / 5.3m), and CritPt v2 (78.6%/$0.24/1.6m · Hard 62.5%/$0.30/1.9m); avoid Helium/M for coding.',
  },
  {
    id: 'trace',
    conditionZh: '单路径代码/日志溯源与既定参照复核（Option B 专长保留）',
    conditionEn: 'Single-path code/log trace & fixed-reference review (Option B specialist)',
    roles: 'bounded-analyst',
    readOnly: true,
    balanceSwarmZh: 'Hydrogen/H',
    balanceSwarmEn: 'Hydrogen/H',
    qualitySwarmZh: 'Hydrogen/H',
    qualitySwarmEn: 'Hydrogen/H',
    subagentZh: 'Gemini Hydrogen (High)',
    subagentEn: 'Gemini Hydrogen (High)',
    noteZh: '严格只读 · 专门规避 Helium 在仓库问答与幻觉率上的两项短板',
    noteEn: 'Strict read-only · retained to avoid Helium repo Q&A & hallucination gaps',
    evidenceZh: 'Antigravity CLI SWE-Atlas-QnA 上 Hydrogen/H 达 54.6%，领先 Helium/H (46.0%) +8.6pp 且高于 Helium/X (50.8%)；Omniscience 幻觉率仅 8.7%（Helium 为 15.8–19.9%）。',
    evidenceEn: 'On CLI SWE-Atlas-QnA, Hydrogen/H scores 54.6% (+8.6pp vs Helium/H 46.0%, +3.8pp vs Helium/X 50.8%) and cuts Omniscience hallucination to 8.7% (vs Helium 15.8–19.9%).',
  },
  {
    id: 'docqa',
    conditionZh: '基于给定材料综合明示事实的文档问答（GDP.pdf）',
    conditionEn: 'Document synthesis combining facts stated in supplied material (GDP.pdf)',
    roles: 'bounded-analyst',
    readOnly: true,
    balanceSwarmZh: 'Helium/M',
    balanceSwarmEn: 'Helium/M',
    qualitySwarmZh: 'Neon/M',
    qualitySwarmEn: 'Neon/M',
    subagentZh: 'Gemini Helium (Medium) / Gemini Neon (Medium)',
    subagentEn: 'Gemini Helium (Medium) / Gemini Neon (Medium)',
    noteZh: '两档差异 · 避开 Helium/H–X 高思考倒退 -5.6/-4.6pp',
    noteEn: 'Profile diff · warns Helium/H–X regress -5.6/-4.6pp',
    evidenceZh: 'GDP.pdf 上 Balance 选用 Helium/M (42.0%/$0.16)；Helium/H–X 分别倒退 -5.6pp/-4.6pp 至 36.4–37.4%，因此 Quality 档改用 Neon/M (43.2%/$0.35/1.7m)。',
    evidenceEn: 'On GDP.pdf, Balance uses Helium/M (42.0%/$0.16); Helium/H–X regress -5.6pp/-4.6pp to 36.4–37.4%, so Quality switches to Neon/M (43.2%/$0.35/1.7m).',
  },
  {
    id: 'gates-term',
    conditionZh: '构建/单测/ABI 门禁与终端主导的失效环境恢复',
    conditionEn: 'Build/test/ABI gates & terminal-led environment recovery',
    roles: 'bounded-worker · implementer',
    readOnly: false,
    balanceSwarmZh: 'Helium/H',
    balanceSwarmEn: 'Helium/H',
    qualitySwarmZh: 'Helium/H (门禁) / Neon/H (恢复)',
    qualitySwarmEn: 'Helium/H (gates) / Neon/H (recovery)',
    subagentZh: 'Gemini Helium (High) / Gemini Neon (High)',
    subagentEn: 'Gemini Helium (High) / Gemini Neon (High)',
    noteZh: '门禁两档均 Helium/H · 预算紧张的 Quality 恢复可用 Helium/X (61.6%)',
    noteEn: 'Gates stay Helium/H · budget-tight Quality recovery may use Helium/X (61.6%)',
    evidenceZh: 'Terminal-Bench 4.1 上 Helium/H 赢得 Balance（II 58.1%/$2.45/7.3m · CLI 59.1%/$1.13 cache=1）；Quality 恢复保留 Neon/H（II 63.6% · CLI 64.6%）。',
    evidenceEn: 'On Terminal-Bench 4.1, Helium/H wins Balance (II 58.1%/$2.45/7.3m · CLI 59.1%/$1.13 cache=1); Quality recovery keeps Neon/H (II 63.6% · CLI 64.6%).',
  },
  {
    id: 'single-comp',
    conditionZh: '常规单组件功能实现、修复或重构（含契约测试）',
    conditionEn: 'Ordinary single-component feature, fix, or refactor with contract tests',
    roles: 'bounded-worker',
    readOnly: false,
    balanceSwarmZh: 'Helium/X',
    balanceSwarmEn: 'Helium/X',
    qualitySwarmZh: 'Helium/X',
    qualitySwarmEn: 'Helium/X',
    subagentZh: 'Gemini Helium (XHigh)',
    subagentEn: 'Gemini Helium (XHigh)',
    noteZh: '双料冠军 · 切忌降级 Helium/M（FC2.0 跌至 23.8%）· 并行写用 share',
    noteEn: 'Wins II & CLI FC2.0 · never drop to Helium/M (23.8%) · share for parallel edits',
    evidenceZh: '不同于被支配的 Hydrogen/X，Helium/X 赢得 II FrontierCode 2.0 (40.2%/$3.32/6.9m) 与原生 CLI FC2.0 (39.7%/$0.95 cache=1)；Helium/M 在 FC2.0 骤降至 23.8% (CLI v2.1 33.8%)。',
    evidenceEn: 'Unlike dominated Hydrogen/X, Helium/X wins II FrontierCode 2.0 (40.2%/$3.32/6.9m) & native CLI FC2.0 (39.7%/$0.95 cache=1); Helium/M drops to 23.8% (CLI v2.1 33.8%).',
  },
  {
    id: 'ops-artifacts',
    conditionZh: '受状态/权限约束的多步操作、非终端探索工具流与可编辑/视觉成品交付',
    conditionEn: 'State/permission workflows, exploratory tool flows & editable/visual deliverables',
    roles: 'operator · implementer',
    readOnly: false,
    balanceSwarmZh: 'Helium/H',
    balanceSwarmEn: 'Helium/H',
    qualitySwarmZh: 'Helium/X',
    qualitySwarmEn: 'Helium/X',
    subagentZh: 'Gemini Helium (High) / Gemini Helium (XHigh)',
    subagentEn: 'Gemini Helium (High) / Gemini Helium (XHigh)',
    noteZh: '两档差异 · Automation v1.5 最低违规 & AA-Briefcase 冠军档',
    noteEn: 'Profile diff · lowest Automation v1.5 violations & AA-Briefcase leader',
    evidenceZh: 'AutomationBench v1.5 (300 题)：Helium/H (80.5%/$0.20) 赢 Balance，Helium/X (85.2%/$0.32/2.9m) 仅 49 违规（比 Neon/H 69 少 29%）。AA-Briefcase 上 Helium/X 达 1753 Elo (1884 呈现 / 60.1% rubric / $3.10) 反超 Neon/X (1693 Elo) 且费用减半；MKA 53.8%/$2.11。',
    evidenceEn: 'AutomationBench v1.5 (300 tasks): Helium/H (80.5%/$0.20) wins Balance; Helium/X (85.2%/$0.32/2.9m) hits 49 violations (29% fewer than Neon/H 69). AA-Briefcase: Helium/X 1753 Elo (1884 pres / 60.1% rubric / $3.10) beats Neon/X (1693 Elo) at half cost; MKA 53.8%/$2.11.',
  },
  {
    id: 'review',
    conditionZh: '取证与规则判断、冲突记录重构、独立 Diff / 风险盲审',
    conditionEn: 'Evidence & rule judgment, conflicting reconstruction, or independent blind review',
    roles: 'analyst · reviewer',
    readOnly: true,
    balanceSwarmZh: 'Neon/M (纯仓库问答用 Hydrogen/H)',
    balanceSwarmEn: 'Neon/M (Hydrogen/H for pure repo Q&A)',
    qualitySwarmZh: 'Neon/H',
    qualitySwarmEn: 'Neon/H',
    subagentZh: 'Gemini Neon (Medium) / Gemini Neon (High)',
    subagentEn: 'Gemini Neon (Medium) / Gemini Neon (High)',
    noteZh: '严格只读 · 盲审仅传目标、验收标准与实际 Diff',
    noteEn: 'Strict read-only · blind review hides prior verdicts & rationale',
    evidenceZh: 'Omniscience 上 Neon/M (51.1) 与 Neon/H (53.8 · 13.9% 幻觉率) 领先 Helium (15.8–18.1% 幻觉率)；Balance 下纯只读仓库问答可用 Hydrogen/H (SWE-Atlas-QnA 54.6%)。',
    evidenceEn: 'On Omniscience, Neon/M (51.1) & Neon/H (53.8 · 13.9% hallucination) outperform Helium (15.8–18.1%); Balance pure read-only repo Q&A may use Hydrogen/H (SWE-Atlas-QnA 54.6%).',
  },
  {
    id: 'e2e-sci',
    conditionZh: '跨模块端到端集成、科学数值验证或困难固定答案推理',
    conditionEn: 'Demanding cross-module E2E, scientific validation, or hard fixed-answer QA',
    roles: 'implementer · analyst · critical',
    readOnly: false,
    balanceSwarmZh: 'Neon/M (E2E/误差界用 Neon/H)',
    balanceSwarmEn: 'Neon/M (Neon/H for E2E / error bounds)',
    qualitySwarmZh: 'Neon/H',
    qualitySwarmEn: 'Neon/H',
    subagentZh: 'Gemini Neon (Medium) / Gemini Neon (High) · inherit',
    subagentEn: 'Gemini Neon (Medium) / Gemini Neon (High) · inherit',
    noteZh: '跨模块 E2E 单一负责人 · 科学计算若误差/稳定性主导验收，Balance 升 Neon/H',
    noteEn: 'Single E2E owner · Balance escalates to Neon/H when error bounds/stability govern',
    evidenceZh: '跨模块 E2E 保留 Neon/H（II FC2.0 43.3% · CLI 55.2% / FC 41.4% / TB 64.6%）。TB-Science：Neon/M (54.8%/$4.93) 与 Neon/H (65.7%/$10.15) 优于 Helium/H–X；HLE-Diamond：Neon/M (63.6%/$0.28) 与 Neon/H (68.4%/$0.74) 支配 Helium。',
    evidenceEn: 'Demanding E2E keeps Neon/H (II FC2.0 43.3% · CLI 55.2% / FC 41.4% / TB 64.6%). TB-Science: Neon/M (54.8%/$4.93) & Neon/H (65.7%/$10.15) beat Helium/H–X; HLE-Diamond: Neon/M (63.6%/$0.28) & Neon/H (68.4%/$0.74) dominate Helium.',
  },
  {
    id: 'critical',
    conditionZh: '系统契约、原创架构、视觉/交互设计或持续证明',
    conditionEn: 'System contracts, original architecture, visual/interaction design, or sustained proofs',
    roles: 'critical · Primary',
    readOnly: false,
    balanceSwarmZh: 'Neon/H',
    balanceSwarmEn: 'Neon/H',
    qualitySwarmZh: 'Neon/H (主对话 Neon/X)',
    qualitySwarmEn: 'Neon/H (Primary Neon/X)',
    subagentZh: 'Gemini Neon (High) / inherit (primary)',
    subagentEn: 'Gemini Neon (High) / inherit (primary)',
    noteZh: 'Worker 封顶 Neon/H · 主对话保留 Neon/X · 排除 Carbon / Neon/X 派发给 Worker',
    noteEn: 'Workers cap at Neon/H · primary keeps Neon/X · never pin Carbon / Neon/X to workers',
    evidenceZh: 'Option B 将 Worker 上限维持在 Neon/H，避免给 Worker 派发更贵的 Neon/X 或 Carbon；主对话协调器继续使用 Neon/X（Quality）或 Neon/H–X（Balance）。',
    evidenceEn: 'Option B caps workers at Neon/H to avoid spawning pricier Neon/X or Carbon workers, while the primary coordinator keeps Neon/X (Quality) or Neon/H–X (Balance).',
  },
];

const COPY = {
  zh: {
    title: 'Gemini 4 & Helium Presets',
    loading: '正在加载 Gemini 4 & Helium 预设面板…',
    loadFailedTitle: '无法加载 Gemini 4 & Helium 预设面板',
    retry: '重试',
    active: '当前',
    qualityName: 'Quality 质量档',
    balanceName: 'Balance 平衡档',
    customName: '自定义',
    recommended: '默认推荐',
    quotaSaver: '省额优选',
    qualityDesc:
      '主对话保持 <strong>Neon XHigh</strong>；Worker 采用 Option B 六档池：主力 <strong>Helium M/H/X</strong>（单组件/操作/成品），溯源问答保留 <strong>Hydrogen H</strong>，审查/科研/E2E 用 <strong>Neon H</strong>（文档 QA 用 <strong>Neon M</strong>）。排除 Minimal/Low/Hy-M·X/N-X/Carbon。',
    balanceDesc:
      '最高质量/额度性价比：<strong>Helium M/H/X</strong> 覆盖监控/检索/文档/门禁/单组件/操作/成品，<strong>Hydrogen H</strong> 专攻仓库溯源问答，<strong>Neon M/H</strong> 留给审查、科研与跨模块 E2E。',
    coordinator: '主对话',
    workerPool: 'Worker 池',
    refresh: '刷新',
    viewRules: '查看规则',
    checkUpdates: '检查更新',
    checkingUpdates: '检查中…',
    updateNow: '一键更新',
    updatingNow: '更新中…',
    updatePluginLabel: '本插件',
    updateUpstreamLabel: '上游基线',
    upToDate: '已是最新',
    newVersion: (v: string) => `发现 v${v}`,
    checkFailed: '检查失败',
    openRelease: '查看 Release',
    copyUpdateCmd: '复制命令',
    updateCmdCopied: '已复制更新命令。',
    updateCmdFallback: '请手动复制上方更新命令。',
    updateDone: (v: string, restart: boolean) =>
      restart
        ? `已更新到 v${v}（保留当前档位与 Auto-Swarm 设置）；后端有变动，请在 MCP Servers 设置重启服务或重开面板生效。`
        : `已更新到 v${v}（保留当前档位与 Auto-Swarm 设置）— 规则下一轮生效，重开面板可加载最新 UI。`,
    closePanel: '关闭',
    customBanner:
      '检测到 <code>rules/AGENTS.md</code> 已被手动修改。点击下方 Quality 或 Balance 卡片可一键恢复标准预设。',
    autoSwarmTitle: 'Auto-Swarm 自动模式',
    autoSwarmOn: '已开启',
    autoSwarmOff: '已关闭',
    autoSwarmDescOn:
      '非琐碎工程任务默认自动开启 <code>/swarm</code>（≥3 文件、多模块并行，或实现 + 独立验证/盲审，自动套用当前档位精确 Gemini 4 & Helium 钉定）；仅纯问答与 1–2 文件小改留在普通对话。',
    autoSwarmDescOff:
      '已关闭自动触发。复杂多模块任务仍可手动输入 <code>/swarm</code> 或 <code>/goal /swarm</code> 解锁精确 Gemini 4 & Helium 模型钉定。',
    toastAutoSwarm: (on: boolean) =>
      on
        ? '已开启 Auto-Swarm 自动模式 — 下一轮对话生效。'
        : '已关闭 Auto-Swarm 自动模式 — 下一轮对话生效。',
    tabTree: '决策树',
    tabRouting: '分工矩阵',
    tabRoles: '8 个角色',
    tabBench: 'AA 实证',
    surfaceSwarm: '/swarm 精确指派',
    surfaceSubagent: 'invoke_subagent 折叠',
    diffOnly: '仅看差异',
    treeHintSwarm: (p: string) =>
      `按 <strong>${p}</strong> 档实时映射（点击任意分支查看 AA 实证依据）`,
    treeHintSubagent:
      '已授权时优先传显式模型名（如 "Gemini Helium (XHigh)" / "Gemini Hydrogen (High)" / "Gemini Neon (Medium/High)"）；粗粒度回退用 "flash" / "inherit"（避开 "pro"）',
    treeRootTitle: '收到任务 · 主代理先做范围判定',
    treeRootSub: '简单单步、一次查验即可收口？',
    treeDirectYes: '是 → 主对话直接完成',
    treeDirectMeta: (isQual: boolean) =>
      isQual
        ? 'Primary Neon/X · 不开多余子代理'
        : 'Primary Neon/H–X · 不开多余子代理',
    treeDelegateNo: (autoOn: boolean) =>
      autoOn
        ? '否 → Auto-Swarm 自动拉起 /swarm，按决定验收的核心因素分叉（并行切片自第 1 轮启动）'
        : '否 → 按决定验收的核心因素分叉委派（并行切片自第 1 轮启动）',
    treeGateTitle: '收口门禁 · 主代理实证验收 + 独立只读盲审',
    treeGateSub:
      '核对真实文件版本与命令输出；并行编辑用 share/branch 隔离；Worker 池严格限于 Option B 6 档（He/M·H·X · Hy/H · N/M·H），绝不派发 Minimal/Low、Hydrogen/M·X、Neon/X 或 Carbon。',
    showingSwarm: (p: string) =>
      `当前显示 <strong>${p}</strong> 档的 /swarm Worker 模型（点击行展开 AA 依据）`,
    showingSubagent:
      '显式模型名优先（"Gemini Helium (Medium/High/XHigh)" 等），粗粒度回退用 "flash" / "inherit"（避开 "pro"）',
    colTask: '任务与角色',
    colSwarm: '/swarm Worker',
    colSubagent: 'invoke_subagent',
    readOnly: '只读',
    readWrite: '读写执行',
    rolesSummary: (ro: number, rw: number) =>
      `${ro} 个严格只读角色（无写/命令权限） · ${rw} 个读写执行角色`,
    takeaways: [
      { title: 'Option B 六档池', body: 'He/M·H·X 主力；仅在仓库溯源问答保留 Hy/H' },
      { title: 'Helium/X 登顶前沿', body: '赢 FC2.0 (40.2%/CLI 39.7%)、Automation (49 违规) 与 Briefcase (1753 Elo)' },
      { title: '规避两项已知短板', body: 'SWE-Atlas (Hy/H 54.6% > He/H 46.0%) · 幻觉率与 GDP.pdf 高思考回退' },
    ],
    benchFooter: 'AA 2026-12-19 · 得分 / 单题费 / 均时',
    benchFormula: (b: string, q: string) =>
      `<span class="formula-label">v0.8.0.1 平方损失 (dQ²+w·dC²)</span><span class="formula-chip">Balance <code>${esc(b)}</code></span><span class="formula-chip">Quality <code>${esc(q)}</code></span>`,
    violUnit: (n: number) => `${n} 违规`,
    pareto: '前沿',
    dominated: '被支配',
    toastRefreshed: '已刷新实时插件状态。',
    toastSwitched: (p: string, b: number) =>
      `已切换至 ${p}（${b.toLocaleString()} B）— 下一轮对话自动生效。`,
    toastOpenedRules: '已在侧边栏打开 rules/AGENTS.md。',
    toastOpenRulesUnavailable: '当前全局视图无侧边文件面板，请在会话侧边栏打开。',
    toastErr: (m: string) => `操作失败：${m}`,
    otherBal: '平衡档',
    otherQual: '质量档',
    emptyDiff: '两档在此视图无差异。',
  },
  en: {
    title: 'Gemini 4 & Helium Presets',
    loading: 'Loading Gemini 4 & Helium Presets…',
    loadFailedTitle: 'Failed to load Gemini 4 & Helium Presets',
    retry: 'Retry',
    active: 'Active',
    qualityName: 'Quality',
    balanceName: 'Balance',
    customName: 'Custom',
    recommended: 'Recommended',
    quotaSaver: 'Quota Saver',
    qualityDesc:
      'Primary stays <strong>Neon XHigh</strong>; Option B 6-tier workers center on <strong>Helium M/H/X</strong> (single-comp/ops/briefcase), keep <strong>Hydrogen H</strong> for repo Q&amp;A &amp; trace, and use <strong>Neon H</strong> for review/science/E2E (<strong>Neon M</strong> for GDP.pdf). No Minimal/Low/Hy-M·X/N-X/Carbon.',
    balanceDesc:
      'Best quality-to-quota ratio: <strong>Helium M/H/X</strong> handles monitor, lookup, GDP.pdf, gates, single-comp, ops &amp; deliverables; <strong>Hydrogen H</strong> covers repo Q&amp;A; <strong>Neon M/H</strong> owns review, science &amp; E2E.',
    coordinator: 'Coordinator',
    workerPool: 'Worker pool',
    refresh: 'Refresh',
    viewRules: 'Open Rules',
    checkUpdates: 'Check Updates',
    checkingUpdates: 'Checking…',
    updateNow: 'Update Now',
    updatingNow: 'Updating…',
    updatePluginLabel: 'Plugin',
    updateUpstreamLabel: 'Upstream',
    upToDate: 'Up to date',
    newVersion: (v: string) => `v${v} available`,
    checkFailed: 'Check failed',
    openRelease: 'Release Notes',
    copyUpdateCmd: 'Copy Cmd',
    updateCmdCopied: 'Copied update command to clipboard.',
    updateCmdFallback: 'Copy the update command shown above.',
    updateDone: (v: string, restart: boolean) =>
      restart
        ? `Updated to v${v} (active profile & Auto-Swarm preserved). Backend changed — restart the MCP server or reopen Antigravity to load it.`
        : `Updated to v${v} (active profile & Auto-Swarm preserved) — rules apply next turn; reopen panel for latest UI.`,
    closePanel: 'Dismiss',
    customBanner:
      'Custom <code>rules/AGENTS.md</code> detected — click Quality or Balance below to restore a standard preset.',
    autoSwarmTitle: 'Auto-Swarm Mode',
    autoSwarmOn: 'ON',
    autoSwarmOff: 'OFF',
    autoSwarmDescOn:
      'Defaults to <code>/swarm</code> for non-trivial engineering work (3+ files, parallel modules, or implementation + independent testing/blind review) with exact Gemini 4 &amp; Helium pinning; skips only for Q&amp;A and small 1–2 file edits.',
    autoSwarmDescOff:
      'Automatic activation is off. You can still type <code>/swarm</code> or <code>/goal /swarm</code> manually for exact Gemini 4 &amp; Helium model pinning.',
    toastAutoSwarm: (on: boolean) =>
      on
        ? 'Auto-Swarm enabled — takes effect next turn.'
        : 'Auto-Swarm disabled — takes effect next turn.',
    tabTree: 'Decision Tree',
    tabRouting: 'Routing',
    tabRoles: '8 Roles',
    tabBench: 'AA Benchmarks',
    surfaceSwarm: '/swarm Exact Pinning',
    surfaceSubagent: 'invoke_subagent Collapse',
    diffOnly: 'Diff only',
    treeHintSwarm: (p: string) =>
      `Live <strong>${p}</strong> mapping (click any branch to inspect AA evidence)`,
    treeHintSubagent:
      'Use explicit model names when authorized (e.g. "Gemini Helium (XHigh)", "Gemini Hydrogen (High)", "Gemini Neon (Medium/High)"); coarse fallback: "flash" / "inherit" (avoid "pro")',
    treeRootTitle: 'Incoming Task · Scope Check in Primary',
    treeRootSub: 'Can a single direct step answer or verify it?',
    treeDirectYes: 'Yes → Handle Directly in Primary',
    treeDirectMeta: (isQual: boolean) =>
      isQual
        ? 'Primary Neon/X · skip subagent overhead'
        : 'Primary Neon/H–X · skip subagent overhead',
    treeDelegateNo: (autoOn: boolean) =>
      autoOn
        ? 'No → Auto-Swarm launches /swarm automatically by what governs acceptance (parallel slices from turn 1)'
        : 'No → Route by What Governs Acceptance (launch parallel slices from turn 1)',
    treeGateTitle: 'Acceptance Gate · Evidence Check + Independent Blind Review',
    treeGateSub:
      'Verify real file versions and command outputs; isolate parallel writes with share/branch; keep workers inside Option B 6 tiers (He/M·H·X · Hy/H · N/M·H) — exclude Minimal/Low, Hydrogen/M·X, Neon/X, and Carbon.',
    showingSwarm: (p: string) =>
      `Showing <strong>${p}</strong> /swarm worker models (click any row for AA rationale)`,
    showingSubagent:
      'Prefer explicit names ("Gemini Helium (Medium/High/XHigh)", etc.) when authorized; coarse fallback: "flash" / "inherit" (avoid "pro")',
    colTask: 'Task & Role',
    colSwarm: '/swarm Worker',
    colSubagent: 'invoke_subagent',
    readOnly: 'Read-Only',
    readWrite: 'Read + Write',
    rolesSummary: (ro: number, rw: number) =>
      `${ro} strict read-only roles (no write/shell tools) · ${rw} execution roles`,
    takeaways: [
      { title: 'Option B 6-tier pool', body: 'He/M·H·X core; keeps Hy/H for repo Q&A & single-path trace' },
      { title: 'Helium/X on frontier', body: 'Wins FC2.0 (40.2%/CLI 39.7%), Automation (49 viol) & Briefcase (1753 Elo)' },
      { title: 'Guards 2 weak spots', body: 'SWE-Atlas (Hy/H 54.6% > He/H 46.0%) · Omniscience & GDP.pdf H–X drop' },
    ],
    benchFooter: 'AA 2026-12-19 · Score / Cost / Time',
    benchFormula: (b: string, q: string) =>
      `<span class="formula-label">v0.8.0.1 squared-loss (dQ²+w·dC²)</span><span class="formula-chip">Balance <code>${esc(b)}</code></span><span class="formula-chip">Quality <code>${esc(q)}</code></span>`,
    violUnit: (n: number) => `${n} viol`,
    pareto: 'Pareto',
    dominated: 'Dom',
    toastRefreshed: 'Refreshed live plugin state.',
    toastSwitched: (p: string, b: number) =>
      `Switched to ${p} (${b.toLocaleString()} B) — takes effect next turn.`,
    toastOpenedRules: 'Opened rules/AGENTS.md in side pane.',
    toastOpenRulesUnavailable: 'Side-pane file view is unavailable in the global sidebar.',
    toastErr: (m: string) => `Action failed: ${m}`,
    otherBal: 'Bal',
    otherQual: 'Qual',
    emptyDiff: 'No differences between profiles in this view.',
  },
} as const;

const app = new App({ name: 'Gemini 4 Presets', version: '0.8.0.2' }, {});

let state: PresetState | null = null;
let bootError: string | null = null;
let connected = false;
let booting = false;
let updateReport: UpdateReport | null = null;
let showUpdateCard = false;
let checkingUpdates = false;
let revealUpdateCard = false;
let applyingUpdate = false;
let lang: Lang = navigator.language?.toLowerCase().startsWith('zh') ? 'zh' : 'en';
let langPinnedByUser = false;
let activeTab: 'tree' | 'routing' | 'roles' | 'benchmarks' = 'tree';
let routingSurface: 'swarm' | 'subagent' = 'swarm';
let diffOnly = false;
let selectedBranchId: string | null = null;
let expandedRowId: string | null = null;
let selectedBench = 'antigravity-agent-2-1';
let busyProfile: string | null = null;
let busyAutoSwarm = false;
let toastText: string | null = null;
let toastKind: 'ok' | 'warn' = 'ok';
let toastTimer: number | null = null;
let canSendMessage = false;
let canOpenLinks = false;

const rootEl = document.getElementById('app')!;

function esc(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg: string, kind: 'ok' | 'warn' = 'ok', durationMs?: number) {
  toastText = msg;
  toastKind = kind;
  render();
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  const timeout = durationMs ?? (kind === 'warn' ? 9000 : 3600);
  toastTimer = window.setTimeout(() => {
    toastText = null;
    render();
  }, timeout);
}

function isMutating(): boolean {
  return Boolean(busyProfile || busyAutoSwarm || applyingUpdate);
}

function extractToolError(res: { content?: unknown }, fallback: string): string {
  const first = (res.content as Array<{ text?: string }> | undefined)?.[0]?.text;
  return first && first.trim() ? first.trim() : fallback;
}

function pillClass(val: string): string {
  const firstOpt = val.trim().toLowerCase().split(/\s+\/\s+/)[0] || '';
  const match = (s: string): string | null => {
    // Check Helium BEFORE Hydrogen/Neon so display names & slash tokens map accurately
    if (/helium(?:\/x|[-_\s]\(?xhigh)/.test(s)) return 'pill-helium-x';
    if (/helium(?:\/h|[-_\s]\(?high)/.test(s)) return 'pill-helium-h';
    if (/helium(?:\/m|[-_\s]\(?medium)/.test(s)) return 'pill-helium-m';
    if (/neon(?:\/m|[-_\s]\(?medium)/.test(s)) return 'pill-neon-m';
    if (/neon(?:\/h|[-_\s]\(?high)/.test(s)) return 'pill-neon-h';
    if (/hydrogen(?:\/m|[-_\s]\(?medium)/.test(s)) return 'pill-hydro-m';
    if (/hydrogen(?:\/h|[-_\s]\(?high)/.test(s)) return 'pill-hydro-h';
    if (/\binherit\b/.test(s)) return 'pill-neon-h';
    if (/\bflash\b/.test(s)) return 'pill-hydro-h';
    return null;
  };
  const beforeParen = firstOpt.split('(')[0] || '';
  return match(beforeParen) || match(firstOpt) || match(val.trim().toLowerCase()) || 'pill-neutral';
}

function formatScore(val: number, unit: string): string {
  if (unit === 'fraction') return `${(val * 100).toFixed(1)}%`;
  if (unit === 'Elo rating') return `${val.toFixed(0)} Elo`;
  return val.toFixed(2);
}

function formatCost(c: number | null): string {
  if (c === null || Number.isNaN(c)) return '—';
  if (c < 0.1) return `$${c.toFixed(3)}`;
  return `$${c.toFixed(2)}`;
}

function formatTime(sec?: number | null): string {
  if (sec === undefined || sec === null || Number.isNaN(sec)) return '';
  const rounded = Math.round(sec);
  if (rounded < 60) return `${rounded}s`;
  return `${(sec / 60).toFixed(1)}m`;
}

async function switchProfile(profile: 'balance' | 'quality') {
  if (isMutating() || !state) return;
  if (state.activeProfile === profile) return;
  const t = COPY[lang];
  busyProfile = profile;
  render();
  try {
    const res = await app.callServerTool({
      name: 'app_set_profile',
      arguments: { profile },
    });
    const sc = res.structuredContent as PresetState | undefined;
    if (sc && !res.isError) {
      state = sc;
      const pLabel = profile === 'quality' ? t.qualityName : t.balanceName;
      showToast(t.toastSwitched(pLabel, sc.rulesBytes));
    } else if (res.isError) {
      showToast(t.toastErr(extractToolError(res, 'server returned error')), 'warn');
    }
  } catch (err) {
    showToast(t.toastErr(err instanceof Error ? err.message : String(err)), 'warn');
  } finally {
    busyProfile = null;
    render();
  }
}

async function toggleAutoSwarm() {
  if (isMutating() || !state) return;
  const t = COPY[lang];
  const next = !state.autoSwarm;
  busyAutoSwarm = true;
  render();
  try {
    const res = await app.callServerTool({
      name: 'app_set_auto_swarm',
      arguments: { enabled: next },
    });
    const sc = res.structuredContent as PresetState | undefined;
    if (sc && !res.isError) {
      state = sc;
      showToast(t.toastAutoSwarm(Boolean(sc.autoSwarm)));
    } else if (res.isError) {
      showToast(t.toastErr(extractToolError(res, 'failed to toggle Auto-Swarm')), 'warn');
    }
  } catch (err) {
    showToast(t.toastErr(err instanceof Error ? err.message : String(err)), 'warn');
  } finally {
    busyAutoSwarm = false;
    render();
  }
}

async function refreshState() {
  const t = COPY[lang];
  try {
    const res = await app.callServerTool({ name: 'app_get_state', arguments: {} });
    const sc = res.structuredContent as PresetState | undefined;
    if (sc) {
      state = sc;
      showToast(t.toastRefreshed);
    }
  } catch (err) {
    showToast(t.toastErr(err instanceof Error ? err.message : String(err)), 'warn');
  }
}

async function openRulesFile() {
  const t = COPY[lang];
  if (!state?.rulesUri) return;
  try {
    const res = await app.request(
      {
        method: 'com.google.antigravity/toggle-aux-pane',
        params: { tabType: 'fileView', uri: state.rulesUri },
      },
      McpUiMessageResultSchema,
    );
    if (res?.isError) {
      showToast(t.toastOpenRulesUnavailable, 'warn');
    } else {
      showToast(t.toastOpenedRules);
    }
  } catch {
    showToast(t.toastOpenRulesUnavailable, 'warn');
  }
}

async function runCheckUpdates(silent = false) {
  if (!silent) revealUpdateCard = true;
  if (checkingUpdates) {
    if (!silent) render();
    return;
  }
  const t = COPY[lang];
  checkingUpdates = true;
  if (!silent) render();
  try {
    const res = await app.callServerTool({
      name: 'app_check_updates',
      arguments: { force: !silent },
    });
    const sc = res.structuredContent as UpdateReport | undefined;
    if (sc && sc.plugin && sc.upstream && !res.isError) {
      updateReport = sc;
      if (revealUpdateCard || sc.plugin.hasUpdate || sc.upstream.hasUpdate) {
        showUpdateCard = true;
      }
    } else if (revealUpdateCard && res.isError) {
      showToast(t.toastErr(extractToolError(res, 'update check failed')), 'warn');
    }
  } catch (err) {
    if (revealUpdateCard) {
      showToast(t.toastErr(err instanceof Error ? err.message : String(err)), 'warn');
    }
  } finally {
    checkingUpdates = false;
    revealUpdateCard = false;
    render();
  }
}

async function runApplyUpdate() {
  if (isMutating() || checkingUpdates) return;
  const t = COPY[lang];
  applyingUpdate = true;
  render();
  try {
    const res = await app.callServerTool({
      name: 'app_apply_update',
      arguments: {},
    });
    if (res.isError) {
      showToast(t.toastErr(extractToolError(res, 'update failed')), 'warn');
      return;
    }
    const sc = res.structuredContent as ApplyUpdateResult | undefined;
    if (sc?.state) {
      state = sc.state;
      showUpdateCard = false;
      updateReport = null;
      const restartNeeded = Boolean(sc.serverChanged);
      showToast(
        t.updateDone(sc.newVersion, restartNeeded),
        'ok',
        restartNeeded ? 9000 : 5000,
      );
    }
  } catch (err) {
    showToast(t.toastErr(err instanceof Error ? err.message : String(err)), 'warn');
  } finally {
    applyingUpdate = false;
    render();
  }
}

async function openExternalRelease(url: string) {
  if (!canOpenLinks || !url) return;
  try {
    await app.openLink({ url });
  } catch {
    // Ignore if host blocks external open
  }
}

async function copyUpdateCommand() {
  const t = COPY[lang];
  const cmd = updateReport?.updateCommand;
  if (!cmd) return;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(cmd);
      showToast(t.updateCmdCopied);
      return;
    }
  } catch {
    // Fallback below
  }
  const codeEl = document.getElementById('update-cmd-input') as HTMLInputElement | null;
  if (codeEl) {
    codeEl.focus();
    codeEl.select();
    try {
      const ok = document.execCommand('copy');
      if (ok) {
        showToast(t.updateCmdCopied);
        return;
      }
    } catch {
      // Ignore
    }
  }
  showToast(t.updateCmdFallback, 'warn');
  const inputAfter = document.getElementById('update-cmd-input') as HTMLInputElement | null;
  if (inputAfter) {
    inputAfter.focus();
    inputAfter.select();
  }
}

function renderUpdateCard(report: UpdateReport): string {
  const t = COPY[lang];
  const renderRow = (label: string, r: RepoUpdateStatus) => {
    const badgeCls = r.error ? 'upd-err' : r.hasUpdate ? 'upd-new' : 'upd-ok';
    const badgeText = r.error
      ? t.checkFailed
      : r.hasUpdate && r.latestVersion
        ? t.newVersion(r.latestVersion)
        : t.upToDate;
    const verInfo = r.error
      ? `v${esc(r.localVersion)} · ${esc(r.error)}`
      : `v${esc(r.localVersion)}${r.latestVersion ? ` → v${esc(r.latestVersion)}` : ''}`;
    const linkBtn =
      canOpenLinks && !r.error
        ? `<button class="link-btn" data-open-url="${esc(r.releaseUrl)}">${esc(t.openRelease)}</button>`
        : '';
    return `
      <div class="update-row">
        <div class="update-row-left">
          <span class="update-label">${esc(label)}</span>
          <span class="update-ver">${verInfo}</span>
        </div>
        <div class="update-row-right">
          <span class="upd-badge ${badgeCls}">${esc(badgeText)}</span>
          ${linkBtn}
        </div>
      </div>`;
  };

  const cmdBlock =
    report.plugin.hasUpdate && report.canApplyUpdate !== false
      ? `<div class="update-cmd-row">
           <button class="primary-btn" id="btn-apply-update" ${isMutating() || checkingUpdates ? 'disabled' : ''}>${esc(applyingUpdate ? t.updatingNow : t.updateNow)}</button>
           <input id="update-cmd-input" class="update-cmd-input" type="text" readonly value="${esc(report.updateCommand)}" />
           <button class="icon-btn" id="btn-copy-update">${esc(t.copyUpdateCmd)}</button>
         </div>`
      : '';

  return `
    <section class="update-card" aria-label="Update status">
      <div class="update-head">
        <strong>${esc(t.checkUpdates)}</strong>
        <button class="close-btn" id="btn-close-update" title="${esc(t.closePanel)}">×</button>
      </div>
      ${renderRow(t.updatePluginLabel, report.plugin)}
      ${renderRow(t.updateUpstreamLabel, report.upstream)}
      ${cmdBlock}
    </section>`;
}

function renderSurfaceToolbar(s: PresetState, showDiffBtn: boolean, hintHtml: string): string {
  const t = COPY[lang];
  const diffCount = s.routing.filter((r) => r.balance !== r.quality).length;
  return `
    <div class="toolbar">
      <div class="toolbar-controls">
        <div class="seg-control" role="tablist" aria-label="Control surface">
          <button class="seg-btn ${routingSurface === 'swarm' ? 'active' : ''}" role="tab" aria-selected="${routingSurface === 'swarm'}" data-surface="swarm">${esc(t.surfaceSwarm)}</button>
          <button class="seg-btn ${routingSurface === 'subagent' ? 'active' : ''}" role="tab" aria-selected="${routingSurface === 'subagent'}" data-surface="subagent">${esc(t.surfaceSubagent)}</button>
        </div>
        ${
          showDiffBtn && routingSurface === 'swarm'
            ? `<button class="filter-pill ${diffOnly ? 'active' : ''}" id="btn-diff-only" aria-pressed="${diffOnly}">${esc(t.diffOnly)} (${diffCount})</button>`
            : ''
        }
      </div>
      <span class="muted-note">${hintHtml}</span>
    </div>`;
}

function renderTreeTab(s: PresetState): string {
  const t = COPY[lang];
  const isQuality = s.activeProfile !== 'balance';
  const profileLabel = isQuality ? t.qualityName : t.balanceName;
  const hint =
    routingSurface === 'swarm'
      ? t.treeHintSwarm(profileLabel)
      : esc(t.treeHintSubagent);

  const branchesHtml = TREE_BRANCHES.map((b) => {
    const qSwarm = lang === 'zh' ? b.qualitySwarmZh : b.qualitySwarmEn;
    const bSwarm = lang === 'zh' ? b.balanceSwarmZh : b.balanceSwarmEn;
    const subLabel = lang === 'zh' ? b.subagentZh : b.subagentEn;
    const activeModel =
      routingSurface === 'swarm'
        ? isQuality
          ? qSwarm
          : bSwarm
        : subLabel;
    const altModel =
      routingSurface === 'swarm'
        ? isQuality
          ? bSwarm
          : qSwarm
        : '';
    const isDiff = routingSurface === 'swarm' && altModel !== activeModel;
    const isSelected = selectedBranchId === b.id;
    const condition = lang === 'zh' ? b.conditionZh : b.conditionEn;
    const note = lang === 'zh' ? b.noteZh : b.noteEn;
    const evidence = lang === 'zh' ? b.evidenceZh : b.evidenceEn;

    return `
      <div class="tree-leaf-wrap ${isSelected ? 'leaf-selected' : ''}">
        <button class="tree-leaf ${isDiff ? 'leaf-diff' : ''}" data-branch-id="${esc(b.id)}" aria-expanded="${isSelected}">
          <div class="leaf-main">
            <div class="leaf-cond">${esc(condition)}</div>
            <div class="leaf-meta">
              <code class="role-chip">${esc(b.roles)}</code>
              <span class="access-dot ${b.readOnly ? 'ro' : 'rw'}">${esc(b.readOnly ? t.readOnly : t.readWrite)}</span>
              <span class="leaf-note">${esc(note)}</span>
            </div>
          </div>
          <div class="leaf-target">
            <span class="model-pill ${pillClass(activeModel)}">${esc(activeModel)}</span>
            ${isDiff ? `<span class="diff-hint">${isQuality ? t.otherBal : t.otherQual}: ${esc(altModel)}</span>` : ''}
          </div>
        </button>
        ${isSelected ? `<div class="leaf-evidence">${esc(evidence)}</div>` : ''}
      </div>`;
  }).join('');

  return `
    ${renderSurfaceToolbar(s, false, hint)}
    <div class="dtree">
      <div class="tree-node tree-root">
        <div class="node-title">${esc(t.treeRootTitle)}</div>
        <div class="node-sub">${esc(t.treeRootSub)}</div>
      </div>

      <div class="tree-fork">
        <div class="tree-branch-direct">
          <div class="direct-pill-row">
            <span class="branch-tag tag-yes">${esc(t.treeDirectYes)}</span>
            <span class="muted-note">${esc(t.treeDirectMeta(isQuality))}</span>
          </div>
        </div>

        <div class="tree-branch-delegate">
          <div class="delegate-header">
            <span class="branch-tag tag-no">${esc(t.treeDelegateNo(Boolean(s.autoSwarm)))}</span>
          </div>
          <div class="tree-leaves">${branchesHtml}</div>
        </div>
      </div>

      <div class="tree-node tree-gate">
        <div class="node-title">${esc(t.treeGateTitle)}</div>
        <div class="node-sub">${esc(t.treeGateSub)}</div>
      </div>
    </div>`;
}

function renderRoutingTab(s: PresetState): string {
  const t = COPY[lang];
  const isQuality = s.activeProfile !== 'balance';
  const visibleRows =
    routingSurface === 'swarm' && diffOnly
      ? s.routing.filter((r) => r.balance !== r.quality)
      : s.routing;

  const rowsHtml = visibleRows.length
    ? visibleRows
        .map((r) => {
          const modelVal =
            routingSurface === 'swarm'
              ? isQuality
                ? r.quality
                : r.balance
              : r.invoke_subagent_collapse || '—';
          const altVal =
            routingSurface === 'swarm' ? (isQuality ? r.balance : r.quality) : '';
          const isDiff = routingSurface === 'swarm' && altVal && altVal !== modelVal;
          const isExpanded = expandedRowId === r.id;
          const diffBadge = isDiff
            ? `<span class="diff-hint">${isQuality ? t.otherBal : t.otherQual}: ${esc(altVal)}</span>`
            : '';
          const detailRow =
            isExpanded && (r.qualification || r.benchmark)
              ? `<tr class="detail-row">
                   <td colspan="2">
                     <div class="detail-box">
                       ${r.benchmark ? `<span class="detail-bench">${esc(r.benchmark)}</span>` : ''}
                       ${r.qualification ? `<p>${esc(r.qualification)}</p>` : ''}
                     </div>
                   </td>
                 </tr>`
              : '';
          return `
            <tr class="route-row ${isExpanded ? 'row-open' : ''}" data-row-id="${esc(r.id)}" tabindex="0">
              <td>
                <div class="scenario-text">${esc(r.scenario)}</div>
                <div class="role-sub">${esc(r.role)}</div>
              </td>
              <td class="col-model">
                <span class="model-pill ${pillClass(modelVal)}">${esc(modelVal)}</span>
                ${diffBadge}
              </td>
            </tr>
            ${detailRow}`;
        })
        .join('')
    : `<tr><td colspan="2" class="empty-cell">${esc(t.emptyDiff)}</td></tr>`;

  const hint =
    routingSurface === 'swarm'
      ? t.showingSwarm(s.activeProfile === 'balance' ? t.balanceName : t.qualityName)
      : esc(t.showingSubagent);

  return `
    ${renderSurfaceToolbar(s, true, hint)}
    <div class="table-wrap">
      <table class="route-table">
        <thead>
          <tr>
            <th>${esc(t.colTask)}</th>
            <th class="col-model">${esc(routingSurface === 'swarm' ? t.colSwarm : t.colSubagent)}</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;
}

function renderRolesTab(s: PresetState): string {
  const t = COPY[lang];
  const roCount = s.roles.filter((r) => r.readOnly).length;
  const rwCount = s.roles.length - roCount;
  const cards = s.roles
    .map(
      (role) => `
      <div class="role-card">
        <div class="role-card-head">
          <span class="role-name">${esc(role.name)}</span>
          <span class="access-badge ${role.readOnly ? 'ro' : 'rw'}">${esc(role.readOnly ? t.readOnly : t.readWrite)}</span>
        </div>
        <p class="role-desc">${esc(role.description)}</p>
        <div class="tools-row">
          ${role.tools.map((tool) => `<code class="tool-chip">${esc(tool)}</code>`).join('')}
        </div>
      </div>`,
    )
    .join('');
  return `
    <p class="roles-summary muted-note">${esc(t.rolesSummary(roCount, rwCount))}</p>
    <div class="roles-grid">${cards}</div>`;
}

function renderBenchmarksTab(s: PresetState): string {
  const t = COPY[lang];
  const panel = s.benchmarks.find((b) => b.slug === selectedBench) || s.benchmarks[0];
  if (!panel) return `<p class="muted-note">No benchmark data loaded.</p>`;

  const vals = panel.points.map((p) => p.quality);
  const maxQ = Math.max(...vals, 0.0001);
  const minVal = Math.min(...vals);
  const minQ = panel.unit === 'Elo rating' ? minVal * 0.85 : Math.min(0, minVal);

  const takeawaysHtml = t.takeaways
    .map(
      (tk) => `
      <div class="takeaway-card">
        <strong>${esc(tk.title)}</strong>
        <span>${esc(tk.body)}</span>
      </div>`,
    )
    .join('');

  const selectorHtml = s.benchmarks
    .map(
      (b) =>
        `<button class="chip-btn ${b.slug === panel.slug ? 'active' : ''}" data-bench="${esc(b.slug)}">${esc(b.label)}</button>`,
    )
    .join('');

  const hasViol = panel.points.some((p) => p.violations != null);

  const barsHtml = panel.points
    .map((pt) => {
      const pct = Math.max(
        5,
        Math.min(100, ((pt.quality - minQ) / Math.max(maxQ - minQ, 0.0001)) * 100),
      );
      const isExcluded =
        pt.effort === 'minimal' ||
        pt.effort === 'low' ||
        pt.pair === 'Hydrogen/medium' ||
        pt.pair === 'Hydrogen/xhigh' ||
        pt.model === 'gemini-4-carbon' ||
        pt.model === 'gemini-4-argon';
      const barCls = pt.pareto
        ? pt.model === 'gemini-helium'
          ? 'bar-helium'
          : pt.model === 'gemini-4-neon'
            ? 'bar-neon'
            : pt.model === 'gemini-4-hydrogen'
              ? 'bar-hydro'
              : 'bar-carbon'
        : 'bar-dom';
      const timeStr = formatTime(pt.seconds);
      return `
        <div class="bench-row ${isExcluded ? 'bench-excluded' : ''}">
          <div class="bench-label">
            <span class="pair-text">${esc(pt.pair)}</span>
            ${
              pt.pareto
                ? `<span class="pareto-dot">${esc(t.pareto)}</span>`
                : `<span class="dom-dot">${esc(t.dominated)}</span>`
            }
          </div>
          <div class="bar-track">
            <div class="bar-fill ${barCls}" style="width:${pct.toFixed(1)}%"></div>
          </div>
          <div class="bench-val">
            <strong>${formatScore(pt.quality, panel.unit)}</strong>
            <span class="bench-cost">${formatCost(pt.usd_per_task)}</span>
            ${timeStr ? `<span class="bench-time">${esc(timeStr)}</span>` : ''}
            ${pt.violations != null ? `<span class="bench-viol">${esc(t.violUnit(pt.violations))}</span>` : ''}
          </div>
        </div>`;
    })
    .join('');

  const formulaBar =
    panel.v080?.balance && panel.v080?.quality
      ? `<div class="bench-formula">${t.benchFormula(panel.v080.balance, panel.v080.quality)}</div>`
      : '';

  return `
    <div class="takeaways-grid">${takeawaysHtml}</div>
    <div class="chip-bar">${selectorHtml}</div>
    <div class="bench-card">
      <div class="bench-meta">
        <span><strong>${esc(panel.label)}</strong> <span class="muted-note">(${esc(panel.unit)})</span></span>
        <span class="muted-note">${esc(t.benchFooter)}</span>
      </div>
      ${formulaBar}
      <div class="bench-list ${hasViol ? 'has-viol' : ''}">${barsHtml}</div>
    </div>`;
}

function render() {
  const t = COPY[lang];
  if (!state) {
    if (bootError) {
      rootEl.innerHTML = `
        <div class="loading-shell error-shell" role="alert">
          <p class="error-title">${esc(t.loadFailedTitle)}</p>
          <p class="error-detail">${esc(bootError)}</p>
          <div class="error-actions">
            <button class="primary-btn" id="btn-retry-boot">${esc(t.retry)}</button>
            <button class="icon-btn" id="btn-lang-err" title="Switch language">${lang === 'zh' ? 'EN' : '中'}</button>
          </div>
        </div>`;
      document.getElementById('btn-retry-boot')?.addEventListener('click', () => {
        void boot();
      });
      document.getElementById('btn-lang-err')?.addEventListener('click', () => {
        langPinnedByUser = true;
        lang = lang === 'zh' ? 'en' : 'zh';
        render();
      });
      return;
    }
    rootEl.innerHTML = `
      <div class="loading-shell">
        <div class="spinner"></div>
        <p>${esc(t.loading)}</p>
      </div>`;
    return;
  }

  const s = state;
  const isQual = s.activeProfile === 'quality';
  const isBal = s.activeProfile === 'balance';
  const isCustom = s.activeProfile === 'custom';
  const activeLabel = isQual ? t.qualityName : isBal ? t.balanceName : t.customName;

  const mutating = isMutating();
  const showCheckingBtn = checkingUpdates && revealUpdateCard;

  rootEl.innerHTML = `
    <div class="shell">
      <header class="header">
        <div class="header-left">
          <div class="title-row">
            <h1>${esc(t.title)}</h1>
            <span class="ver-badge">v${esc(s.version)}</span>
            <span class="status-badge ${isQual ? 'st-qual' : isBal ? 'st-bal' : 'st-custom'}">${esc(t.active)}: ${esc(activeLabel)}</span>
          </div>
          <p class="subtitle">codex-agent-presets@v${esc(s.upstreamVersion)} · rules/AGENTS.md (${s.rulesBytes.toLocaleString()} B)</p>
        </div>
        <div class="header-actions">
          <button class="icon-btn" id="btn-lang" title="Switch language">${lang === 'zh' ? 'EN' : '中'}</button>
          <button class="icon-btn ${updateReport && (updateReport.plugin.hasUpdate || updateReport.upstream.hasUpdate) && !showUpdateCard ? 'btn-has-update' : ''}" id="btn-check-updates" ${showCheckingBtn || mutating ? 'disabled' : ''}>${esc(showCheckingBtn ? t.checkingUpdates : t.checkUpdates)}</button>
          ${canSendMessage && s.rulesUri ? `<button class="icon-btn" id="btn-open-rules">${esc(t.viewRules)}</button>` : ''}
          <button class="icon-btn" id="btn-refresh" ${mutating ? 'disabled' : ''}>${esc(t.refresh)}</button>
        </div>
      </header>

      ${toastText ? `<div class="toast ${toastKind === 'warn' ? 'toast-warn' : ''}" role="status">${esc(toastText)}</div>` : ''}

      ${showUpdateCard && updateReport ? renderUpdateCard(updateReport) : ''}

      ${isCustom ? `<div class="custom-banner">${t.customBanner}</div>` : ''}

      <section class="profile-grid" aria-label="Profile switcher">
        <button class="profile-card ${isQual ? 'selected' : ''}" data-profile="quality" aria-pressed="${isQual}" ${mutating ? 'disabled' : ''}>
          <div class="profile-head">
            <div class="profile-title-wrap">
              <span class="profile-title">${esc(t.qualityName)}</span>
              <span class="rec-tag">${esc(t.recommended)}</span>
            </div>
            <span class="toggle-switch ${isQual ? 'on' : ''}" aria-hidden="true"><span class="knob"></span></span>
          </div>
          <p class="profile-desc">${t.qualityDesc}</p>
          <div class="profile-meta">
            <span>${esc(t.coordinator)}: Neon/X</span>
            <span>${esc(t.workerPool)}: He/M·H·X · Hy/H · N/M·H</span>
          </div>
        </button>

        <button class="profile-card ${isBal ? 'selected' : ''}" data-profile="balance" aria-pressed="${isBal}" ${mutating ? 'disabled' : ''}>
          <div class="profile-head">
            <div class="profile-title-wrap">
              <span class="profile-title">${esc(t.balanceName)}</span>
              <span class="eco-tag">${esc(t.quotaSaver)}</span>
            </div>
            <span class="toggle-switch ${isBal ? 'on' : ''}" aria-hidden="true"><span class="knob"></span></span>
          </div>
          <p class="profile-desc">${t.balanceDesc}</p>
          <div class="profile-meta">
            <span>${esc(t.coordinator)}: Neon/H–X</span>
            <span>${esc(t.workerPool)}: He/M·H·X · Hy/H · N/M·H</span>
          </div>
        </button>
      </section>

      <button class="autoswarm-card ${s.autoSwarm ? 'on' : ''}" id="btn-auto-swarm" aria-pressed="${Boolean(s.autoSwarm)}" ${mutating ? 'disabled' : ''}>
        <div class="autoswarm-head">
          <div class="profile-title-wrap">
            <span class="autoswarm-title">${esc(t.autoSwarmTitle)}</span>
            <span class="${s.autoSwarm ? 'eco-tag' : 'off-tag'}">${esc(s.autoSwarm ? t.autoSwarmOn : t.autoSwarmOff)}</span>
          </div>
          <span class="toggle-switch ${s.autoSwarm ? 'on' : ''}" aria-hidden="true"><span class="knob"></span></span>
        </div>
        <p class="autoswarm-desc">${s.autoSwarm ? t.autoSwarmDescOn : t.autoSwarmDescOff}</p>
      </button>

      <nav class="tabs" role="tablist">
        <button class="tab-btn ${activeTab === 'tree' ? 'active' : ''}" role="tab" aria-selected="${activeTab === 'tree'}" data-tab="tree">${esc(t.tabTree)}</button>
        <button class="tab-btn ${activeTab === 'routing' ? 'active' : ''}" role="tab" aria-selected="${activeTab === 'routing'}" data-tab="routing">${esc(t.tabRouting)} <span class="tab-count">${s.routing.length}</span></button>
        <button class="tab-btn ${activeTab === 'roles' ? 'active' : ''}" role="tab" aria-selected="${activeTab === 'roles'}" data-tab="roles">${esc(t.tabRoles)} <span class="tab-count">${s.roles.length}</span></button>
        <button class="tab-btn ${activeTab === 'benchmarks' ? 'active' : ''}" role="tab" aria-selected="${activeTab === 'benchmarks'}" data-tab="benchmarks">${esc(t.tabBench)} <span class="tab-count">${s.benchmarks.length}</span></button>
      </nav>

      <main class="tab-body">
        ${
          activeTab === 'tree'
            ? renderTreeTab(s)
            : activeTab === 'routing'
              ? renderRoutingTab(s)
              : activeTab === 'roles'
                ? renderRolesTab(s)
                : renderBenchmarksTab(s)
        }
      </main>
    </div>`;

  // Wire events
  document.getElementById('btn-refresh')?.addEventListener('click', refreshState);
  document.getElementById('btn-auto-swarm')?.addEventListener('click', toggleAutoSwarm);
  document.getElementById('btn-open-rules')?.addEventListener('click', openRulesFile);
  document.getElementById('btn-check-updates')?.addEventListener('click', () => runCheckUpdates(false));
  document.getElementById('btn-apply-update')?.addEventListener('click', runApplyUpdate);
  document.getElementById('btn-close-update')?.addEventListener('click', () => {
    showUpdateCard = false;
    render();
  });
  document.getElementById('btn-copy-update')?.addEventListener('click', copyUpdateCommand);
  document.querySelectorAll<HTMLButtonElement>('[data-open-url]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.openUrl) openExternalRelease(btn.dataset.openUrl);
    });
  });
  document.getElementById('btn-lang')?.addEventListener('click', () => {
    langPinnedByUser = true;
    lang = lang === 'zh' ? 'en' : 'zh';
    render();
  });
  document.getElementById('btn-diff-only')?.addEventListener('click', () => {
    diffOnly = !diffOnly;
    render();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-profile]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.profile as 'balance' | 'quality';
      switchProfile(p);
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab as typeof activeTab;
      render();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-surface]').forEach((btn) => {
    btn.addEventListener('click', () => {
      routingSurface = btn.dataset.surface as typeof routingSurface;
      render();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-bench]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedBench = btn.dataset.bench || selectedBench;
      render();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-branch-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.branchId || null;
      selectedBranchId = selectedBranchId === id ? null : id;
      render();
    });
  });
  document.querySelectorAll<HTMLTableRowElement>('[data-row-id]').forEach((row) => {
    const toggle = () => {
      const id = row.dataset.rowId || null;
      expandedRowId = expandedRowId === id ? null : id;
      render();
    };
    row.addEventListener('click', toggle);
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });
}

function applyThemeAndLocale(ctx?: ReturnType<App['getHostContext']>) {
  if (!ctx) return;
  if (ctx.theme) applyDocumentTheme(ctx.theme);
  if (ctx.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
  if (ctx.styles?.css?.fonts) applyHostFonts(ctx.styles.css.fonts);
  if (!langPinnedByUser && ctx.locale) {
    lang = ctx.locale.toLowerCase().startsWith('zh') ? 'zh' : 'en';
  }
}

// Register handlers BEFORE connect() per MCP Apps spec
app.ontoolinput = () => {
  if (!state) render();
};

app.ontoolresult = (result) => {
  const sc = result?.structuredContent as PresetState | undefined;
  if (sc && sc.routing) {
    state = sc;
    bootError = null;
    if (sc.benchmarks?.length && !sc.benchmarks.some((b) => b.slug === selectedBench)) {
      selectedBench = sc.benchmarks[0].slug;
    }
    render();
  }
};

app.ontoolcancelled = () => {
  busyProfile = null;
  busyAutoSwarm = false;
  checkingUpdates = false;
  revealUpdateCard = false;
  applyingUpdate = false;
  render();
};

app.onhostcontextchanged = (ctx) => {
  applyThemeAndLocale(ctx);
  render();
};

async function boot() {
  if (booting) return;
  booting = true;
  bootError = null;
  render();
  try {
    if (!connected) {
      await app.connect();
      connected = true;
      applyThemeAndLocale(app.getHostContext());
      const caps = app.getHostCapabilities();
      canSendMessage = Boolean(caps?.message);
      canOpenLinks = Boolean(caps?.openLinks);
    }
    if (!state) {
      const res = await app.callServerTool({ name: 'app_get_state', arguments: {} });
      const sc = res.structuredContent as PresetState | undefined;
      if (sc && sc.routing && !res.isError) {
        state = sc;
        if (sc.benchmarks?.length && !sc.benchmarks.some((b) => b.slug === selectedBench)) {
          selectedBench = sc.benchmarks[0].slug;
        }
      } else if (!state) {
        throw new Error(extractToolError(res, 'Failed to load preset state'));
      }
    }
  } catch (err) {
    if (!state) {
      bootError = err instanceof Error ? err.message : String(err);
      return;
    }
  } finally {
    booting = false;
    render();
  }
  if (state) {
    // Quiet background auto-check (1h server cache; only opens card if an update exists)
    void runCheckUpdates(true);
  }
}

void boot();
