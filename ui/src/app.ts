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
  pareto: boolean;
}

interface BenchPanel {
  slug: string;
  label: string;
  unit: string;
  points: BenchPoint[];
}

interface PresetState {
  version: string;
  upstreamVersion: string;
  activeProfile: 'balance' | 'quality' | 'custom';
  rulesBytes: number;
  rulesPath?: string;
  updatedAt?: string;
  message?: string;
  roles: RoleInfo[];
  routing: RoutingRow[];
  benchmarks: BenchPanel[];
}

interface TreeBranch {
  id: string;
  conditionZh: string;
  conditionEn: string;
  roles: string;
  readOnly: boolean;
  balanceSwarm: string;
  qualitySwarm: string;
  subagent: string;
  noteZh: string;
  noteEn: string;
  evidenceZh: string;
  evidenceEn: string;
}

type Lang = 'zh' | 'en';

const TREE_BRANCHES: TreeBranch[] = [
  {
    id: 'lookup',
    conditionZh: '既定范围查找、事实提取或 /swarm 卡死看门狗',
    conditionEn: 'Bounded source lookup, fact extraction, or /swarm stall monitor',
    roles: 'scout · monitor',
    readOnly: true,
    balanceSwarm: 'Hydrogen/M',
    qualitySwarm: 'Hydrogen/M',
    subagent: 'flash',
    noteZh: '严格只读 · 避免继承主对话 Neon/X',
    noteEn: 'Read-only · avoids inheriting coordinator Neon/X',
    evidenceZh: 'Hydrogen/M 低成本检索领先，且 monitor 休眠不占主算力。',
    evidenceEn: 'Hydrogen/M leads low-cost bounded search and lightweight board monitoring.',
  },
  {
    id: 'gates',
    conditionZh: '单路径代码/日志排查、既定参照复核、构建/单测门禁',
    conditionEn: 'Single-path code/log trace, fixed-reference check, or build/test gates',
    roles: 'bounded-analyst · bounded-worker',
    readOnly: false,
    balanceSwarm: 'Hydrogen/H',
    qualitySwarm: 'Hydrogen/H',
    subagent: 'flash',
    noteZh: '排查只读 / 门禁可运行命令',
    noteEn: 'Read-only trace / command-enabled gate checks',
    evidenceZh: 'Terminal-Bench 4.1 上 Hydrogen/H 达 56.1% ($2.80)，反超更贵的 Hydrogen/X (55.1%, $3.66)。',
    evidenceEn: 'On Terminal-Bench 4.1, Hydrogen/H hits 56.1% ($2.80), beating pricier Hydrogen/X (55.1%, $3.66).',
  },
  {
    id: 'docqa',
    conditionZh: '基于给定材料汇集明示事实的文档问答',
    conditionEn: 'Document Q&A combining facts already stated in supplied material',
    roles: 'bounded-analyst',
    readOnly: true,
    balanceSwarm: 'Hydrogen/M',
    qualitySwarm: 'Neon/H',
    subagent: 'flash / inherit',
    noteZh: '两档差异 · 避开 XHigh 退化',
    noteEn: 'Profile diff · avoids XHigh regression',
    evidenceZh: 'GDP.pdf 峰值在 Hydrogen/M (32.8%/$0.17) 与 Neon/H (33.4%/$0.47)；Hydrogen/X 与 Neon/X 均回退约 5pp。',
    evidenceEn: 'GDP.pdf peaks at Hydrogen/M (32.8%/$0.17) and Neon/H (33.4%/$0.47); both XHigh tiers regress ~5pp.',
  },
  {
    id: 'single-comp',
    conditionZh: '常规单组件功能实现、修复或重构（含契约测试）',
    conditionEn: 'Ordinary single-component feature, fix, or refactor with contract tests',
    roles: 'bounded-worker',
    readOnly: false,
    balanceSwarm: 'Neon/M',
    qualitySwarm: 'Neon/M',
    subagent: 'flash (固定) / inherit (复杂)',
    noteZh: 'AA Pareto 明星档 · 并行写用 share 隔离',
    noteEn: 'AA Pareto star · use share workspace for parallel edits',
    evidenceZh: 'FrontierCode 2.0 上 Neon/M (36.9%/$2.42) 严格支配 Hydrogen/H (36.3%/$2.58)。',
    evidenceEn: 'On FrontierCode 2.0, Neon/M (36.9%/$2.42) strictly dominates Hydrogen/H (36.3%/$2.58).',
  },
  {
    id: 'ops',
    conditionZh: '受状态或权限约束的多步有序操作（含终态核验）',
    conditionEn: 'State- or permission-constrained multi-step workflow with final-state checks',
    roles: 'operator',
    readOnly: false,
    balanceSwarm: 'Neon/M',
    qualitySwarm: 'Neon/H',
    subagent: 'inherit',
    noteZh: '两档差异 · 最低违规率档位',
    noteEn: 'Profile diff · lowest guardrail violation tier',
    evidenceZh: 'AutomationBench Strict 上 Neon/H 严格通过 55.3% 且违规率最低 (0.263/task)，Neon/X 反而升至 0.269。',
    evidenceEn: 'On AutomationBench Strict, Neon/H hits 55.3% strict pass with lowest violations (0.263/task vs Neon/X 0.269).',
  },
  {
    id: 'review',
    conditionZh: '取证判断、冲突记录重构、独立 Diff / 风险盲审',
    conditionEn: 'Evidence judgment, conflicting-record reconstruction, or independent blind review',
    roles: 'analyst · reviewer',
    readOnly: true,
    balanceSwarm: 'Neon/M',
    qualitySwarm: 'Neon/H',
    subagent: 'inherit',
    noteZh: '严格只读 · 盲审仅传目标、验收标准与实际 Diff',
    noteEn: 'Strict read-only · blind review hides prior verdicts & rationale',
    evidenceZh: '6 项 AA 行业能力指数与 Omniscience (53.77, 13.9% 幻觉) 共享 Neon/M → Neon/H Pareto 主干。',
    evidenceEn: 'All 6 AA Capability Indexes and Omniscience (53.77, 13.9% hallucination) share the Neon/M → Neon/H Pareto spine.',
  },
  {
    id: 'e2e',
    conditionZh: '探索式工具恢复、科学数值验证或跨模块端到端集成',
    conditionEn: 'Exploratory recovery, scientific validation, or demanding cross-module E2E integration',
    roles: 'implementer',
    readOnly: false,
    balanceSwarm: 'Neon/M (E2E 用 Neon/H)',
    qualitySwarm: 'Neon/H',
    subagent: 'inherit',
    noteZh: '跨模块 E2E 单一负责人 · 并行切片互不重叠',
    noteEn: 'Single E2E owner · disjoint vertical slices from turn 1',
    evidenceZh: 'FrontierCode 2.0 上 Neon/H (43.3%/$4.91) 支配 Carbon/H (40.6%/$12.02)；TB 4.1 达 63.6%。',
    evidenceEn: 'Neon/H (43.3%/$4.91) dominates Carbon/H (40.6%/$12.02) on FrontierCode 2.0 and reaches 63.6% on TB 4.1.',
  },
  {
    id: 'critical',
    conditionZh: '系统契约、原创架构、困难固定答案推理或持续证明',
    conditionEn: 'System contracts, original architecture, hard reasoning, or sustained difficult proofs',
    roles: 'critical · Primary',
    readOnly: false,
    balanceSwarm: 'Neon/H',
    qualitySwarm: 'Neon/H (主对话 Neon/X)',
    subagent: 'inherit / primary',
    noteZh: 'Worker 封顶 Neon/H · 主对话保留 Neon/X',
    noteEn: 'Workers cap at Neon/H · primary keeps Neon/X',
    evidenceZh: 'Antigravity CLI v2.1 上 Neon/X 58.6% ($6.86) 全面领先 Carbon/H 55.5% ($9.75)；Worker 止步 Neon/H 避免耗时翻倍。',
    evidenceEn: 'Neon/X leads Antigravity CLI v2.1 (58.6%/$6.86 vs Carbon/H 55.5%/$9.75); capping workers at Neon/H avoids 1.4–1.9× cost bloat.',
  },
];

