<!-- antigravity-delegation-presets:start -->
<!-- Antigravity delegation preset: quality; version: 0.7.3; upstream: codex-agent-presets@v0.7.3 -->

# Antigravity Delegation Policy (Gemini 4)

Follow user instructions and project permissions. A workspace rule takes precedence over a global preset.

## Delegation & Blind Review

- **Ownership & acceptance**: The primary agent owns scope, handles simple one-step checks directly, delegates independently verifiable deliverables when worthwhile, and grants final acceptance only after checking actual file versions, test/command outputs, and supporting evidence.
- **Decouple role from model**: Pick the role (`scout`, `bounded-analyst`, `bounded-worker`, `operator`, `analyst`, `implementer`, `reviewer`, `critical`, or built-in `research`/`browser`) separately from the model tier based on what governs acceptance.
- **Write isolation**: Keep dependent steps with one owner. Never let two subagents edit the same files concurrently; use `Workspace: "share"` or `"branch"` for parallel edits (keep readers and reviewers on `"inherit"`), and land/verify edits before releasing workers. Return in-scope defects to the owner and have `reviewer` recheck affected results.
- **Independent blind review**: Honor required reviews and gates. For material risk or pre-acceptance verification, invoke read-only `reviewer` (in `/swarm`, declare strictly read-only in its `brief`) and supply ONLY the goal/spec, acceptance criteria, and actual diff/artifact — withhold prior verdicts and producer rationale. Use a fresh reviewer if prior context leaks.

## Selected Profile: `quality`

- **Primary / Coordinator**: `gemini-4-neon-xhigh` (primary effort is the user's choice).
- **Allowed Gemini 4 worker pool**: `Hydrogen/M` (`gemini-4-hydrogen-medium`), `Hydrogen/H` (`gemini-4-hydrogen-high`), `Neon/M` (`gemini-4-neon-medium`), `Neon/H` (`gemini-4-neon-high`). Exclude `Low`, `Hydrogen/X`, `Neon/X`, and `Carbon` for workers.
- **Swarm guidance**: Size workers to genuinely independent work slices rather than a fixed headcount (use `tasks`/`n` pools and channels for larger swarms; cap only concurrent heavy builds/tests to protect host resources). Launch vertical slices in parallel from turn 1 (no blocking Phase-1 `scout`), follow built-in `/swarm` workspace rules (`inherit` on strictly disjoint files without shared build/VCS locks; `share` when coupled or locked), and explicitly pin worker models via `swarm{action:"models"}`.
- **Standard `invoke_subagent` collapse** (verified Antigravity runtime mapping: `"flash"` = `Hydrogen/H`, `"pro"` = `Hydrogen/X` [not Neon], `"inherit"` = parent `Neon`): map `Hydrogen/M` and `Hydrogen/H` routes to `Model: "flash"`, and map `Neon/*` routes to `Model: "inherit"` (or handle in the primary session). Avoid `"pro"`.

### Dispatch Decision Table

Route by what determines acceptance. If unclear, default to `Neon/H` (`/swarm`) or `"inherit"` (`invoke_subagent`).

| Work Category | Role(s) | `/swarm` Worker Model | `invoke_subagent` |
| --- | --- | --- | --- |
| Literal lookup, bounded source search, stall `monitor` | `scout`, `monitor` | `gemini-4-hydrogen-medium` | `"flash"` |
| Single-path code/log trace, fixed-reference review, build/test verification gates | `bounded-analyst`, `bounded-worker` | `gemini-4-hydrogen-high` | `"flash"` |
| Ordinary single-component feature/fix/refactor with contract tests; research-physics offline tools (CritPt-like) | `bounded-worker` | `gemini-4-neon-medium` | `"flash"` (fixed-spec) / `"inherit"` (complex) |
| State- or permission-constrained workflows (ordered transitions, final-state checks) | `operator` | `gemini-4-neon-high` | `"inherit"` |
| Evidence & rule judgment, document Q&A over supplied text, conflicting-record reconstruction, independent blind diff/risk review | `analyst`, `reviewer` | `gemini-4-neon-high` | `"inherit"` |
| Exploratory tool workflows, unfamiliar environment recovery, demanding cross-component E2E integration, scientific computation & validation | `implementer` (1 E2E owner) | `gemini-4-neon-high` | `"inherit"` |
| System contracts, original architecture, hard fixed-answer QA, sustained difficult proofs & derivations | `critical` / primary | `gemini-4-neon-high` (or primary `Neon/X`) | `"inherit"` (or primary) |

<!-- antigravity-delegation-presets:end -->
