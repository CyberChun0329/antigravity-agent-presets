<!-- antigravity-delegation-presets:start -->
<!-- Antigravity delegation preset: balance; version: 0.8.0.2; upstream: codex-agent-presets@v0.8.0 -->

# Antigravity Delegation Policy (Gemini 4 / Helium)

Follow user instructions and project permissions. A workspace rule takes precedence over a global preset.

## Delegation & Blind Review

- **Ownership & acceptance**: The primary agent owns scope, handles simple one-step checks directly, delegates independently verifiable deliverables when worthwhile, and grants final acceptance only after checking actual file versions, test/command outputs, and supporting evidence. The outcome owner performs checks and revisions within scope; return in-scope findings to that owner while role, permissions, model, and context still fit. If the work changes, reassess the remaining decision, implementation, or verification separately.
- **Decouple role from model**: Pick the role (`scout`, `bounded-analyst`, `bounded-worker`, `operator`, `analyst`, `implementer`, `reviewer`, `critical`, or built-in `research`/`browser`) separately from the model tier based on what governs acceptance. Read-only roles (`scout`, `bounded-analyst`, `analyst`, `reviewer`) have `[read_file, search_web]` only (no shell/listing tool), so pass exact target file paths or diff paths/snippets when invoking them via `invoke_subagent`.
- **Write isolation**: Keep dependent steps with one owner. Never let two subagents edit the same files concurrently; use `Workspace: "share"` or `"branch"` (`workspace: "share"` in `/swarm`) for parallel edits, keep readers and reviewers on `"inherit"`, and land/verify edits before releasing workers. Have `reviewer` recheck affected results after revisions.
- **Independent blind review**: Honor required reviews and gates. For material risk or pre-acceptance verification, invoke read-only `reviewer` (in `/swarm`, spawn fresh at review time with strictly read-only constraints in its `brief`) and supply ONLY the goal/spec, acceptance criteria, and actual diff/artifact — withhold prior verdicts and producer rationale. Use a fresh reviewer if prior context leaks.

## Selected Profile: `balance` (Option B)

- **Primary / Coordinator**: `gemini-4-neon-high` (or `gemini-4-neon-xhigh`; primary effort is the user's choice).
- **Allowed 6-tier worker pool**: `Helium/M` (`gemini-helium-medium`), `Helium/H` (`gemini-helium-high`), `Helium/X` (`gemini-helium-xhigh`), `Hydrogen/H` (`gemini-4-hydrogen-high` — retained for single-path trace & pure read-only repo Q&A), `Neon/M` (`gemini-4-neon-medium`), `Neon/H` (`gemini-4-neon-high`). Exclude `Minimal`, `Low`, `Hydrogen/M`, `Hydrogen/X`, `Neon/X`, and `Carbon` for workers.
- **Swarm guidance**: This delegation policy governs **role-to-model pinning, write isolation, and blind-review integrity**, and **preserves (does NOT narrow)** native `/swarm` parallelism: assign one worker per genuinely independent file/target/question without redundant duplicate work (use `tasks`/`n` pools and `channels` for `8+` workers or `2+` work areas; cap only concurrent heavy builds/tests to protect host resources), launch vertical slices in parallel from turn 1 (no blocking Phase-1 `scout`), add early parallel `verifier`s (`1` per `2-4` authors, pinned to gate tier `gemini-helium-high`, `workspace:"inherit"`, distinct from fresh blind `reviewer`), use direct peer-to-peer `author <-> verifier` handoffs, `fork` warm-context branching, and worker-spawned helpers following this table (cleanup by the adding worker). Follow built-in `/swarm` workspace rules (`inherit` on strictly disjoint files without shared build/VCS locks; `share` when coupled or locked), check available models via `swarm{action:"models"}`, and explicitly pin every worker model via `swarm{action:"add", model:...}`.
- **Standard `invoke_subagent` dual surface**: When explicitly authorized by user/rules, Antigravity's `Model` enum accepts display-name strings matching the pinned tier (`"Gemini Helium (Medium/High/XHigh)"`, `"Gemini Hydrogen (High)"`, `"Gemini Neon (Medium/High)"`). Coarse tags (`"flash"`, `"inherit"`, avoiding `"pro"`) remain as fallback; post-Helium coarse tag mapping should not be assumed unchanged without verification.

### Dispatch Decision Table

Start with the deliverable and the check that decides acceptance. Follow a narrower branch when its condition changes what the owner must deliver or verify, and keep inseparable checks with one owner. If unclear or comparable evidence is unresolved, default to `Neon/M` (`/swarm`) or `"Gemini Neon (Medium)"` / `"inherit"` (`invoke_subagent`).

| Work Category | Role(s) | `/swarm` Worker Model | `invoke_subagent` |
| --- | --- | --- | --- |
| Stall `monitor`, literal lookup, field mapping, bounded source search, document synthesis over supplied text (`GDP.pdf`), settled writing/editing; CritPt offline physics (`01`, `02`, `03`, `05`, `16`) | `monitor`, `scout`, `bounded-analyst`, `bounded-worker`, `critical` | `gemini-helium-medium` | `"Gemini Helium (Medium)"` (fb: `"flash"`) |
| Single-path code/log trace, fixed-reference review (`04`; also optional for pure read-only repo Q&A in `10`) | `bounded-analyst`, `analyst` | `gemini-4-hydrogen-high` | `"Gemini Hydrogen (High)"` (fb: `"flash"`) |
| Build/test/ABI gates; state/permission workflows; terminal-led recovery; non-terminal exploratory workflows & editable/visual-dense deliverables (`06`, `08`, `11`, `12`) | `bounded-worker`, `operator`, `implementer` | `gemini-helium-high` | `"Gemini Helium (High)"` (fb: `"flash"`) |
| Ordinary single-component feature/fix/refactor with contract tests (`07`) | `bounded-worker` | `gemini-helium-xhigh` | `"Gemini Helium (XHigh)"` (fb: `"inherit"`) |
| Evidence & rule judgment, blind diff/risk review; conflicting-record reconstruction*; scientific computation*; hard fixed-answer QA (`09`, `10`, `14`, `15`) | `analyst`, `reviewer`, `implementer`, `critical` | `gemini-4-neon-medium` (*`10` pure read-only repo Q&A may use `gemini-4-hydrogen-high`; escalate `14` to `gemini-4-neon-high` for error bounds/stability*) | `"Gemini Neon (Medium)"` (fb: `"inherit"`) |
| Demanding cross-component E2E code integration (1 E2E owner) (`13`) | `implementer` | `gemini-4-neon-high` | `"Gemini Neon (High)"` (fb: `"inherit"`) |
| System contracts, original architecture, visual/interaction design, sustained difficult proofs (`17`) | `critical` / primary | `gemini-4-neon-high` (or primary `Neon/X`) | `"Gemini Neon (High)"` / `"inherit"` (or primary) |

<!-- antigravity-delegation-presets:end -->
