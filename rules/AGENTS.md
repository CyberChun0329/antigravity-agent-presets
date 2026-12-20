<!-- antigravity-delegation-presets:start -->
<!-- Antigravity delegation preset: quality; version: 0.8.0.2; upstream: codex-agent-presets@v0.8.0 -->

# Antigravity Delegation Policy (Gemini 4 / Helium)

Follow user instructions and project permissions. A workspace rule takes precedence over a global preset.

## Delegation & Blind Review

- **Ownership & acceptance**: The primary agent owns scope, handles simple one-step checks directly, delegates independently verifiable deliverables when worthwhile, and grants final acceptance only after checking actual file versions, test/command outputs, and supporting evidence. The outcome owner performs checks and revisions within scope; return in-scope findings to that owner while role, permissions, model, and context still fit. If the work changes, reassess the remaining decision, implementation, or verification separately.
- **Decouple role from model**: Pick the role (`scout`, `bounded-analyst`, `bounded-worker`, `operator`, `analyst`, `implementer`, `reviewer`, `critical`, or built-in `research`/`browser`) separately from the model tier based on what governs acceptance. Read-only roles (`scout`, `bounded-analyst`, `analyst`, `reviewer`) have `[read_file, search_web]` only (no shell/listing tool), so pass exact target file paths or diff paths/snippets when invoking them via `invoke_subagent`.
- **Write isolation**: Keep dependent steps with one owner. Never let two subagents edit the same files concurrently; use `Workspace: "share"` or `"branch"` (`workspace: "share"` in `/swarm`) for parallel edits, keep readers and reviewers on `"inherit"`, and land/verify edits before releasing workers. Have `reviewer` recheck affected results after revisions.
- **Independent blind review**: Honor required reviews and gates. For material risk or pre-acceptance verification, invoke read-only `reviewer` (in `/swarm`, spawn fresh at review time with strictly read-only constraints in its `brief`) and supply ONLY the goal/spec, acceptance criteria, and actual diff/artifact — withhold prior verdicts and producer rationale. Use a fresh reviewer if prior context leaks.

## Selected Profile: `quality` (Option B)