const COPY = {
  zh: {
    title: 'Gemini 4 Presets',
    loading: '正在加载 Gemini 4 预设面板…',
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
    customBanner:
      '检测到 <code>rules/AGENTS.md</code> 已被手动修改。点击下方 Quality 或 Balance 卡片可一键恢复标准预设。',
    swarmTipTitle: '推荐搭配 /swarm 或 /goal /swarm 使用：',
    swarmTipBody:
      '解锁每个 Worker 的精确模型与档位钉定（<code>Neon H/M</code>、<code>Hydrogen H/M</code>），不受 <code>invoke_subagent</code> 粗粒度枚举限制。',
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
    treeDelegateNo: '否 → 按决定验收的核心因素分叉委派（并行切片自第 1 轮启动）',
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
      { title: 'Hydrogen/X 被支配', body: '8/10 核心基准 & 0/6 行业指数，因此避开 "pro"' },
      { title: 'Carbon 被 Neon 压制', body: '8/10 核心 & Antigravity CLI v2.1 全败于 Neon' },
      { title: 'Neon/M → H 黄金区间', body: 'Worker 封顶 Neon/H，主对话按需保持 Neon/X' },
    ],
    benchFooter: 'AA 2026-12-10 · 169/169 费用核对通过',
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
    customBanner:
      'Custom <code>rules/AGENTS.md</code> detected — click Quality or Balance below to restore a standard preset.',
    swarmTipTitle: 'Best with /swarm or /goal /swarm:',
    swarmTipBody:
      'unlocks exact per-worker pinning (<code>Neon H/M</code>, <code>Hydrogen H/M</code>) instead of <code>invoke_subagent</code>’s coarse enum.',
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
    treeDelegateNo:
      'No → Route by What Governs Acceptance (launch parallel slices from turn 1)',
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
      { title: 'Hydrogen/X off frontier', body: 'Dominated on 8/10 core & 0/6 indexes — avoid "pro"' },
      { title: 'Carbon trails Neon', body: 'Dominated on 8/10 core & loses Antigravity CLI v2.1' },
      { title: 'Neon/M → H sweet spot', body: 'Cap workers at Neon/H; keep primary on Neon/X' },
    ],
    benchFooter: 'AA 2026-12-10 · 169/169 cost-checked',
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

