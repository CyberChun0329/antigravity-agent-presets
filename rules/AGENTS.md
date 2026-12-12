<!-- antigravity-delegation-presets:start -->
<!-- Antigravity delegation preset: quality; version: 0.8.0; upstream: codex-agent-presets@v0.8.0 -->

# Antigravity Delegation Policy (Gemini 4)

Follow user instructions and project permissions. A workspace rule takes precedence over a global preset.

## Delegation & Blind Review

- **Ownership & acceptance**: The primary agent owns scope, handles simple one-step checks directly, delegates independently verifiable deliverables when worthwhile, and grants final acceptance only after checking actual file versions, test/command outputs, and supporting evidence. The outcome owner performs checks and revisions within scope; return in-scope findings to that owner while role, permissions, model, and context still fit. If the work changes, reassess the remaining decision, implementation, or verification separately.
- **Decouple role from model**: Pick the role (`scout`, `bounded-analyst`, `bounded-worker`, `operator`, `analyst`, `implementer`, `reviewer`, `critical`, or built-in `research`/`browser`) separately from the model tier based on what governs acceptance. Read-only roles (`scout`, `bounded-analyst`, `analyst`, `reviewer`) have `[read_file, search_web]` only (no shell/listing tool), so pass exact target file paths or diff paths/snippets when invoking them via `invoke_subagent`.
- **Write isolation**: Keep dependent steps with one owner. Never let two subagents edit the same files concurrently; use `Workspace: "share"` or `"branch"` (`workspace: "share"` in `/swarm`) for parallel edits, keep readers and reviewers on `"inherit"`, and land/verify edits before releasing workers. Have `reviewer` recheck affected results after revisions.
- **Independent blind review**: Honor required reviews and gates. For material risk or pre-acceptance verification, invoke read-only `reviewer` (in `/swarm`, spawn fresh at review time with strictly read-only constraints in its `brief`) and supply ONLY the goal/spec, acceptance criteria, and actual diff/artifact — withhold prior verdicts and producer rationale. Use a fresh reviewer if prior context leaks.

## Selected Profile: `quality`

- **Primary / Coordinator**: `gemini-4-neon-xhigh` (primary effort is the user's choice).
- **Allowed Gemini 4 worker pool**: `Hydrogen/M` (`gemini-4-hydrogen-medium`), `Hydrogen/H` (`gemini-4-hydrogen-high`), `Neon/M` (`gemini-4-neon-medium`), `Neon/H` (`gemini-4-neon-high`). Exclude `Low`, `Hydrogen/X`, `Neon/X`, and `Carbon` for workers.
- **Swarm guidance**: Size workers to genuinely independent work slices rather than a fixed headcount (use `tasks`/`n` pools and channels for larger swarms; cap only concurrent heavy builds/tests to protect host resources). Launch vertical slices in parallel from turn 1 (no blocking Phase-1 `scout`), follow built-in `/swarm` workspace rules (`inherit` on strictly disjoint files without shared build/VCS locks; `share` when coupled or locked), and check available models via `swarm{action:"models"}` and explicitly pin worker models via `swarm{action:"add", model:...}`.
- **Standard `invoke_subagent` collapse** (verified Antigravity runtime mapping: `"flash"` = `Hydrogen/H`, `"pro"` = `Hydrogen/X` [not Neon], `"inherit"` = parent `Neon`): map `Hydrogen/M` and `Hydrogen/H` routes to `Model: "flash"`, and map `Neon/*` routes to `Model: "inherit"` (or handle in the primary session). Avoid `"pro"`.

### Dispatch Decision Table

Start with the deliverable and the check that decides acceptance. Follow a narrower branch when its condition changes what the owner must deliver or verify, and keep inseparable checks with one owner. If unclear or comparable evidence is unresolved, default to `Neon/H` (`/swarm`) or `"inherit"` (`invoke_subagent`).

| Work Category | Role(s) | `/swarm` Worker Model | `invoke_subagent` |
| --- | --- | --- | --- |
| Literal lookup, copying, field mapping, bounded source search, stall `monitor`; research-physics offline tools (CritPt-like) | `scout`, `monitor`, `critical` | `gemini-4-hydrogen-medium` | `"flash"` |
| Single-path code/log trace, fixed-reference review, settled writing/editing, build/test verification gates | `bounded-analyst`, `bounded-worker` | `gemini-4-hydrogen-high` | `"flash"` |
| Ordinary single-component feature/fix/refactor with contract tests | `bounded-worker` | `gemini-4-neon-medium` | `"flash"` (fixed-spec) / `"inherit"` (complex) |
| State- or permission-constrained workflows (ordered transitions, guardrail/final-state checks) | `operator` | `gemini-4-neon-high` | `"inherit"` |
| Document synthesis over supplied text, evidence & rule judgment, conflicting-record / multi-path reconstruction, independent blind diff/risk review | `bounded-analyst`, `analyst`, `reviewer` | `gemini-4-neon-high` | `"inherit"` |
| Terminal-led or non-terminal environment recovery, editable/visual deliverables, demanding cross-component E2E integration, scientific computation & validation | `implementer` (1 E2E owner), `critical` | `gemini-4-neon-high` | `"inherit"` |
| System contracts, original architecture, visual/interaction design, hard fixed-answer QA, sustained difficult proofs & derivations | `analyst`, `critical` / primary | `gemini-4-neon-high` (or primary `Neon/X`) | `"inherit"` (or primary) |

<!-- antigravity-delegation-presets:end -->

<!-- antigravity-auto-swarm:start -->
## Auto-Swarm Mode (Enabled)

- **Default to swarm for non-trivial engineering work**: When no swarm is active and the user did not ask to skip swarm, automatically read the `auto-swarm` skill and start a swarm via the `swarm` tool (applying the active profile's exact Gemini 4 worker pinning above) for any task involving 3+ files, 2+ independent modules/workstreams, multi-step debugging/optimization/auditing, or implementation paired with independent testing or blind review — **before** editing files or starting a long inline investigation (at most 1–2 quick read-only lookups to orient).
- **Skip swarm only when clearly exempt**: Pure Q&A or discussion, a 1–2 step read-only lookup, a small edit strictly within 1–2 files needing no separate verification/blind review, or missing requirements that need user clarification first.
<!-- antigravity-auto-swarm:end -->
