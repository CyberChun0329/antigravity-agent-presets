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
  invoke_subagent: string;
  benchmark: string;
  qualification?: string;
  parent?: string;
  conditional?: boolean;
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

interface SensPickInfo {
  balance?: string;
  quality?: string;
  mode?: string;
  balanceWeight?: string;
  qualityWeight?: string;
  balanceAlternatives?: string;
  qualityAlternatives?: string;
  balanceWorkerPick?: string;
  qualityWorkerPick?: string;
}

interface BenchPanel {
  slug: string;
  label: string;
  unit: string;
  v080?: { balance?: string; quality?: string };
  v010?: SensPickInfo;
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

type TreeGroupId = 'fixed' | 'evidence' | 'delivery' | 'design';

interface TreeBranch {
  id: string;
  group: TreeGroupId;
  caseLabel: string;
  conditionZh: string;
  conditionEn: string;
  roles: string;
  readOnly: boolean;
  balanceSwarmZh: string;
  balanceSwarmEn: string;
  qualitySwarmZh: string;
  qualitySwarmEn: string;
  noteZh: string;
  noteEn: string;
  evidenceZh: string;
  evidenceEn: string;
}

interface TreeGroupMeta {
  id: TreeGroupId;
  labelZh: string;
  labelEn: string;
}

type Lang = 'zh' | 'en';

const TREE_GROUPS: TreeGroupMeta[] = [
  { id: 'fixed', labelZh: '02 固定流程、定界搜索与监控', labelEn: '02 Fixed procedures, bounded search & monitor' },
  { id: 'evidence', labelZh: '09 证据判断、既有规则与求解', labelEn: '09 Evidence, existing rules & problem solving' },
  { id: 'delivery', labelZh: '37 成品、写作、软件与操作', labelEn: '37 Delivery, writing, software & operations' },
  { id: 'design', labelZh: '60 新方案、规则、研究与证明', labelEn: '60 New designs, rules, research & proofs' },
];

const TREE_BRANCHES: TreeBranch[] = [
  // Group: fixed (00, 02, 03, 05)
  {
    id: '00',
    group: 'fixed',
    caseLabel: '00',
    conditionZh: '/swarm 停滞看门狗监控（monitor）',
    conditionEn: '/swarm stall watchdog monitor',
    roles: 'monitor',
    readOnly: true,
    balanceSwarmZh: 'Helium/M',
    balanceSwarmEn: 'Helium/M',
    qualitySwarmZh: 'Helium/M',
    qualitySwarmEn: 'Helium/M',
    noteZh: '轻量看板巡检 · 避免继承主对话 Neon/X',
    noteEn: 'Lightweight board watcher · avoids inheriting Neon/X',
    evidenceZh: '固定低成本监控角色，不触碰代码或文件；显式固定 Helium/M 防止继承主对话 Neon/H–X。',
    evidenceEn: 'Low-cost board watchdog that never edits files; explicitly pinned to Helium/M instead of inheriting coordinator Neon/H–X.',
  },
  {
    id: '02',
    group: 'fixed',
    caseLabel: '02',
    conditionZh: '固定流程、给定步骤改动、验证门禁与定界搜索',
    conditionEn: 'Fixed procedures, defined checks, gates & bounded search',
    roles: 'scout · bounded-worker',
    readOnly: false,
    balanceSwarmZh: 'Helium/M',
    balanceSwarmEn: 'Helium/M',
    qualitySwarmZh: 'Helium/H',
    qualitySwarmEn: 'Helium/H',
    noteZh: '仅运行既定命令/校验归 02 · 需实测修复效果转 39/56',
    noteEn: 'Fixed checks/commands stay here · proving a fix routes to 39/56',
    evidenceZh: '按已知步骤与检查条件执行；Balance 省额用 Helium/M（GDP.pdf 42.0%/$0.16），Quality 提升门禁稳定度用 Helium/H（TB 4.1 58.6%/$2.42，CLI TB 59.6%/$1.13 hot）。',
    evidenceEn: 'Follows known steps and defined checks; Balance uses Helium/M (GDP.pdf 42.0%/$0.16), Quality steps up to Helium/H (TB 4.1 58.6%/$2.42, CLI TB 59.6%/$1.13 hot).',
  },
  {
    id: '03',
    group: 'fixed',
    caseLabel: '03',
    conditionZh: '可全量机械核对的读写、计数、替换与字段映射',
    conditionEn: 'Fully checkable reads, copies, counts & complete field mappings',
    roles: 'scout',
    readOnly: true,
    balanceSwarmZh: 'Helium/L',
    balanceSwarmEn: 'Helium/L',
    qualitySwarmZh: 'Helium/M',
    qualitySwarmEn: 'Helium/M',
    noteZh: '严格只读 · v0.10.0 解锁 Helium/L · 不可全量核对回退 02',
    noteEn: 'Read-only · unlocks Helium/L in v0.10.0 · fallback 02 if uncheckable',
    evidenceZh: 'v0.10.0 移除人为 Low 禁令：逐项可机械核验时 Balance 可用 Helium/L（CritPt v2 74.0%/$0.081），Quality 用 Helium/M；注意 Helium/L 不用于写代码或开放式推理（CLI v2.1 仅 13.8%）。',
    evidenceEn: 'v0.10.0 removes arbitrary Low bans: mechanically checkable ops use Helium/L in Balance (CritPt v2 74.0%/$0.081) and Helium/M in Quality; never use Helium/L for coding (CLI v2.1 13.8%).',
  },
  {
    id: '05',
    group: 'fixed',
    caseLabel: '05',
    conditionZh: '仅从图像读取标签、位置与几何关系',
    conditionEn: 'Image-only reading of labels, positions & relationships',
    roles: 'scout',
    readOnly: true,
    balanceSwarmZh: 'Helium/H',
    balanceSwarmEn: 'Helium/H',
    qualitySwarmZh: 'Helium/H',
    qualitySwarmEn: 'Helium/H',
    noteZh: '严格只读 · 解释图像含义转证据判断 09',
    noteEn: 'Read-only · visual interpretation routes to 09',
    evidenceZh: '对照原图核对可见标签/位置/关系（vials-aa），两档统一 Helium/H；需要解读业务或科学含义时转 09。',
    evidenceEn: 'Checks labels, positions, or relations against the image alone (vials-aa); both presets use Helium/H and route interpretation to 09.',
  },

  // Group: evidence (09, 09p, 12, 13, 18, 14, 14c, 30, 31/31h, 33, 35)
  {
    id: '09',
    group: 'evidence',
    caseLabel: '09',
    conditionZh: '证据判断、既有规则适用与独立盲审',
    conditionEn: 'Evidence & rule judgment, reconciliation & blind review',
    roles: 'analyst · reviewer',
    readOnly: true,
    balanceSwarmZh: 'Neon/M',
    balanceSwarmEn: 'Neon/M',
    qualitySwarmZh: 'Neon/H',
    qualitySwarmEn: 'Neon/H',
    noteZh: '严格只读 · 区分观察与推断 · 盲审隐藏先前结论',
    noteEn: 'Read-only · separate observation & inference · blind review',
    evidenceZh: 'Omniscience 上 Neon/M (51.1/$0.019, 16.2% 幻觉率) 与 Neon/H (53.8/$0.047, 13.9% 幻觉率) 领先同价 Helium，适合规则与证据核查。',
    evidenceEn: 'On Omniscience, Neon/M (51.1/$0.019, 16.2% hal) and Neon/H (53.8/$0.047, 13.9% hal) lead Helium for grounded rule/evidence review.',
  },
  {
    id: '09p',
    group: 'evidence',
    caseLabel: '09p',
    conditionZh: '多项专业判断（知识、记录与规则共同决定结论）',
    conditionEn: 'Combined professional judgment across 6 domain indexes',
    roles: 'analyst',
    readOnly: true,
    balanceSwarmZh: 'Helium/X',
    balanceSwarmEn: 'Helium/X',
    qualitySwarmZh: 'Neon/H',
    qualitySwarmEn: 'Neon/H',
    noteZh: 'v0.10.0 新增 · 两档均较原始 IIA 偏离（避 unresolved / 省 ~43%）',
    noteEn: 'New in v0.10.0 · both presets depart raw IIA (6/6 coverage / -43%)',
    evidenceZh: '6 域 AA Capability Indexes 极小化最大遗憾：Balance 偏离 unresolved → Helium/X（全 6 域完整配对最低最大遗憾 0.0246，领跑金融 64.16 / 战略 66.35 / 医疗 59.40）；Quality 偏离 Neon/X → Neon/H（遗憾 0.0126 vs 0.0079，领跑法律 64.36，省约 43% 费用与等待）。',
    evidenceEn: '6-domain AA Capability Indexes minimax regret: Balance departs unresolved → Helium/X (best 6/6 complete pair, 0.0246 max regret; leads Finance 64.16, Strategy 66.35, Healthcare 59.40); Quality departs Neon/X → Neon/H (0.0126 vs 0.0079, leads Legal 64.36, ~43% cheaper/faster).',
  },
  {
    id: '12',
    group: 'evidence',
    caseLabel: '12',
    conditionZh: '按要点综合给定材料（每项可回查原文）',
    conditionEn: 'Checklist synthesis across supplied records (GDP.pdf)',
    roles: 'bounded-analyst',
    readOnly: true,
    balanceSwarmZh: 'Neon/L',
    balanceSwarmEn: 'Neon/L',
    qualitySwarmZh: 'Neon/L',
    qualitySwarmEn: 'Neon/L',
    noteZh: '严格只读 · 全 15 档最高 GDP.pdf 通过率 43.6% · 淘汰孤立 Hy/M',
    noteEn: 'Read-only · top GDP.pdf pass rate (43.6%) · drops solo Hy/M',
    evidenceZh: 'GDP.pdf (C/p)：Neon/L 达全 15 档最高通过率 43.6% ($0.175/51.8s)，直赢 Quality IIA；Balance 距 Hydrogen/M (41.8%/$0.129) 仅 0.0008 效用差（±25% 敏感度内），偏离 Hydrogen/M → Neon/L 以换取 +1.8pp 并避免孤立档位。',
    evidenceEn: 'GDP.pdf (C/p): Neon/L tops all 15 Gemini variants (43.6%/$0.175/51.8s), winning Quality IIA outright; Balance departs Hydrogen/M → Neon/L (within 0.0008 utility, ±25% alternatives) for +1.8pp without adding a single-use tier.',
  },
  {
    id: '13-18',
    group: 'evidence',
    caseLabel: '13 · 18',
    conditionZh: '单条因果/执行路径溯源（13）或既定参照对比判断（18）',
    conditionEn: 'Single causal/execution path trace (13) or fixed-ref judgment (18)',
    roles: 'bounded-analyst · reviewer',
    readOnly: true,
    balanceSwarmZh: 'Hydrogen/H',
    balanceSwarmEn: 'Hydrogen/H',
    qualitySwarmZh: 'Hydrogen/H',
    qualitySwarmEn: 'Hydrogen/H',
    noteZh: '严格只读 · 幻觉率仅 8.7%（几乎减半 Helium/H 15.8%）',
    noteEn: 'Read-only · 8.7% Omniscience hal (nearly half Helium/H 15.8%)',
    evidenceZh: '保留 Hydrogen/H 专攻单路径追因与参照对比：原生 CLI SWE-Atlas-QnA 54.6%（$0.81 hot），Omniscience 幻觉率仅 8.7%（Helium/H 为 15.8%）。',
    evidenceEn: 'Retains Hydrogen/H for single-path trace & fixed-reference checks: 54.6% CLI SWE-Atlas-QnA ($0.81 hot) and 8.7% Omniscience hallucination (vs Helium/H 15.8%).',
  },
  {
    id: '14',
    group: 'evidence',
    caseLabel: '14',
    conditionZh: '冲突记录或多条交互路径重建（非纯代码）',
    conditionEn: 'Reconstruct conflicting records or interacting paths (MLCR-AA)',
    roles: 'analyst',
    readOnly: true,
    balanceSwarmZh: 'Helium/X',
    balanceSwarmEn: 'Helium/X',
    qualitySwarmZh: 'Helium/X',
    qualitySwarmEn: 'Helium/X',
    noteZh: '2026-12-27 新发夺冠 · 幻觉风险压倒长文覆盖时升 Neon/H–X',
    noteEn: '2026-12-27 refresh winner · escalate to Neon/H–X if hal dominates',
    evidenceZh: 'MLCR-AA (C/p, 2026-12-27)：新发布的 Helium/X 直赢两档 IIA（35.56% 综合 / 51.40% 准确 / 64.80% 完整 / $0.197），击败 Neon/M (30.56%)、Neon/H (28.89%) 与 Neon/X (31.67%)。',
    evidenceEn: 'MLCR-AA (C/p, 2026-12-27): newly published Helium/X wins both Balance & Quality IIA outright (35.56% overall / 51.40% acc / 64.80% comp / $0.197), ahead of Neon/M (30.56%), Neon/H (28.89%), and Neon/X (31.67%).',
  },
  {
    id: '14c',
    group: 'evidence',
    caseLabel: '14c',
    conditionZh: '仅凭仓库代码解释多条交互路径（SWE-Atlas-QnA）',
    conditionEn: 'Interacting paths explained from repo code alone (CLI:QA)',
    roles: 'analyst',
    readOnly: true,
    balanceSwarmZh: 'Neon/H',
    balanceSwarmEn: 'Neon/H',
    qualitySwarmZh: 'Neon/X',
    qualitySwarmEn: 'Neon/X',
    noteZh: '严格只读 · Balance 偏离 Neon/X → Neon/H（省 43% 热费 / 快 7.2m）',
    noteEn: 'Read-only · Balance departs Neon/X → Neon/H (-43% hot / -7.2m)',
    evidenceZh: '原生 antigravity-cli SWE-Atlas-QnA (C/p, cache=0/1)：Neon/X 67.74% 直赢两档 IIA（领先 Neon/H +8.1pp、Helium/X +16.7pp）；Balance 偏离 Neon/X → Neon/H（59.68%，热费降 43% $1.39 vs $2.44，快 7.2 分钟）。',
    evidenceEn: 'Native CLI SWE-Atlas-QnA (C/p, cache=0/1): Neon/X (67.74%) wins both IIA presets (+8.1pp vs Neon/H, +16.7pp vs Helium/X); Balance departs to Neon/H (59.68%, -43% hot cost, -7.2m).',
  },
  {
    id: '30',
    group: 'evidence',
    caseLabel: '30',
    conditionZh: '争点覆盖与记录保真同时决定验收（Harvey LAB-AA）',
    conditionEn: 'Issue coverage & record fidelity together (Harvey LAB-AA)',
    roles: 'critical',
    readOnly: false,
    balanceSwarmZh: 'Neon/X',
    balanceSwarmEn: 'Neon/X',
    qualitySwarmZh: 'Neon/X',
    qualitySwarmEn: 'Neon/X',
    noteZh: '严格支配 Carbon/H（得分/成本/速度全胜）',
    noteEn: 'Strictly dominates Carbon/H on score, cost & speed',
    evidenceZh: 'Harvey LAB-AA：Neon/X（5.83% 严格全通过 / $7.57 / 1421s）在得分、成本、耗时三项全面支配 Carbon/H（3.89% / $9.10 / 1904s）。',
    evidenceEn: 'Harvey LAB-AA: Neon/X (5.83% strict pass / $7.57 / 1421s) strictly dominates Carbon/H (3.89% / $9.10 / 1904s) on score, cost, and speed.',
  },
  {
    id: '31-31h',
    group: 'evidence',
    caseLabel: '31 · 31h',
    conditionZh: '只验最终答案（31）与高难闭卷多步求解（31h）',
    conditionEn: 'Final-answer-only (31) & difficult closed-book reasoning (31h)',
    roles: 'analyst · critical',
    readOnly: false,
    balanceSwarmZh: 'Neon/M',
    balanceSwarmEn: 'Neon/M',
    qualitySwarmZh: 'Neon/H',
    qualitySwarmEn: 'Neon/H',
    noteZh: 'v0.10.0 新增 31h · 极致准确率时 Quality 可升 Neon/X (71.3%)',
    noteEn: '31h added in v0.10.0 · Quality may escalate to Neon/X (71.3%)',
    evidenceZh: 'HLE-Diamond (C/p)：Balance 采用 Neon/M (63.6%/$0.28/143s)，Quality 采用 Neon/H (68.4%/$0.74/346s)；Neon/X 达 71.3% 但费用 2.6× ($1.95)、等待 2.3×。',
    evidenceEn: 'HLE-Diamond (C/p): Balance adopts Neon/M (63.6%/$0.28/143s), Quality adopts Neon/H (68.4%/$0.74/346s); Neon/X hits 71.3% at 2.6× cost ($1.95) and 2.3× wait.',
  },
  {
    id: '33',
    group: 'evidence',
    caseLabel: '33',
    conditionZh: '已要求顶档努力度的离线研究数学（只验答案）',
    conditionEn: 'Offline research math when top-tier effort is required',
    roles: 'critical',
    readOnly: false,
    balanceSwarmZh: 'Neon/X',
    balanceSwarmEn: 'Neon/X',
    qualitySwarmZh: 'Neon/X',
    qualitySwarmEn: 'Neon/X',
    noteZh: '验推导/证明走 64',
    noteEn: 'Graded proofs route to 64',
    evidenceZh: 'Neon/X 领跑 HLE-Diamond (71.3%) 与 FrontierPhysics (24.59%)；仅在任务明确要求顶档研究数学求解时启用。',
    evidenceEn: 'Neon/X leads HLE-Diamond (71.3%) and FrontierPhysics (24.59%); reserved for research-level math requiring top-tier effort.',
  },
  {
    id: '35',
    group: 'evidence',
    caseLabel: '35',
    conditionZh: '工具辅助的研究级物理求解（CritPt v2）',
    conditionEn: 'Tool-assisted research physics (CritPt v2)',
    roles: 'bounded-analyst',
    readOnly: true,
    balanceSwarmZh: 'Helium/L',
    balanceSwarmEn: 'Helium/L',
    qualitySwarmZh: 'Helium/M',
    qualitySwarmEn: 'Helium/M',
    noteZh: 'v0.10.0 解锁 Helium/L · Carbon/M 仅作手动小众备选',
    noteEn: 'Unlocks Helium/L · Carbon/M remains manual niche option',
    evidenceZh: 'CritPt v2 (C/p, 70 题)：Balance 采用 Helium/L (74.0%/$0.081/44s，比 Helium/M 省 3× 且快 2.5×)，Quality 采用 Helium/M (78.6%/$0.240/109s，支配 Hydrogen/M 77.7%/$0.296)。Carbon/M (82.3%/$2.33) 保留为手动备选。',
    evidenceEn: 'CritPt v2 (C/p, 70 tasks): Balance adopts Helium/L (74.0%/$0.081/44s, 3× cheaper & 2.5× faster), Quality adopts Helium/M (78.6%/$0.240/109s, dominates Hydrogen/M 77.7%/$0.296). Carbon/M (82.3%/$2.33) is manual-only.',
  },

  // Group: delivery (37, 38, 38e, 38v, 39, 44, 44m, 71, 73, 48, 56, 56o, 52, 55, 57, 57t, 58)
  {
    id: '37',
    group: 'delivery',
    caseLabel: '37',
    conditionZh: '成品交付与操作（总入口）',
    conditionEn: 'Delivery and operations (parent entry)',
    roles: 'implementer',
    readOnly: false,
    balanceSwarmZh: 'Helium/X',
    balanceSwarmEn: 'Helium/X',
    qualitySwarmZh: 'Neon/H',
    qualitySwarmEn: 'Neon/H',
    noteZh: '按实际用途验收 · 探索操作单一负责人跟进到终态回读',
    noteEn: 'Verify in actual use · single owner through readback',
    evidenceZh: 'AA-Briefcase 上 Helium/X 达 1751.4 Elo ($3.10) 居全 15 档之首；Quality 综合入口采用 Neon/H 兼顾规则、代码与终端恢复。',
    evidenceEn: 'Helium/X leads AA-Briefcase at 1751.4 Elo ($3.10); Quality parent defaults to Neon/H to balance rules, coding, and terminal recovery.',
  },
  {
    id: '38',
    group: 'delivery',
    caseLabel: '38',
    conditionZh: '起草与实质改写（事实与主张已定）',
    conditionEn: 'Drafting & substantive rewriting (briefcase-docx)',
    roles: 'bounded-worker',
    readOnly: false,
    balanceSwarmZh: 'Helium/M',
    balanceSwarmEn: 'Helium/M',
    qualitySwarmZh: 'Helium/X',
    qualitySwarmEn: 'Helium/X',
    noteZh: 'v0.10.0 写作拆分 · 强引文/版式约束时 Quality 升 Neon/H',
    noteEn: 'v0.10.0 writing split · escalate Q to Neon/H for strict citations',
    evidenceZh: 'briefcase-docx：Balance 用 Helium/M (50.9%/$1.00, 1517.9 Elo)；Quality 偏离 Carbon/H (63.3%/$8.16, 34m, slop 1658.4) → Helium/X (58.0%/$3.00, 快 2×, 最低 slop 1437.8, 最高 naturalSounding 998.2, 1751.4 Elo)。严格引文/版式时升 Neon/H (59.2% docx, News 44%, ModelDial 91.5)。',
    evidenceEn: 'briefcase-docx: Balance uses Helium/M (50.9%/$1.00, 1517.9 Elo); Quality departs Carbon/H (63.3%/$8.16, slop 1658.4) → Helium/X (58.0%/$3.00, 2× faster, lowest slop 1437.8, highest naturalSounding 998.2). Escalate Q to Neon/H (59.2% docx, News 44%, ModelDial 91.5) for strict format/citations.',
  },
  {
    id: '38e',
    group: 'delivery',
    caseLabel: '38e',
    conditionZh: '局部改稿、纠错与审校（对照原文最小改动）',
    conditionEn: 'Local edits, proofreading & minimal-diff polish',
    roles: 'bounded-worker',
    readOnly: false,
    balanceSwarmZh: 'Helium/M',
    balanceSwarmEn: 'Helium/M',
    qualitySwarmZh: 'Helium/M',
    qualitySwarmEn: 'Helium/M',
    noteZh: 'v0.10.0 写作拆分 · 最小改动校对',
    noteEn: 'v0.10.0 writing split · minimal-change proofreading',
    evidenceZh: '两档保持 Helium/M（AI Writing Benchmark 上 Helium/H 达 92.8，AA-Briefcase 上 Helium/M 1517.9 Elo/$0.92，docx 50.9%/$1.00）。',
    evidenceEn: 'Retains Helium/M on both presets (Helium/H hits 92.8 on AI Writing Benchmark; Helium/M hits 1517.9 Elo/$0.92 on AA-Briefcase and 50.9% docx).',
  },
  {
    id: '38v',
    group: 'delivery',
    caseLabel: '38v',
    conditionZh: '文风与叙事主导的创作（ToneBench）',
    conditionEn: 'Style-led or narrative writing (ToneBench)',
    roles: 'bounded-worker',
    readOnly: false,
    balanceSwarmZh: 'Hydrogen/L',
    balanceSwarmEn: 'Hydrogen/L',
    qualitySwarmZh: 'Hydrogen/H',
    qualitySwarmEn: 'Hydrogen/H',
    noteZh: 'v0.10.0 解锁 Hydrogen/L · 中文叙事可升 Neon/H (ModelDial 91.5)',
    noteEn: 'Unlocks Hydrogen/L · Chinese narrative may escalate to Neon/H',
    evidenceZh: 'ToneBench (Google 9 组)：Balance 用 Hydrogen/L (1682 Elo/$0.052/30s，style 75.5 / clarity 79.7 最高)；Quality 偏离至 Hydrogen/H (距 IIA 仅 0.0064 遗憾，最高 1724 Elo / 80.7 / AI Writing 88.6，Omniscience 幻觉减半 8.7% vs 18.8%)。中文叙事可升 Neon/H (ModelDial 91.5 / narrative 100)。',
    evidenceEn: 'ToneBench (9 Gemini pairs): Balance uses Hydrogen/L (1682 Elo/$0.052/30s, top style 75.5 & clarity 79.7); Quality departs to Hydrogen/H (0.0064 IIA regret, top 1724 Elo / 80.7 / AI Writing 88.6, halves Omniscience hal 8.7% vs 18.8%). Chinese narrative: Neon/H (ModelDial 91.5 / narrative 100).',
  },
  {
    id: '39',
    group: 'delivery',
    caseLabel: '39',
    conditionZh: '单组件软件实现、修复与重构（含契约测试）',
    conditionEn: 'Single-component feature, fix or refactor',
    roles: 'bounded-worker',
    readOnly: false,
    balanceSwarmZh: 'Helium/X',
    balanceSwarmEn: 'Helium/X',
    qualitySwarmZh: 'Helium/X',
    qualitySwarmEn: 'Helium/X',
    noteZh: '双料冠军 · 切忌降级 Helium/M (23.8%) · 并行写用 share',
    noteEn: 'Leads CLI & II FC 2.0 · never drop to Helium/M (23.8%)',
    evidenceZh: 'Helium/X 赢原生 CLI FC 2.0 (39.68%/$0.95 hot, 942s) 与 II FC 2.0 (40.16%/$3.32/7.5m)；Helium/M 在 II FC 2.0 仅 23.77%（CLI 23.75%）。',
    evidenceEn: 'Helium/X wins native CLI FC 2.0 (39.68%/$0.95 hot, 942s) and II FC 2.0 (40.16%/$3.32/7.5m); Helium/M drops to 23.77% on II FC 2.0 (23.75% CLI).',
  },
  {
    id: '44',
    group: 'delivery',
    caseLabel: '44',
    conditionZh: '跨组件集成与端到端完整路径（单一负责人）',
    conditionEn: 'Cross-component integration & E2E behavior',
    roles: 'implementer',
    readOnly: false,
    balanceSwarmZh: 'Helium/X',
    balanceSwarmEn: 'Helium/X',
    qualitySwarmZh: 'Neon/H',
    qualitySwarmEn: 'Neon/H',
    noteZh: 'Quality 偏离 Helium/X → Neon/H（综合 CLI 55.25% / FC 43.28%）',
    noteEn: 'Quality departs Helium/X → Neon/H (CLI 55.25% / FC 43.28%)',
    evidenceZh: 'CLI:FC 上 Balance 采用 Helium/X (39.68%/$0.95 hot，#1 CLI:Index Balance 50.12%/$1.72)；Quality 偏离至 Neon/H，领跑独立 FC 2.0 (43.28% vs 40.16%)、CLI:Index (55.25%)、CLI:QA (59.68%) 与 CLI:TB (64.65%)。',
    evidenceEn: 'On CLI:FC, Balance adopts Helium/X (39.68%/$0.95 hot, #1 CLI:Index 50.12%/$1.72); Quality departs to Neon/H, leading standalone FC 2.0 (43.28% vs 40.16%), CLI:Index (55.25%), CLI:QA (59.68%), and CLI:TB (64.65%).',
  },
  {
    id: '44m',
    group: 'delivery',
    caseLabel: '44m',
    conditionZh: '工期与预算充足的跨语言等价迁移',
    conditionEn: 'Cross-language migration (extra time & budget)',
    roles: 'critical',
    readOnly: false,
    balanceSwarmZh: 'Neon/X',
    balanceSwarmEn: 'Neon/X',
    qualitySwarmZh: 'Neon/X',
    qualitySwarmEn: 'Neon/X',
    noteZh: '常规预算仍走 44',
    noteEn: 'Standard budgets stay on 44',
    evidenceZh: 'Neon/X 领跑 CLI v2.1 综合 (58.81%)、II FC 2.0 (44.41%) 与 CLI QA (67.74%)；仅在预算与工期充裕时使用。',
    evidenceEn: 'Neon/X leads CLI v2.1 (58.81%), II FC 2.0 (44.41%), and CLI QA (67.74%); use only when both budget and schedule allow longer runs.',
  },
  {
    id: '71',
    group: 'delivery',
    caseLabel: '71',
    conditionZh: '浏览器三维交互体验（完整应用）',
    conditionEn: 'Interactive browser 3D experience',
    roles: 'implementer',
    readOnly: false,
    balanceSwarmZh: 'Neon/H',
    balanceSwarmEn: 'Neon/H',
    qualitySwarmZh: 'Neon/X',
    qualitySwarmEn: 'Neon/X',
    noteZh: 'v0.10.0 新增 · 数据/状态链路走 44 · 单场景保真走 73',
    noteEn: 'New in v0.10.0 · state flows → 44 · single scene → 73',
    evidenceZh: '场景视觉与交互体验主导验收；测试输入、反馈与可用性，整应用需连同场景外流程一并验证。',
    evidenceEn: 'Governs when 3D scene visuals & interactivity drive acceptance; test input, feedback, usability, and surrounding app flows.',
  },
  {
    id: '73',
    group: 'delivery',
    caseLabel: '73',
    conditionZh: '单场景 3D 视觉保真与交互质量（AA-3D）',
    conditionEn: 'Single-scene 3D visual fidelity & interaction (AA-3D)',
    roles: 'critical',
    readOnly: false,
    balanceSwarmZh: 'Neon/X',
    balanceSwarmEn: 'Neon/X',
    qualitySwarmZh: 'Neon/X',
    qualitySwarmEn: 'Neon/X',
    noteZh: 'v0.10.0 新增 · 严格支配 Carbon/H（+45 Elo 更便宜更快）',
    noteEn: 'New in v0.10.0 · strictly dominates Carbon/H',
    evidenceZh: 'AA-3D：Neon/X（1219.1 Elo / $7.96 / 1776s）严格支配 Carbon/H（1174.2 Elo / $8.81 / 2389s），领先 Hydrogen/X +100 Elo ($4.33)。',
    evidenceEn: 'AA-3D: Neon/X (1219.1 Elo / $7.96 / 1776s) strictly dominates Carbon/H (1174.2 Elo / $8.81 / 2389s) and beats Hydrogen/X ($4.33) by +100 Elo.',
  },
  {
    id: '48',
    group: 'delivery',
    caseLabel: '48',
    conditionZh: '授权、状态顺序敏感的多步操作（AutomationBench v1.5）',
    conditionEn: 'Permission- or state-sensitive multi-step ops',
    roles: 'operator',
    readOnly: false,
    balanceSwarmZh: 'Helium/X',
    balanceSwarmEn: 'Helium/X',
    qualitySwarmZh: 'Neon/X',
    qualitySwarmEn: 'Neon/X',
    noteZh: '两档最低护栏违规梯队（49 / 38 违规）· 结果不明先回读',
    noteEn: 'Lowest guardrail violations (49 / 38) · read back before retry',
    evidenceZh: 'AutomationBench v1.5 (300 题)：Balance 用 Helium/X (85.19%/$0.318/192s, 49 违规)；Quality 用 Neon/X (89.25%/$0.777/423s, 38 违规最低 + #1 InboxBench 40.0%)。',
    evidenceEn: 'AutomationBench v1.5 (300 runs): Balance uses Helium/X (85.19%/$0.318/192s, 49 viol); Quality uses Neon/X (89.25%/$0.777/423s, 38 viol lowest + #1 InboxBench 40.0%).',
  },
  {
    id: '56',
    group: 'delivery',
    caseLabel: '56',
    conditionZh: '终端主导的失效环境诊断与恢复（CLI:TB）',
    conditionEn: 'Terminal-led environment recovery (CLI:TB)',
    roles: 'implementer',
    readOnly: false,
    balanceSwarmZh: 'Helium/H',
    balanceSwarmEn: 'Helium/H',
    qualitySwarmZh: 'Neon/H',
    qualitySwarmEn: 'Neon/H',
    noteZh: '只执行给定命令归 02 · Neon/H 严格胜 Carbon/H',
    noteEn: 'Fixed commands alone → 02 · Neon/H beats Carbon/H',
    evidenceZh: '原生 CLI TB v4 (C/p, cache=0/1)：Balance 用 Helium/H (59.60%/$1.13 hot/829s)；Quality 用 Neon/H (64.65%/$2.67 hot/1398s，比 Carbon/H 64.65%/$5.73 便宜一半以上)。',
    evidenceEn: 'Native CLI TB v4 (C/p, cache=0/1): Balance uses Helium/H (59.60%/$1.13 hot/829s); Quality uses Neon/H (64.65%/$2.67 hot/1398s, under half Carbon/H $5.73).',
  },
  {
    id: '56o',
    group: 'delivery',
    caseLabel: '56o',
    conditionZh: '其他界面主导的环境恢复（非终端）',
    conditionEn: 'Other non-terminal environment recovery (MKA)',
    roles: 'operator · implementer',
    readOnly: false,
    balanceSwarmZh: 'Helium/H',
    balanceSwarmEn: 'Helium/H',
    qualitySwarmZh: 'Helium/X',
    qualitySwarmEn: 'Helium/X',
    noteZh: '恢复后复跑原失败检查',
    noteEn: 'Rerun original failing check after restore',
    evidenceZh: '通过常用操作界面恢复故障环境；MKA 上 Helium/X 达 53.8%/$2.11/536s，AA-Briefcase 1751.4 Elo。',
    evidenceEn: 'Restores failed non-terminal environments via standard UI; Helium/X hits 53.8%/$2.11/536s on MKA and 1751.4 Elo on AA-Briefcase.',
  },
  {
    id: '52',
    group: 'delivery',
    caseLabel: '52',
    conditionZh: '依赖随输入联动的可编辑成品（xlsx / pptx / pdf）',
    conditionEn: 'Editable deliverables with live dependencies',
    roles: 'implementer',
    readOnly: false,
    balanceSwarmZh: 'Helium/X',
    balanceSwarmEn: 'Helium/X',
    qualitySwarmZh: 'Helium/X',
    qualitySwarmEn: 'Helium/X',
    noteZh: '重开原生文件改输入验重算 · 复杂 xlsx 可升 Neon/X (61.8%)',
    noteEn: 'Reopen & vary inputs · complex xlsx may escalate to Neon/X (61.8%)',
    evidenceZh: 'Helium/X 领跑 AA-Briefcase 综合 (1751.4 Elo/$3.10 vs Neon/X 1690.7 Elo/$6.69) 与 PDF (65.5%)；复杂表格公式重算时 Quality 可升 Neon/X (61.8% vs 58.2% xlsx)。',
    evidenceEn: 'Helium/X leads AA-Briefcase (1751.4 Elo/$3.10 vs Neon/X 1690.7/$6.69) and PDF (65.5%); escalate Quality to Neon/X (61.8% vs 58.2% xlsx) for complex live formulas.',
  },
  {
    id: '55',
    group: 'delivery',
    caseLabel: '55',
    conditionZh: '迭代参数化几何、约束与装配核验',
    conditionEn: 'Iterative parametric geometry & assemblies',
    roles: 'implementer · critical',
    readOnly: false,
    balanceSwarmZh: 'Neon/H',
    balanceSwarmEn: 'Neon/H',
    qualitySwarmZh: 'Neon/X',
    qualitySwarmEn: 'Neon/X',
    noteZh: 'Engineering Index 双档领跑',
    noteEn: 'Leads Engineering Index across both presets',
    evidenceZh: 'AA Engineering Index：Neon/H 赢 Balance IIA (61.24)，Neon/X 赢 Quality IIA (63.55)。',
    evidenceEn: 'AA Engineering Index: Neon/H wins Balance IIA (61.24) and Neon/X wins Quality IIA (63.55).',
  },
  {
    id: '57',
    group: 'delivery',
    caseLabel: '57',
    conditionZh: '按已知方法开展科学计算（保留复算步骤）',
    conditionEn: 'Scientific computing with an established method',
    roles: 'implementer',
    readOnly: false,
    balanceSwarmZh: 'Neon/M',
    balanceSwarmEn: 'Neon/M',
    qualitySwarmZh: 'Neon/H',
    qualitySwarmEn: 'Neon/H',
    noteZh: '误差界/稳定性主导转 58 · 终端科学流转 57t',
    noteEn: 'Error bounds → 58 · terminal sci workflow → 57t',
    evidenceZh: 'TB-Science：Neon/M (54.8%/$4.93) 与 Neon/H (65.7%/$9.98) 兼顾科学收敛与成本；需要完整终端验证流转 57t。',
    evidenceEn: 'TB-Science: Neon/M (54.8%/$4.93) and Neon/H (65.7%/$9.98) balance convergence checks with cost; terminal validation workflows route to 57t.',
  },
  {
    id: '57t',
    group: 'delivery',
    caseLabel: '57t',
    conditionZh: '需终端验证的完整科学工作流（TB-Science）',
    conditionEn: 'Scientific workflow with terminal validation (TB-Science)',
    roles: 'implementer · critical',
    readOnly: false,
    balanceSwarmZh: 'Neon/H',
    balanceSwarmEn: 'Neon/H',
    qualitySwarmZh: 'Neon/X',
    qualitySwarmEn: 'Neon/X',
    noteZh: 'v0.10.0 新增 · Balance 偏离 Neon/X → Neon/H（省 46% / 快 12.2m）',
    noteEn: 'New in v0.10.0 · Balance departs Neon/X → Neon/H (-46% / -12.2m)',
    evidenceZh: 'TB-Science (C/p, 70 题)：Neon/X (71.90%/$18.54/40.2m) 直赢两档 IIA；Balance 偏离至 Neon/H (65.71%/$9.98/28.0m，Balance IIA #2)，省 46% 成本并少等 12.2 分钟。',
    evidenceEn: 'TB-Science (C/p, 70 tasks): Neon/X (71.90%/$18.54/40.2m) wins both IIA presets; Balance departs to Neon/H (65.71%/$9.98/28.0m, #2 IIA), cutting cost 46% and wait by 12.2m.',
  },
  {
    id: '58',
    group: 'delivery',
    caseLabel: '58',
    conditionZh: '数值误差界与稳定性决定验收',
    conditionEn: 'Numerical error bounds & stability acceptance',
    roles: 'implementer · critical',
    readOnly: false,
    balanceSwarmZh: 'Neon/H',
    balanceSwarmEn: 'Neon/H',
    qualitySwarmZh: 'Neon/H',
    qualitySwarmEn: 'Neon/H',
    noteZh: '叠加终端科学流时在 57t 内附带此检查',
    noteEn: 'Attach to 57t when terminal scientific validation also applies',
    evidenceZh: '保留 Neon/H 出具误差界与稳定性证据；若同时需要终端实现与复跑，则在 57t 内叠加检查。',
    evidenceEn: 'Keeps Neon/H to produce error-bound & stability evidence; combine with 57t when terminal validation also governs.',
  },

  // Group: design (60, 63, 64, 64a, 70)
  {
    id: '60',
    group: 'design',
    caseLabel: '60',
    conditionZh: '新方案、规则与方法（含可点击评审原型）',
    conditionEn: 'New designs, rules & methods (incl. review prototypes)',
    roles: 'critical',
    readOnly: false,
    balanceSwarmZh: 'Neon/H',
    balanceSwarmEn: 'Neon/H',
    qualitySwarmZh: 'Neon/H',
    qualitySwarmEn: 'Neon/H',
    noteZh: '实际功能实现走 39',
    noteEn: 'Working feature code routes to 39',
    evidenceZh: '按目标用例、边界与例外评审新规则；实际功能代码转软件实现 (39)。',
    evidenceEn: 'Reviews new rules against target cases, boundaries, and exceptions; working feature implementation routes to 39.',
  },
  {
    id: '63',
    group: 'design',
    caseLabel: '63',
    conditionZh: '研究设计（假设、方法、观测与证伪条件）',
    conditionEn: 'Research design (hypotheses & falsification)',
    roles: 'critical',
    readOnly: false,
    balanceSwarmZh: 'Neon/H',
    balanceSwarmEn: 'Neon/H',
    qualitySwarmZh: 'Neon/X',
    qualitySwarmEn: 'Neon/X',
    noteZh: 'TinkerBench 领先 Carbon/H · DeepRSI 评估耗时短 22%',
    noteEn: 'Leads TinkerBench · DeepRSI 22% faster eval time',
    evidenceZh: 'Neon/X 在 TinkerBench 达 23.39（Carbon/H 19.78），在 DeepRSI 匹配 Carbon/H（1642.3 vs 1648.7），评估耗时短 22%（21,641s vs 27,798s）。',
    evidenceEn: 'Neon/X leads TinkerBench (23.39 vs Carbon/H 19.78) and matches DeepRSI (1642.3 vs 1648.7) with 22% faster eval time (21,641s vs 27,798s).',
  },
  {
    id: '64',
    group: 'design',
    caseLabel: '64',
    conditionZh: '证明、推导与反例（缺失关键推理或构造）',
    conditionEn: 'Proofs, derivations & counterexamples (missing key step)',
    roles: 'critical · Primary',
    readOnly: false,
    balanceSwarmZh: 'Neon/H',
    balanceSwarmEn: 'Neon/H',
    qualitySwarmZh: 'Neon/X',
    qualitySwarmEn: 'Neon/X',
    noteZh: '关键论证已清转 64a · 仅跑形式化检查器转 02',
    noteEn: 'Known argument → 64a · fixed checker alone → 02',
    evidenceZh: 'Neon/X 领跑 FrontierPhysics (24.59%) 与 HLE-Diamond (71.3%)；形式化工作须由指定检查器在原前提下验收原命题。',
    evidenceEn: 'Neon/X leads FrontierPhysics (24.59%) and HLE-Diamond (71.3%); formal proofs require the specified checker to accept the exact target.',
  },
  {
    id: '64a',
    group: 'design',
    caseLabel: '64a',
    conditionZh: '已知关键论证（迁移、补全并核查细节）',
    conditionEn: 'Known key argument (adapt, complete & verify details)',
    roles: 'analyst · critical',
    readOnly: false,
    balanceSwarmZh: 'Neon/M',
    balanceSwarmEn: 'Neon/M',
    qualitySwarmZh: 'Neon/H',
    qualitySwarmEn: 'Neon/H',
    noteZh: 'v0.10.0 证明拆分 · 缺不变量/构造回退 64',
    noteEn: 'v0.10.0 proof split · missing invariant/construction → 64',
    evidenceZh: '已有关键论证时降一档节约额度（Balance Neon/M / Quality Neon/H）；若缺不变量或关键构造立即回退 64。',
    evidenceEn: 'Steps down one effort tier when the key argument is already known (Neon/M Bal / Neon/H Qual); fall back to 64 if an invariant or construction is missing.',
  },
  {
    id: '70',
    group: 'design',
    caseLabel: '70',
    conditionZh: '交互方案设计（状态、操作与反馈）',
    conditionEn: 'Interaction design (states, actions & feedback)',
    roles: 'implementer · critical',
    readOnly: false,
    balanceSwarmZh: 'Helium/X',
    balanceSwarmEn: 'Helium/X',
    qualitySwarmZh: 'Neon/H',
    qualitySwarmEn: 'Neon/H',
    noteZh: '功能实现走 39',
    noteEn: 'Implementation routes to 39',
    evidenceZh: 'Helium/X 领跑 Briefcase Presentation (1882.5 Elo/$3.10)；Quality 改用 Neon/H 强化多屏状态契约与规则综合。',
    evidenceEn: 'Helium/X leads Briefcase Presentation (1882.5 Elo/$3.10); Quality uses Neon/H for stronger multi-screen contract & rule synthesis.',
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
      '主对话保持 <strong>Neon XHigh</strong>；v0.10.0 <strong>10 档池</strong>（He/L·M·H·X · Hy/L·H · N/L·M·H·X）由 IIA + <code>C/p</code> 极小化遗憾选出，覆盖 38 项上游场景与 <code>00</code> 监控；排除 Helium/Min、Hy-M·X 与常规 Carbon。',
    balanceDesc:
      '最高质量/额度性价比：<strong>He/L·M·H·X</strong> 覆盖监控/核对/写作/单组件/交付，<strong>Hy/L·H</strong> 专攻文风创作与单路追因，<strong>N/L·M·H·X</strong> 负责文档/求解/科学/3D 与 Harvey 保真。',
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
      '重型多路协作任务自动开启 <code>/swarm</code>（≥3 条并行工作流、≥5 独立目标分片、跨模块大重构/全仓审计或 <code>/goal</code> 长程任务，配早期并行 <code>verifier</code> 与点对点交接）；常规 3–5 文件改动、1–2 切片或单作者 + 盲审走零启动税的精确 <code>invoke_subagent</code>。',
    autoSwarmDescOff:
      '已关闭自动触发。日常委派走精确 10 档 <code>invoke_subagent</code>；需要多路大并发、点对点 <code>verifier</code> 或看板协作时仍可手动输入 <code>/swarm</code> 或 <code>/goal /swarm</code>。',
    toastAutoSwarm: (on: boolean) =>
      on
        ? '已开启 Auto-Swarm 自动模式 — 下一轮对话生效。'
        : '已关闭 Auto-Swarm 自动模式 — 下一轮对话生效。',
    tabTree: '决策树',
    tabRouting: '分工矩阵',
    tabRoles: '8 个角色',
    tabBench: 'AA 实证',
    diffOnly: '仅看差异',
    treeHint: (p: string) =>
      `按 <strong>${p}</strong> 档实时映射全部 38 项上游 <code>v0.10.0</code> 场景 + <code>00</code> 监控（1:1 适用于 <code>/swarm</code> slug 与 <code>invoke_subagent</code> 显示名）；点击任意分支展开 AA 实证`,
    treeRootTitle: '01 收到任务 · 主代理先做范围判定',
    treeRootSub: '简单单步、一次查验即可收口？',
    treeDirectYes: '是 → 主对话直接完成',
    treeDirectMeta: (isQual: boolean) =>
      isQual
        ? 'Primary Neon/X · 不开多余子代理'
        : 'Primary Neon/H–X · 不开多余子代理',
    treeDelegateNo: (autoOn: boolean) =>
      autoOn
        ? '否 → 常规委派走精确 invoke_subagent；重型多路协作（≥3 并行流 / 大重构审计）由 Auto-Swarm 自动拉起 /swarm'
        : '否 → 按决定验收的核心因素精确委派（常规用 invoke_subagent，重型多路协作可手动 /swarm）',
    treeGateTitle: '收口门禁 · 主代理实证验收 + 独立只读盲审',
    treeGateSub:
      '核对真实文件版本与命令输出，拆分记录须声明覆盖范围并统一共享数字来源；并行编辑用 share/branch 隔离；常规池严格限于 v0.10.0 10 档（He/L·M·H·X · Hy/L·H · N/L·M·H·X）。',
    showingRouting: (p: string) =>
      `当前显示 <strong>${p}</strong> 档精确模型档位（1:1 适用于 <code>/swarm</code> slug 与 <code>invoke_subagent</code> 精确显示名）；点击行展开 AA 依据`,
    colTask: '任务与角色',
    colModel: '模型档位',
    readOnly: '只读',
    readWrite: '读写执行',
    rolesSummary: (ro: number, rw: number) =>
      `${ro} 个严格只读角色（无写/命令权限） · ${rw} 个读写执行角色`,
    handoffTitle: '同级返修',
    handoffBadge: 'invoke_subagent 单轮预授权 · /swarm 看板直连',
    handoffStep1Title: '1 · 主代理预先授权',
    handoffStep1Body: '预先明确原负责人、复核人、验收检查、允许改动范围与高成本检查。',
    handoffStep2Title: '2 · 直接返修',
    handoffStep2Body:
      '检查失败时，复核人通知主代理，并将版本与证据直接发给原负责人（<code>invoke_subagent</code> 用 <code>send_message</code>，<code>/swarm</code> 用看板 <code>@name</code>）；原负责人修正后交回复验。',
    handoffStep3Title: '3 · 复验与验收',
    handoffStep3Body:
      '复核人向主代理汇报最终结论。缺工具/权限、范围变化、投递不明或复验再败时，由主代理接手处理并做最终验收。',
    handoffNote: '盲审首轮脱离共享看板独立完成；匿名审查或盲审复验由主代理统一协调。',
    takeaways: [
      { title: 'v0.10.0 十档池', body: '解锁 He/L · Hy/L · N/L · N/X；全 15 档无偏评比，0 常规 Carbon' },
      { title: 'IIA + C/p 极小化遗憾', body: '20 采纳 / 8 有据偏离 / 48 继承；MLCR 新发 He/X 夺冠 35.6%' },
      { title: '38 场景全量拆分', body: '含 09p 专业判断 · 31h 闭卷 · 38/38e/38v 写作 · 57t · 64a · 71/73' },
    ],
    benchFooter: 'AA 2026-12-27 · 得分 / 单题费 / 均时',
    benchFormula: (b: string, q: string, mode?: string, bAlt?: string, qAlt?: string) => {
      const m = mode === 'pass' ? 'C/p' : 'single';
      const altParts: string[] = [];
      if (bAlt && bAlt !== b) altParts.push(`Bal±25%: ${esc(bAlt)}`);
      if (qAlt && qAlt !== q) altParts.push(`Qual±25%: ${esc(qAlt)}`);
      const altHtml = altParts.length ? `<span class="formula-chip">${altParts.join(' · ')}</span>` : '';
      return `<span class="formula-label">v0.10.0 IIA (${m}, k=0.05/0.025)</span><span class="formula-chip">Balance <code>${esc(b)}</code></span><span class="formula-chip">Quality <code>${esc(q)}</code></span>${altHtml}`;
    },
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
      'Primary stays <strong>Neon XHigh</strong>; v0.10.0 <strong>10-tier pool</strong> (He/L·M·H·X · Hy/L·H · N/L·M·H·X) selected via IIA + <code>C/p</code> minimax regret across 38 upstream cases + <code>00</code> monitor. Excludes Helium/Min, Hy-M·X &amp; routine Carbon.',
    balanceDesc:
      'Best quality-to-quota ratio: <strong>He/L·M·H·X</strong> handles monitor, checks, drafting, single-comp &amp; delivery; <strong>Hy/L·H</strong> owns style writing &amp; single-path trace; <strong>N/L·M·H·X</strong> owns GDP.pdf, solving, science, 3D &amp; Harvey.',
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
      'Auto-starts <code>/swarm</code> for heavy multi-stream collaboration (3+ parallel workstreams, 5+ batched targets, large cross-module refactors/audits, or <code>/goal</code> runs with early parallel verifiers &amp; peer handoffs); light/medium work (routine 3–5 file edits, 1–2 slices, or author + blind reviewer) uses zero-overhead exact <code>invoke_subagent</code>.',
    autoSwarmDescOff:
      'Automatic activation is off. Everyday delegation uses exact 10-tier <code>invoke_subagent</code>; type <code>/swarm</code> or <code>/goal /swarm</code> manually whenever you want shared-board multi-stream collaboration.',
    toastAutoSwarm: (on: boolean) =>
      on
        ? 'Auto-Swarm enabled — takes effect next turn.'
        : 'Auto-Swarm disabled — takes effect next turn.',
    tabTree: 'Decision Tree',
    tabRouting: 'Routing',
    tabRoles: '8 Roles',
    tabBench: 'AA Benchmarks',
    diffOnly: 'Diff only',
    treeHint: (p: string) =>
      `Live <strong>${p}</strong> mapping across all 38 upstream <code>v0.10.0</code> cases + <code>00</code> monitor (1:1 for <code>/swarm</code> slugs &amp; <code>invoke_subagent</code> display names); click any branch for AA evidence`,
    treeRootTitle: '01 Incoming Task · Scope Check in Primary',
    treeRootSub: 'Can a single direct step answer or verify it?',
    treeDirectYes: 'Yes → Handle Directly in Primary',
    treeDirectMeta: (isQual: boolean) =>
      isQual
        ? 'Primary Neon/X · skip subagent overhead'
        : 'Primary Neon/H–X · skip subagent overhead',
    treeDelegateNo: (autoOn: boolean) =>
      autoOn
        ? 'No → Use exact invoke_subagent for light/medium delegation; Auto-Swarm launches /swarm for heavy multi-stream work (3+ streams / large audits)'
        : 'No → Route by what governs acceptance (exact invoke_subagent by default; manual /swarm for heavy multi-stream work)',
    treeGateTitle: 'Acceptance Gate · Evidence Check + Independent Blind Review',
    treeGateSub:
      'Verify real file versions and command outputs, declare part coverage & reconcile shared figures; isolate parallel writes with share/branch; keep routine tiers inside v0.10.0 10-tier pool (He/L·M·H·X · Hy/L·H · N/L·M·H·X).',
    showingRouting: (p: string) =>
      `Showing <strong>${p}</strong> exact tiers — applies 1:1 to both <code>/swarm</code> (slug) and <code>invoke_subagent</code> (exact display name); click any row for AA rationale`,
    colTask: 'Task & Role',
    colModel: 'Model Tier',
    readOnly: 'Read-Only',
    readWrite: 'Read + Write',
    rolesSummary: (ro: number, rw: number) =>
      `${ro} strict read-only roles (no write/shell tools) · ${rw} execution roles`,
    handoffTitle: 'Peer revision',
    handoffBadge: '1 pre-authorized round (invoke_subagent) · /swarm board handoffs',
    handoffStep1Title: '1 · Authorize',
    handoffStep1Body:
      'Specify owner & checker, acceptance check, permitted edits, and costly checks upfront.',
    handoffStep2Title: '2 · Repair',
    handoffStep2Body:
      'On failure, checker alerts primary and sends version &amp; evidence to owner (<code>send_message</code> in <code>invoke_subagent</code>, or <code>@name</code> board post in <code>/swarm</code>); owner returns the revision for recheck.',
    handoffStep3Title: '3 · Verify',
    handoffStep3Body:
      'Checker reports final verdict to primary. Primary handles missing tools/permissions, scope changes, uncertain delivery, or failed rechecks and makes final acceptance.',
    handoffNote:
      'Blind reviewers stay isolated off shared boards through their first verdict; anonymous reviews and blind rechecks are coordinated by the primary.',
    takeaways: [
      { title: 'v0.10.0 10-tier pool', body: 'Unlocks He/L · Hy/L · N/L · N/X; 15 evaluated, 0 routine Carbon' },
      { title: 'IIA + C/p minimax', body: '20 adopt / 8 override / 48 retain; new MLCR He/X leads at 35.6%' },
      { title: '38-case split', body: '09p judgment · 31h closed-book · 38/38e/38v writing · 57t · 64a · 71/73' },
    ],
    benchFooter: 'AA 2026-12-27 · Score / Cost / Time',
    benchFormula: (b: string, q: string, mode?: string, bAlt?: string, qAlt?: string) => {
      const m = mode === 'pass' ? 'C/p' : 'single';
      const altParts: string[] = [];
      if (bAlt && bAlt !== b) altParts.push(`Bal±25%: ${esc(bAlt)}`);
      if (qAlt && qAlt !== q) altParts.push(`Qual±25%: ${esc(qAlt)}`);
      const altHtml = altParts.length ? `<span class="formula-chip">${altParts.join(' · ')}</span>` : '';
      return `<span class="formula-label">v0.10.0 IIA (${m}, k=0.05/0.025)</span><span class="formula-chip">Balance <code>${esc(b)}</code></span><span class="formula-chip">Quality <code>${esc(q)}</code></span>${altHtml}`;
    },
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

const app = new App({ name: 'Gemini 4 Presets', version: '0.11.0' }, {});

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
    if (/helium(?:\/l|[-_\s]\(?low)/.test(s)) return 'pill-helium-l';
    if (/neon(?:\/x|[-_\s]\(?xhigh)/.test(s)) return 'pill-neon-x';
    if (/neon(?:\/h|[-_\s]\(?high)/.test(s)) return 'pill-neon-h';
    if (/neon(?:\/m|[-_\s]\(?medium)/.test(s)) return 'pill-neon-m';
    if (/neon(?:\/l|[-_\s]\(?low)/.test(s)) return 'pill-neon-l';
    if (/hydrogen(?:\/h|[-_\s]\(?high)/.test(s)) return 'pill-hydro-h';
    if (/hydrogen(?:\/m|[-_\s]\(?medium)/.test(s)) return 'pill-hydro-m';
    if (/hydrogen(?:\/l|[-_\s]\(?low)/.test(s)) return 'pill-hydro-l';
    if (/carbon(?:\/|[-_\s])/.test(s)) return 'pill-carbon';
    return null;
  };
  const beforeParen = firstOpt.split('(')[0] || '';
  return match(beforeParen) || match(firstOpt) || match(val.trim().toLowerCase()) || 'pill-neutral';
}

function isEloUnit(unit: string): boolean {
  return unit === 'Elo' || unit === 'Elo rating';
}

function formatScore(val: number, unit: string): string {
  if (unit === 'fraction') return `${(val * 100).toFixed(1)}%`;
  if (isEloUnit(unit)) return `${val.toFixed(0)} Elo`;
  if (unit === 'signed_index') return val.toFixed(1);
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

function renderToolbar(s: PresetState, showDiffBtn: boolean, hintHtml: string): string {
  const t = COPY[lang];
  const diffCount = s.routing.filter((r) => r.balance !== r.quality).length;
  if (!showDiffBtn) {
    return `
      <div class="toolbar">
        <span class="muted-note">${hintHtml}</span>
      </div>`;
  }
  return `
    <div class="toolbar">
      <div class="toolbar-controls">
        <span class="muted-note">${hintHtml}</span>
        <button class="filter-pill ${diffOnly ? 'active' : ''}" id="btn-diff-only" aria-pressed="${diffOnly}">${esc(t.diffOnly)} (${diffCount})</button>
      </div>
    </div>`;
}

function renderTreeTab(s: PresetState): string {
  const t = COPY[lang];
  const isQuality = s.activeProfile !== 'balance';
  const profileLabel = isQuality ? t.qualityName : t.balanceName;
  const hint = t.treeHint(profileLabel);

  const groupsHtml = TREE_GROUPS.map((g) => {
    const items = TREE_BRANCHES.filter((b) => b.group === g.id);
    const leavesHtml = items
      .map((b) => {
        const qSwarm = lang === 'zh' ? b.qualitySwarmZh : b.qualitySwarmEn;
        const bSwarm = lang === 'zh' ? b.balanceSwarmZh : b.balanceSwarmEn;
        const activeModel = isQuality ? qSwarm : bSwarm;
        const altModel = isQuality ? bSwarm : qSwarm;
        const isDiff = altModel !== activeModel;
        const isSelected = selectedBranchId === b.id;
        const condition = lang === 'zh' ? b.conditionZh : b.conditionEn;
        const note = lang === 'zh' ? b.noteZh : b.noteEn;
        const evidence = lang === 'zh' ? b.evidenceZh : b.evidenceEn;

        return `
          <div class="tree-leaf-wrap ${isSelected ? 'leaf-selected' : ''}">
            <button class="tree-leaf ${isDiff ? 'leaf-diff' : ''}" data-branch-id="${esc(b.id)}" aria-expanded="${isSelected}">
              <div class="leaf-main">
                <div class="leaf-cond"><span class="case-id">${esc(b.caseLabel)}</span>${esc(condition)}</div>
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
      })
      .join('');

    return `
      <details class="tree-group" open>
        <summary class="tree-group-summary">
          <span>${esc(lang === 'zh' ? g.labelZh : g.labelEn)} <span class="tab-count">${items.length}</span></span>
        </summary>
        <div class="tree-leaves">${leavesHtml}</div>
      </details>`;
  }).join('');

  return `
    ${renderToolbar(s, false, hint)}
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
          <div class="tree-groups">${groupsHtml}</div>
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
  const visibleRows = diffOnly
    ? s.routing.filter((r) => r.balance !== r.quality)
    : s.routing;

  const rowsHtml = visibleRows.length
    ? visibleRows
        .map((r) => {
          const modelVal = isQuality ? r.quality : r.balance;
          const altVal = isQuality ? r.balance : r.quality;
          const isDiff = Boolean(altVal && altVal !== modelVal);
          const isExpanded = expandedRowId === r.id;
          const diffBadge = isDiff
            ? `<span class="diff-hint">${isQuality ? t.otherBal : t.otherQual}: ${esc(altVal)}</span>`
            : '';
          const detailRow =
            isExpanded && (r.qualification || r.benchmark || r.invoke_subagent)
              ? `<tr class="detail-row">
                   <td colspan="2">
                     <div class="detail-box">
                       <div class="detail-chips">
                         ${r.benchmark ? `<span class="detail-bench">${esc(r.benchmark)}</span>` : ''}
                         ${r.invoke_subagent ? `<span class="detail-subagent">invoke_subagent: ${esc(r.invoke_subagent)}</span>` : ''}
                       </div>
                       ${r.qualification ? `<p>${esc(r.qualification)}</p>` : ''}
                     </div>
                   </td>
                 </tr>`
              : '';
          return `
            <tr class="route-row ${isExpanded ? 'row-open' : ''}" data-row-id="${esc(r.id)}" tabindex="0">
              <td>
                <div class="scenario-text"><span class="case-id">${esc(r.id)}</span>${esc(r.scenario)}</div>
                <div class="role-sub">${esc(r.role)}${r.parent ? ` · ↳ ${esc(r.parent)}` : ''}</div>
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

  const hint = t.showingRouting(
    s.activeProfile === 'balance' ? t.balanceName : t.qualityName,
  );

  return `
    ${renderToolbar(s, true, hint)}
    <div class="table-wrap">
      <table class="route-table">
        <thead>
          <tr>
            <th>${esc(t.colTask)}</th>
            <th class="col-model">${esc(t.colModel)}</th>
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
    <section class="handoff-card" aria-labelledby="handoff-title">
      <div class="handoff-head">
        <h2 class="handoff-title" id="handoff-title">${esc(t.handoffTitle)}</h2>
        <span class="handoff-badge">${esc(t.handoffBadge)}</span>
      </div>
      <ol class="handoff-steps">
        <li>
          <span class="handoff-step-title">${esc(t.handoffStep1Title)}</span>
          ${esc(t.handoffStep1Body)}
        </li>
        <li>
          <span class="handoff-step-title">${esc(t.handoffStep2Title)}</span>
          ${t.handoffStep2Body}
        </li>
        <li>
          <span class="handoff-step-title">${esc(t.handoffStep3Title)}</span>
          ${esc(t.handoffStep3Body)}
        </li>
      </ol>
      <p class="handoff-note">${esc(t.handoffNote)}</p>
    </section>
    <div class="roles-grid">${cards}</div>`;
}

function renderBenchmarksTab(s: PresetState): string {
  const t = COPY[lang];
  const panel = s.benchmarks.find((b) => b.slug === selectedBench) || s.benchmarks[0];
  if (!panel) return `<p class="muted-note">No benchmark data loaded.</p>`;

  const vals = panel.points.map((p) => p.quality);
  const maxQ = Math.max(...vals, 0.0001);
  const minVal = Math.min(...vals);
  const minQ = isEloUnit(panel.unit) ? minVal * 0.85 : Math.min(0, minVal);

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
        pt.pair === 'Hydrogen/medium' ||
        pt.pair === 'Hydrogen/xhigh' ||
        pt.model === 'gemini-4-carbon' ||
        pt.model === 'gemini-4-argon';
      const hasCost = pt.usd_per_task !== null && !Number.isNaN(pt.usd_per_task);
      const modelBar =
        pt.model === 'gemini-helium'
          ? 'bar-helium'
          : pt.model === 'gemini-4-neon'
            ? 'bar-neon'
            : pt.model === 'gemini-4-hydrogen'
              ? 'bar-hydro'
              : 'bar-carbon';
      const barCls = !hasCost || pt.pareto ? modelBar : 'bar-dom';
      const timeStr = formatTime(pt.seconds);
      const statusDot = !hasCost
        ? ''
        : pt.pareto
          ? `<span class="pareto-dot">${esc(t.pareto)}</span>`
          : `<span class="dom-dot">${esc(t.dominated)}</span>`;
      return `
        <div class="bench-row ${isExcluded ? 'bench-excluded' : ''}">
          <div class="bench-label">
            <span class="pair-text">${esc(pt.pair)}</span>
            ${statusDot}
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

  const pickInfo = panel.v010 || panel.v080;
  const formulaBar =
    pickInfo?.balance && pickInfo?.quality
      ? `<div class="bench-formula">${t.benchFormula(
          pickInfo.balance,
          pickInfo.quality,
          panel.v010?.mode,
          panel.v010?.balanceAlternatives,
          panel.v010?.qualityAlternatives,
        )}</div>`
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
            <span>${esc(t.workerPool)}: He/L·M·H·X · Hy/L·H · N/L·M·H·X</span>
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
            <span>${esc(t.workerPool)}: He/L·M·H·X · Hy/L·H · N/L·M·H·X</span>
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