const app = new App({ name: 'Gemini 4 Presets', version: '0.7.3' }, {});

let state: PresetState | null = null;
let lang: Lang = navigator.language?.toLowerCase().startsWith('zh') ? 'zh' : 'en';
let langPinnedByUser = false;
let activeTab: 'tree' | 'routing' | 'roles' | 'benchmarks' = 'tree';
let routingSurface: 'swarm' | 'subagent' = 'swarm';
let diffOnly = false;
let selectedBranchId: string | null = null;
let expandedRowId: string | null = null;
let selectedBench = 'antigravity-agent-2-1';
let busyProfile: string | null = null;
let toastText: string | null = null;
let toastKind: 'ok' | 'warn' = 'ok';
let toastTimer: number | null = null;
let canSendMessage = false;

const rootEl = document.getElementById('app')!;

function esc(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg: string, kind: 'ok' | 'warn' = 'ok') {
  toastText = msg;
  toastKind = kind;
  render();
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastText = null;
    render();
  }, 3600);
}

function pillClass(val: string): string {
  const v = val.toLowerCase();
  if (v.includes('neon/h') || v.includes('neon-high') || v.includes('inherit')) return 'pill-neon-h';
  if (v.includes('neon/m') || v.includes('neon-medium')) return 'pill-neon-m';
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

async function switchProfile(profile: 'balance' | 'quality') {
  if (busyProfile || !state) return;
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
    if (sc) {
      state = sc;
      const pLabel = profile === 'quality' ? t.qualityName : t.balanceName;
      showToast(t.toastSwitched(pLabel, sc.rulesBytes));
    } else if (res.isError) {
      showToast(t.toastErr('server returned error'), 'warn');
    }
  } catch (err) {
    showToast(t.toastErr(err instanceof Error ? err.message : String(err)), 'warn');
  } finally {
    busyProfile = null;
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
  if (!state?.rulesPath) return;
  const uri = state.rulesPath.startsWith('file://')
    ? state.rulesPath
    : `file://${encodeURI(state.rulesPath)}`;
  try {
    const res = await app.request(
      {
        method: 'com.google.antigravity/toggle-aux-pane',
        params: { tabType: 'fileView', uri },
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

function renderSurfaceToolbar(s: PresetState, showDiffBtn: boolean, hintHtml: string): string {
  const t = COPY[lang];
  const diffCount = s.routing.filter((r) => r.balance !== r.quality).length;
  return `
    <div class="toolbar">
      <div class="toolbar-controls">
        <div class="seg-control" role="tablist" aria-label="Control surface">
          <button class="seg-btn ${routingSurface === 'swarm' ? 'active' : ''}" data-surface="swarm">${esc(t.surfaceSwarm)}</button>
          <button class="seg-btn ${routingSurface === 'subagent' ? 'active' : ''}" data-surface="subagent">${esc(t.surfaceSubagent)}</button>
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
    const activeModel =
      routingSurface === 'swarm'
        ? isQuality
          ? b.qualitySwarm
          : b.balanceSwarm
        : b.subagent;
    const altModel =
      routingSurface === 'swarm'
        ? isQuality
          ? b.balanceSwarm
          : b.qualitySwarm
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
            <span class="branch-tag tag-no">${esc(t.treeDelegateNo)}</span>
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
            <tr class="route-row ${isDiff ? 'row-diff' : ''} ${isExpanded ? 'row-open' : ''}" data-row-id="${esc(r.id)}" tabindex="0">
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
          : 'bar-hydro'
        : 'bar-dom';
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
          </div>
        </div>`;
    })
    .join('');

  return `
    <div class="takeaways-grid">${takeawaysHtml}</div>
    <div class="chip-bar">${selectorHtml}</div>
    <div class="bench-card">
      <div class="bench-meta">
        <span><strong>${esc(panel.label)}</strong> <span class="muted-note">(${esc(panel.unit)})</span></span>
        <span class="muted-note">${esc(t.benchFooter)}</span>
      </div>
      <div class="bench-list">${barsHtml}</div>
    </div>`;
}

function render() {
  const t = COPY[lang];
  if (!state) {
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
          ${canSendMessage && s.rulesPath ? `<button class="icon-btn" id="btn-open-rules">${esc(t.viewRules)}</button>` : ''}
          <button class="icon-btn" id="btn-refresh">${esc(t.refresh)}</button>
        </div>
      </header>

      ${toastText ? `<div class="toast ${toastKind === 'warn' ? 'toast-warn' : ''}" role="status">${esc(toastText)}</div>` : ''}

      ${isCustom ? `<div class="custom-banner">${t.customBanner}</div>` : ''}

      <section class="profile-grid" aria-label="Profile switcher">
        <button class="profile-card ${isQual ? 'selected' : ''}" data-profile="quality" aria-pressed="${isQual}" ${busyProfile ? 'disabled' : ''}>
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

        <button class="profile-card ${isBal ? 'selected' : ''}" data-profile="balance" aria-pressed="${isBal}" ${busyProfile ? 'disabled' : ''}>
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

      <div class="swarm-banner">
        <strong>${esc(t.swarmTipTitle)}</strong>
        <span>${t.swarmTipBody}</span>
      </div>

      <nav class="tabs" role="tablist">
        <button class="tab-btn ${activeTab === 'tree' ? 'active' : ''}" data-tab="tree">${esc(t.tabTree)}</button>
        <button class="tab-btn ${activeTab === 'routing' ? 'active' : ''}" data-tab="routing">${esc(t.tabRouting)} <span class="tab-count">${s.routing.length}</span></button>
        <button class="tab-btn ${activeTab === 'roles' ? 'active' : ''}" data-tab="roles">${esc(t.tabRoles)} <span class="tab-count">${s.roles.length}</span></button>
        <button class="tab-btn ${activeTab === 'benchmarks' ? 'active' : ''}" data-tab="benchmarks">${esc(t.tabBench)} <span class="tab-count">${s.benchmarks.length}</span></button>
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
  document.getElementById('btn-open-rules')?.addEventListener('click', openRulesFile);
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
    if (sc.benchmarks?.length && !sc.benchmarks.some((b) => b.slug === selectedBench)) {
      selectedBench = sc.benchmarks[0].slug;
    }
    render();
  }
};

app.ontoolcancelled = () => {
  busyProfile = null;
  render();
};

app.onhostcontextchanged = (ctx) => {
  applyThemeAndLocale(ctx);
  render();
};

async function boot() {
  render();
  await app.connect();
  applyThemeAndLocale(app.getHostContext());
  const caps = app.getHostCapabilities();
  canSendMessage = Boolean(caps?.message);
  if (!state) {
    try {
      const res = await app.callServerTool({ name: 'app_get_state', arguments: {} });
      const sc = res.structuredContent as PresetState | undefined;
      if (sc && sc.routing) {
        state = sc;
        if (sc.benchmarks?.length && !sc.benchmarks.some((b) => b.slug === selectedBench)) {
          selectedBench = sc.benchmarks[0].slug;
        }
      }
    } catch {
      // Wait for ontoolresult if host delivers it after connect
    }
  }
  render();
}

boot();
