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
    conditionZh: '字面读写、字段整理、既定范围搜证、/swarm 看门狗或 CritPt 物理题',
    conditionEn: 'Literal ops, field mapping, bounded search, stall monitor, or CritPt offline physics',
    roles: 'scout · monitor · critical',
    readOnly: false,
    balanceSwarmZh: 'Hydrogen/M',
    balanceSwarmEn: 'Hydrogen/M',
    qualitySwarmZh: 'Hydrogen/M',
    qualitySwarmEn: 'Hydrogen/M',
    subagentZh: 'flash',
    subagentEn: 'flash',
    noteZh: 'scout 只读 / critical 可读写 · 避免继承主对话 Neon/X',
    noteEn: 'scout read-only / critical read-write · avoids inheriting coordinator Neon/X',
    evidenceZh: 'Hydrogen/M 低成本检索领先，且在 CritPt v2 (77.7%/$0.30/2.9m) 与 Hard (61.0%/$0.37/3.6m) 性价比大幅优于 Neon/M。',
    evidenceEn: 'Hydrogen/M leads low-cost bounded search and outperforms Neon/M on CritPt v2 (77.7%/$0.30/2.9m) & Hard (61.0%/$0.37/3.6m).',
  },
  {
    id: 'gates',
    conditionZh: '单路径代码/日志排查、既定参照复核、已定主张改写、构建/单测门禁',
    conditionEn: 'Single-path trace, fixed-reference check, settled writing/editing, or build/test gates',
    roles: 'bounded-analyst · bounded-worker',
    readOnly: false,
    balanceSwarmZh: 'Hydrogen/H',
    balanceSwarmEn: 'Hydrogen/H',
    qualitySwarmZh: 'Hydrogen/H',
    qualitySwarmEn: 'Hydrogen/H',
    subagentZh: 'flash',
    subagentEn: 'flash',
    noteZh: '排查只读 / 改写与门禁可读写 · v0.8.0 新增已定文字表达分支',
    noteEn: 'Read-only trace / command-enabled gates · v0.8.0 settled writing branch',
    evidenceZh: 'Terminal-Bench 4.1 上 Hydrogen/H 达 56.1% ($2.80, 11.5m)，反超更贵的 Hydrogen/X (55.1%, $3.66, 16.9m) 与 Neon/M (55.1%, $2.92)。',
    evidenceEn: 'On Terminal-Bench 4.1, Hydrogen/H hits 56.1% ($2.80, 11.5m), beating pricier Hydrogen/X (55.1%, $3.66) and Neon/M (55.1%, $2.92).',
  },
  {
    id: 'docqa',
    conditionZh: '基于给定材料综合明示事实的文档问答',
    conditionEn: 'Document synthesis combining facts stated in supplied material',
    roles: 'bounded-analyst',
    readOnly: true,
    balanceSwarmZh: 'Hydrogen/M',
    balanceSwarmEn: 'Hydrogen/M',
    qualitySwarmZh: 'Neon/H',
    qualitySwarmEn: 'Neon/H',
    subagentZh: 'flash / inherit',
    subagentEn: 'flash / inherit',
    noteZh: '两档差异 · v0.8.0 平方损失精确印证 · 避开 XHigh 退化',
    noteEn: 'Profile diff · confirmed by v0.8.0 squared-loss · avoids XHigh regression',
    evidenceZh: 'GDP.pdf 在 Balance 档 Hydrogen/M (32.8%/$0.17/0.6m) 与 Neon/H 打平但便宜 63% 且快 3.8 倍；Quality 档直接选中 Neon/H (33.4%/$0.47/2.2m)；两档 XHigh 均倒退 ~5pp。',
    evidenceEn: 'GDP.pdf ties Hydrogen/M (32.8%/$0.17/0.6m) vs Neon/H in Balance (63% cheaper, 3.8× faster) and picks Neon/H (33.4%/$0.47/2.2m) in Quality; both XHigh regress ~5pp.',
  },
  {
    id: 'single-comp',
    conditionZh: '常规单组件功能实现、修复或重构（含契约测试）',
    conditionEn: 'Ordinary single-component feature, fix, or refactor with contract tests',
    roles: 'bounded-worker',
    readOnly: false,
    balanceSwarmZh: 'Neon/M',
    balanceSwarmEn: 'Neon/M',
    qualitySwarmZh: 'Neon/M',
    qualitySwarmEn: 'Neon/M',
    subagentZh: 'flash (固定) / inherit (复杂)',
    subagentEn: 'flash (fixed) / inherit (complex)',
    noteZh: 'AA Pareto 明星档 · 并行写用 share 隔离',
    noteEn: 'AA Pareto star · use share workspace for parallel edits',
    evidenceZh: 'FrontierCode 2.0 上 Neon/M (36.9%/$2.42/7.2m) 在得分、费用和耗时三项严格支配 Hydrogen/H (36.3%/$2.58/8.2m)。',
    evidenceEn: 'On FrontierCode 2.0, Neon/M (36.9%/$2.42/7.2m) strictly dominates Hydrogen/H (36.3%/$2.58/8.2m) on score, cost, and time.',
  },
  {
    id: 'ops',
    conditionZh: '受状态或权限约束的多步有序操作（含终态与护栏核验）',
    conditionEn: 'State- or permission-constrained multi-step workflow with final-state & guardrail checks',
    roles: 'operator',
    readOnly: false,
    balanceSwarmZh: 'Neon/M',
    balanceSwarmEn: 'Neon/M',
    qualitySwarmZh: 'Neon/H',
    qualitySwarmEn: 'Neon/H',
    subagentZh: 'inherit',
    subagentEn: 'inherit',
    noteZh: '两档差异 · 最低违规事件数档位',
    noteEn: 'Profile diff · lowest guardrail violation tier',
    evidenceZh: 'AutomationBench Strict 上 Neon/H 严格通过 55.3% ($0.94, 5.2m) 且违规事件全家族最低 (173 次 / 0.263/题)，Neon/M 为 191 次、Neon/X 反而升至 177 次。',
    evidenceEn: 'On AutomationBench Strict, Neon/H hits 55.3% ($0.94, 5.2m) with lowest guardrail violations (173 vs 191 for Neon/M and 177 for Neon/X).',
  },
  {
    id: 'term-recovery',
    conditionZh: '终端主导的失效环境恢复并复跑失败检查（v0.8.0 独立分流）',
    conditionEn: 'Terminal-led environment recovery and rerun of failing check (v0.8.0 split)',
    roles: 'implementer',
    readOnly: false,
    balanceSwarmZh: 'Hydrogen/H',
    balanceSwarmEn: 'Hydrogen/H',
    qualitySwarmZh: 'Neon/H',
    qualitySwarmEn: 'Neon/H',
    subagentZh: 'flash / inherit',
    subagentEn: 'flash / inherit',
    noteZh: 'v0.8.0 调档 · Balance 消除被支配的 Neon/M，Quality 保持 Neon/H (+7.6pp)',
    noteEn: 'v0.8.0 switch · Balance replaces dominated Neon/M; Quality keeps Neon/H (+7.6pp)',
    evidenceZh: 'Terminal-Bench 4.1 上 Hydrogen/H (56.1%/$2.80/11.5m) 严格支配 Neon/M (55.1%/$2.92/10.4m) 并赢得 Balance 平方/线性损失；Quality 保留 Neon/H (63.6%/$4.92/18.6m)。',
    evidenceEn: 'On Terminal-Bench 4.1, Hydrogen/H (56.1%/$2.80/11.5m) strictly dominates Neon/M (55.1%/$2.92/10.4m) and wins Balance; Quality keeps Neon/H (63.6%/$4.92/18.6m).',
  },
  {
    id: 'review',
    conditionZh: '取证与规则判断、冲突记录重构、独立 Diff / 风险盲审',
    conditionEn: 'Evidence & rule judgment, conflicting-record reconstruction, or independent blind review',
    roles: 'analyst · reviewer',
    readOnly: true,
    balanceSwarmZh: 'Neon/M',
    balanceSwarmEn: 'Neon/M',
    qualitySwarmZh: 'Neon/H',
    qualitySwarmEn: 'Neon/H',
    subagentZh: 'inherit',
    subagentEn: 'inherit',
    noteZh: '严格只读 · 盲审仅传目标、验收标准与实际 Diff',
    noteEn: 'Strict read-only · blind review hides prior verdicts & rationale',
    evidenceZh: 'Neon/M 赢得 Balance 下 Omniscience 与 6/6 行业指数；Quality 下 Neon/H 赢得 4/6 线性与 5/6 去端点检验，Omniscience 达 53.77 ($0.047) 且幻觉率降至 13.9%。',
    evidenceEn: 'Neon/M wins Balance across Omniscience & 6/6 indexes; Neon/H wins Quality linear (4/6) & skip_anchor (5/6) across indexes plus both on Omniscience (53.77/$0.047, 13.9% hallucination).',
  },
  {
    id: 'e2e',
    conditionZh: '非终端探索恢复、可编辑成品、科学数值验证或跨模块端到端集成',
    conditionEn: 'Non-terminal recovery, editable deliverables, scientific validation, or cross-module E2E',
    roles: 'implementer · critical',
    readOnly: false,
    balanceSwarmZh: 'Neon/M (E2E/误差界用 Neon/H)',
    balanceSwarmEn: 'Neon/M (Neon/H for E2E / error bounds)',
    qualitySwarmZh: 'Neon/H',
    qualitySwarmEn: 'Neon/H',
    subagentZh: 'inherit',
    subagentEn: 'inherit',
    noteZh: '跨模块 E2E 单一负责人 · 科学计算若误差/稳定性决定验收，Balance 升 Neon/H',
    noteEn: 'Single E2E owner · Balance escalates to Neon/H when error bounds/stability govern',
    evidenceZh: 'FrontierCode 2.0 上 Neon/H (43.3%/$4.91/13.8m) 赢得 Quality 平方/线性并压制 Carbon/H (40.6%/$12.02/31.3m)；TB-Science 上 Neon/H 达 65.7% (+11.0pp)。',
    evidenceEn: 'Neon/H (43.3%/$4.91/13.8m) wins FrontierCode 2.0 Quality and dominates Carbon/H (40.6%/$12.02/31.3m); hits 65.7% (+11.0pp) on TB-Science.',
  },
  {
    id: 'critical',
    conditionZh: '系统契约、原创架构、视觉/交互方案、困难固定答案推理或持续证明',
    conditionEn: 'System contracts, original architecture, visual/interaction design, hard QA, or proofs',
    roles: 'analyst · critical · Primary',
    readOnly: false,
    balanceSwarmZh: 'Neon/H (困难固定答案 QA 用 Neon/M)',
    balanceSwarmEn: 'Neon/H (Neon/M for hard fixed-answer QA)',
    qualitySwarmZh: 'Neon/H (主对话 Neon/X)',
    qualitySwarmEn: 'Neon/H (Primary Neon/X)',
    subagentZh: 'inherit / primary',
    subagentEn: 'inherit / primary',
    noteZh: 'Worker 封顶 Neon/H · 平衡档困难固定答案 QA 用 Neon/M · 主对话保留 Neon/X',
    noteEn: 'Workers cap at Neon/H · Balance uses Neon/M for hard fixed-answer QA · primary keeps Neon/X',
    evidenceZh: 'Antigravity CLI v2.1 上 Neon/X 58.6% ($6.86, 30.5m) 全面领先且快于 Carbon/H (55.5%, $9.75, 33.6m)；v0.8.0 公式中 Neon/X 与 Carbon 赢得 0/10 核心基准。',
    evidenceEn: 'Neon/X leads Antigravity CLI v2.1 (58.6%/$6.86/30.5m vs Carbon/H 55.5%/$9.75/33.6m); in v0.8.0 replay, Neon/X and Carbon win 0/10 core benchmarks.',
  },
];