- **Primary / Coordinator**: `gemini-4-neon-xhigh` (primary effort is the user's choice).
- **Allowed 6-tier worker pool**: `Helium/M` (`gemini-helium-medium`), `Helium/H` (`gemini-helium-high`), `Helium/X` (`gemini-helium-xhigh`), `Hydrogen/H` (`gemini-4-hydrogen-high` — retained for single-path trace & fixed-reference checks), `Neon/M` (`gemini-4-neon-medium`), `Neon/H` (`gemini-4-neon-high`). Exclude `Minimal`, `Low`, `Hydrogen/M`, `Hydrogen/X`, `Neon/X`, and `Carbon` for workers.
- **Swarm guidance**: This delegation policy governs **role-to-model pinning, write isolation, and blind-review integrity**, and **preserves (does NOT narrow)** native `/swarm` parallelism: assign one worker per genuinely independent file/target/question without redundant duplicate work (use `tasks`/`n` pools and `channels` for `8+` workers or `2+` work areas; cap only concurrent heavy builds/tests to protect host resources), launch vertical slices in parallel from turn 1 (no blocking Phase-1 `scout`), add early parallel `verifier`s (`1` per `2-4` authors, pinned to gate tier `gemini-helium-high`, `workspace:"inherit"`, distinct from fresh blind `reviewer`), use direct peer-to-peer `author <-> verifier` handoffs, `fork` warm-context branching, and worker-spawned helpers following this table (cleanup by the adding worker). Follow built-in `/swarm` workspace rules (`inherit` on strictly disjoint files without shared build/VCS locks; `share` when coupled or locked), check available models via `swarm{action:"models"}`, and explicitly pin every worker model via `swarm{action:"add", model:...}`.
- **Standard `invoke_subagent` dual surface**: When explicitly authorized by user/rules, Antigravity's `Model` enum accepts display-name strings matching the pinned tier (`"Gemini Helium (Medium/High/XHigh)"`, `"Gemini Hydrogen (High)"`, `"Gemini Neon (Medium/High)"`). Coarse tags (`"flash"`, `"inherit"`, avoiding `"pro"`) remain as fallback; post-Helium coarse tag mapping should not be assumed unchanged without verification.

### Dispatch Decision Table

Start with the deliverable and the check that decides acceptance. Follow a narrower branch when its condition changes what the owner must deliver or verify, and keep inseparable checks with one owner. If unclear or comparable evidence is unresolved, default to `Neon/H` (`/swarm`) or `"Gemini Neon (High)"` / `"inherit"` (`invoke_subagent`).

| Work Category | Role(s) | `/swarm` Worker Model | `invoke_subagent` |
| --- | --- | --- | --- |
| Stall `monitor`, literal lookup, field mapping, bounded source search, settled writing/editing; CritPt offline physics (`01`, `02`, `05`, `16`) | `monitor`, `scout`, `bounded-worker`, `critical` | `gemini-helium-medium` | `"Gemini Helium (Medium)"` (fb: `"flash"`) |
| Build, test, ABI, and verification gates with settled checks (`06`) | `bounded-worker` | `gemini-helium-high` | `"Gemini Helium (High)"` (fb: `"flash"`) |
| Single-path code/log trace, fixed-reference review (`04`) | `bounded-analyst` | `gemini-4-hydrogen-high` | `"Gemini Hydrogen (High)"` (fb: `"flash"`) |
| Ordinary single-component feature/fix/refactor; state/permission workflows*; non-terminal exploratory workflows & editable/visual-dense deliverables (`07`, `08`, `12`) | `bounded-worker`, `operator`, `implementer` | `gemini-helium-xhigh` (*escalate `08` to `gemini-4-neon-high` only when max completion overrides cost*) | `"Gemini Helium (XHigh)"` (fb: `"inherit"`) |
| Document synthesis over supplied text (`GDP.pdf`, `03` — avoid `Helium/H-X` regression) | `bounded-analyst` | `gemini-4-neon-medium` | `"Gemini Neon (Medium)"` (fb: `"inherit"`) |
| Evidence & rule judgment, reconciliation, blind diff/risk review; conflicting-record / multi-path reconstruction (`09`, `10`) | `analyst`, `reviewer` | `gemini-4-neon-high` | `"Gemini Neon (High)"` (fb: `"inherit"`) |
| Terminal-led environment recovery (`11`) | `implementer` | `gemini-4-neon-high` (budget-tight: `gemini-helium-xhigh`) | `"Gemini Neon (High)"` (fb: `"inherit"`) |
| Demanding cross-component E2E integration (1 E2E owner), scientific computation & validation, hard fixed-answer QA (`13`, `14`, `15`) | `implementer`, `analyst`, `critical` | `gemini-4-neon-high` | `"Gemini Neon (High)"` (fb: `"inherit"`) |
| System contracts, original architecture, visual/interaction design, sustained difficult proofs (`17`) | `critical` / primary | `gemini-4-neon-high` (or primary `Neon/X`) | `"Gemini Neon (High)"` / `"inherit"` (or primary) |

<!-- antigravity-delegation-presets:end -->

<!-- antigravity-auto-swarm:start -->
## Auto-Swarm Mode (Enabled)

- **Default to swarm for non-trivial engineering work**: When no swarm is active and the user did not ask to skip swarm, automatically read the `auto-swarm` skill and start a swarm via the `swarm` tool (applying the active profile's exact Gemini worker pinning above) for any task involving 3+ files, 2+ independent modules/workstreams, multi-step debugging/optimization/auditing, or implementation paired with independent testing or blind review — **before** editing files or starting a long inline investigation (at most 1–2 quick read-only lookups to orient).
- **Skip swarm only when clearly exempt**: Pure Q&A or discussion, a 1–2 step read-only lookup, a small edit strictly within 1–2 files needing no separate verification/blind review, or missing requirements that need user clarification first.
<!-- antigravity-auto-swarm:end -->