const COPY = {
  zh: {
    title: 'Gemini 4 Presets',
    loading: '正在加载 Gemini 4 预设面板…',
    loadFailedTitle: '无法加载 Gemini 4 预设面板',
    retry: '重试',
    active: '当前',
    qualityName: 'Quality 质量档',
    balanceName: 'Balance 平衡档',
    customName: '自定义',
    recommended: '默认推荐',
    quotaSaver: '省额优选',
    qualityDesc:
      '主对话保持 <strong>Neon XHigh</strong>；Worker 以 <strong>Neon High</strong> 为主力、单组件用 <strong>Neon Medium</strong>、门禁/检索用 <strong>Hydrogen H/M</strong>。不给 Worker 派发 XHigh 或 Carbon。',
    balanceDesc:
      '最高质量/额度性价比：Worker 以 AA Pareto 明星 <strong>Neon Medium</strong> 和 <strong>Hydrogen M/H</strong> 为核心，仅把 <strong>Neon High</strong> 留给 E2E 集成与架构难点。',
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
      '非琐碎工程任务默认自动开启 <code>/swarm</code>（≥3 文件、多模块并行，或实现 + 独立验证/盲审，自动套用当前档位精确 Gemini 4 钉定）；仅纯问答与 1–2 文件小改留在普通对话。',
    autoSwarmDescOff:
      '已关闭自动触发。复杂多模块任务仍可手动输入 <code>/swarm</code> 或 <code>/goal /swarm</code> 解锁精确 Gemini 4 模型钉定。',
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
      '普通对话折叠映射："flash"=Hydrogen/H，"inherit"=父对话 Neon（自动避开 "pro"=Hydrogen/X）',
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
      '核对真实文件版本与命令输出；并行编辑用 share/branch 隔离，绝不向 Worker 派发 Hydrogen/X、Neon/X 或 Carbon。',
    showingSwarm: (p: string) =>
      `当前显示 <strong>${p}</strong> 档的 /swarm Worker 模型（点击行展开 AA 依据）`,
    showingSubagent:
      '实测映射："flash"=Hydrogen/H，"inherit"=父对话 Neon（自动避开 "pro"=Hydrogen/X）',
    colTask: '任务与角色',
    colSwarm: '/swarm Worker',
    colSubagent: 'invoke_subagent',
    readOnly: '只读',
    readWrite: '读写执行',
    rolesSummary: (ro: number, rw: number) =>
      `${ro} 个严格只读角色（无写/命令权限） · ${rw} 个读写执行角色`,
    takeaways: [
      { title: 'v0.8.0 公式验证封顶', body: 'dQ²+w·dC² 中 Neon/X 与 Carbon 赢得 0/10 核心与 0/6 指数' },
      { title: 'Hydrogen/X 被支配', body: '8/10 核心基准 & 0/6 行业指数，因此避开 "pro"' },
      { title: '终端恢复 Balance 调优', body: 'Hydrogen/H (56.1%/$2.80) 严格支配 Neon/M (55.1%/$2.92)' },
    ],
    benchFooter: 'AA 2026-12-10 · 得分 / 单题费 / 均时 · 169/169 核对',
    benchFormula: (b: string, q: string) =>
      `<span class="formula-label">v0.8.0 平方损失 (dQ²+w·dC²)</span><span class="formula-chip">Balance <code>${esc(b)}</code></span><span class="formula-chip">Quality <code>${esc(q)}</code></span>`,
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
    title: 'Gemini 4 Presets',
    loading: 'Loading Gemini 4 Presets…',
    loadFailedTitle: 'Failed to load Gemini 4 Presets',
    retry: 'Retry',
    active: 'Active',
    qualityName: 'Quality',
    balanceName: 'Balance',
    customName: 'Custom',
    recommended: 'Recommended',
    quotaSaver: 'Quota Saver',
    qualityDesc:
      'Primary stays <strong>Neon XHigh</strong>; workers center on <strong>Neon High</strong> + <strong>Neon Medium</strong> single-component + <strong>Hydrogen H/M</strong> gates. No worker XHigh or Carbon.',
    balanceDesc:
      'Best quality-to-quota ratio: workers center on AA Pareto star <strong>Neon Medium</strong> + <strong>Hydrogen M/H</strong>, reserving <strong>Neon High</strong> for E2E integration & architecture.',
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
      'Defaults to <code>/swarm</code> for non-trivial engineering work (3+ files, parallel modules, or implementation + independent testing/blind review) with exact Gemini 4 pinning; skips only for Q&amp;A and small 1–2 file edits.',
    autoSwarmDescOff:
      'Automatic activation is off. You can still type <code>/swarm</code> or <code>/goal /swarm</code> manually for exact Gemini 4 model pinning.',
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
      'Verified runtime collapse: "flash"=Hydrogen/H, "inherit"=Parent Neon (avoids "pro"=Hydrogen/X)',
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
      'Verify real file versions and command outputs; isolate parallel writes with share/branch; exclude Hydrogen/X, Neon/X, and Carbon for workers.',
    showingSwarm: (p: string) =>
      `Showing <strong>${p}</strong> /swarm worker models (click any row for AA rationale)`,
    showingSubagent:
      'Verified runtime: "flash"=Hydrogen/H, "inherit"=Parent Neon (avoids "pro"=Hydrogen/X)',
    colTask: 'Task & Role',
    colSwarm: '/swarm Worker',
    colSubagent: 'invoke_subagent',
    readOnly: 'Read-Only',
    readWrite: 'Read + Write',
    rolesSummary: (ro: number, rw: number) =>
      `${ro} strict read-only roles (no write/shell tools) · ${rw} execution roles`,
    takeaways: [
      { title: 'v0.8.0 formula confirms cap', body: 'Neon/X & Carbon win 0/10 core & 0/6 indexes under dQ²+w·dC²' },
      { title: 'Hydrogen/X off frontier', body: 'Dominated on 8/10 core & 0/6 indexes — avoid "pro"' },
      { title: 'Terminal recovery tuned', body: 'Hydrogen/H (56.1%/$2.80) strictly dominates Neon/M (55.1%/$2.92)' },
    ],
    benchFooter: 'AA 2026-12-10 · Score / Cost / Time · 169/169 checked',
    benchFormula: (b: string, q: string) =>
      `<span class="formula-label">v0.8.0 squared-loss (dQ²+w·dC²)</span><span class="formula-chip">Balance <code>${esc(b)}</code></span><span class="formula-chip">Quality <code>${esc(q)}</code></span>`,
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

const app = new App({ name: 'Gemini 4 Presets', version: '0.8.0' }, {});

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
  const head = val.trim().toLowerCase().split(/[\s(]/)[0] || '';
  if (head.includes('neon/m') || head.includes('neon-medium')) return 'pill-neon-m';
  if (head.includes('neon/h') || head.includes('neon-high') || head.includes('inherit')) return 'pill-neon-h';
  if (head.includes('hydrogen/m')) return 'pill-hydro-m';
  if (head.includes('hydrogen/h') || head.includes('flash')) return 'pill-hydro-h';
  const v = val.toLowerCase();
  if (v.includes('neon/m') || v.includes('neon-medium')) return 'pill-neon-m';
  if (v.includes('neon/h') || v.includes('neon-high') || v.includes('inherit')) return 'pill-neon-h';
  if (v.includes('hydrogen/h') || v.includes('flash')) return 'pill-hydro-h';
  if (v.includes('hydrogen/m')) return 'pill-hydro-m';
  return 'pill-neutral';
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
        pt.pair === 'Hydrogen/xhigh' ||
        pt.model === 'gemini-4-carbon' ||
        pt.model === 'gemini-4-argon';
      const barCls = pt.pareto
        ? pt.model === 'gemini-4-neon'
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
            <span>${esc(t.workerPool)}: H/M·H · N/M·H</span>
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
            <span>${esc(t.workerPool)}: H/M·H · N/M·H</span>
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
