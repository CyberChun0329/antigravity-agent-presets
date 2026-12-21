<!-- antigravity-delegation-presets:start -->
<!-- Antigravity delegation preset: quality; version: 0.8.0.3; upstream: codex-agent-presets@v0.8.0 -->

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
- **Exact model pinning (`/swarm` and `invoke_subagent`)**: Every routed worker/subagent MUST be explicitly pinned to its exact Option B model and effort tier on BOTH surfaces — `/swarm` via `swarm{action:"add", model:"<slug>"}` (after `swarm{action:"models"}`) and `invoke_subagent` via exact `Model` display-name strings (`"Gemini Helium (Medium)"`, `"Gemini Helium (High)"`, `"Gemini Helium (XHigh)"`, `"Gemini Hydrogen (High)"`, `"Gemini Neon (Medium)"`, `"Gemini Neon (High)"`). Live-verified `2026-12-21` to resolve 1:1 identically to `/swarm` slugs. Never leave `model` unset or rely on untiered generic aliases.

### Dispatch Decision Tree

Start with the deliverable and the check that decides acceptance. Follow a narrower branch when its condition changes what the owner must deliver or verify, and keep inseparable checks with one owner. If unclear or comparable evidence is unresolved, default to `gemini-4-neon-high` (`/swarm`) or `"Gemini Neon (High)"` (`invoke_subagent`).

#### Prescribed work

| # / Sub-branch | Task | Role(s) | `/swarm` Model | `invoke_subagent` |
| --- | --- | --- | --- | --- |
| `01` | Stall `monitor` watchdog (`/swarm` only) | `monitor` | `gemini-helium-medium` | `—` (`/swarm` only) |
| `02` | Literal lookup, copying, field mapping, bounded source search | `scout` | `gemini-helium-medium` | `"Gemini Helium (Medium)"` |
| `↳` | Image-only values *(visual labels, positions, or relations only; interpretation routes to Evidence & explanation)* | `bounded-analyst` | `gemini-helium-high` | `"Gemini Helium (High)"` |

#### Evidence & explanation

| # / Sub-branch | Task | Role(s) | `/swarm` Model | `invoke_subagent` |
| --- | --- | --- | --- | --- |
| `03` | Document synthesis over supplied text (`GDP.pdf`; avoids `Helium/H–X` regression) | `bounded-analyst` | `gemini-4-neon-medium` | `"Gemini Neon (Medium)"` |
| `04` | Single-path code/log trace; fixed-reference review | `bounded-analyst` | `gemini-4-hydrogen-high` | `"Gemini Hydrogen (High)"` |
| `09` | Evidence & rule judgment, reconciliation, independent blind diff/risk review | `analyst`, `reviewer` | `gemini-4-neon-high` | `"Gemini Neon (High)"` |
| `10` | Conflicting-record or multi-component reconstruction (incl. multi-path repo Q&A) | `analyst` | `gemini-4-neon-high` | `"Gemini Neon (High)"` |
| `15` | Hard fixed-answer reasoning (`HLE-Diamond`) | `analyst`, `critical` | `gemini-4-neon-high` | `"Gemini Neon (High)"` |
| `16` | Research-level physics w/ CritPt-like offline tools | `critical` | `gemini-helium-medium` | `"Gemini Helium (Medium)"` |

#### Implementation, operations & recovery

| # / Sub-branch | Task | Role(s) | `/swarm` Model | `invoke_subagent` |
| --- | --- | --- | --- | --- |
| `05` | Settled writing & editing (claims fixed; wording, structure, tone) | `bounded-worker` | `gemini-helium-medium` | `"Gemini Helium (Medium)"` |
| `06` | Build, test, ABI & verification gates (settled checks) | `bounded-worker` | `gemini-helium-high` | `"Gemini Helium (High)"` |
| `07` | Ordinary single-component feature/fix/refactor w/ contract tests | `bounded-worker` | `gemini-helium-xhigh` | `"Gemini Helium (XHigh)"` |
| `08` | State-/permission-constrained multi-step workflow *(escalate to `gemini-4-neon-high` / `"Gemini Neon (High)"` only when max completion overrides cost)* | `operator` | `gemini-helium-xhigh` | `"Gemini Helium (XHigh)"` |
| `11` | Terminal-led environment recovery *(budget-tight: `gemini-helium-xhigh` / `"Gemini Helium (XHigh)"`)* | `implementer` | `gemini-4-neon-high` | `"Gemini Neon (High)"` |
| `↳` | Non-terminal recovery (follows `08` ops tier) | `operator` | `gemini-helium-xhigh` | `"Gemini Helium (XHigh)"` |
| `12` | Non-terminal exploratory tool workflows; editable/visual-dense deliverables | `implementer` | `gemini-helium-xhigh` | `"Gemini Helium (XHigh)"` |
| `13` | Demanding cross-component E2E code integration (1 E2E owner) | `implementer` | `gemini-4-neon-high` | `"Gemini Neon (High)"` |
| `↳` | Equivalent code migration (under `13`) | `implementer` | `gemini-4-neon-high` | `"Gemini Neon (High)"` |
| `14` | Scientific computation & numerical validation | `implementer`, `critical` | `gemini-4-neon-high` | `"Gemini Neon (High)"` |

#### Design, contracts & derivation

| # / Sub-branch | Task | Role(s) | `/swarm` Model | `invoke_subagent` |
| --- | --- | --- | --- | --- |
| `17` | System contracts, original architecture, visual/interaction design, sustained difficult proofs | `critical` / primary | `gemini-4-neon-high` (or primary `Neon/X`) | `"Gemini Neon (High)"` (or primary) |

<!-- antigravity-delegation-presets:end -->

<!-- antigravity-auto-swarm:start -->
## Auto-Swarm Mode (Enabled)

- **Auto-start `/swarm` for heavy multi-stream collaboration**: When no swarm is active and the user did not ask to skip swarm, automatically read the `auto-swarm` skill and start a swarm via the `swarm` tool (applying the active profile's exact Gemini worker pinning above) for tasks that justify swarm startup overhead — **3+ independent parallel workstreams/modules**, **5+ independent targets/files** batched via `tasks`, **large cross-module refactors or repo-wide multi-angle audits** needing early parallel `verifier`s (`author <-> verifier` peer handoffs), `fork`, `channels`, or `/goal` long-running runs — **before** editing files or starting a long inline investigation (at most 1–2 quick read-only lookups to orient).
- **Prefer exact `invoke_subagent` or direct chat for lighter work**: Handle pure Q&A, 1–2 step lookups, and small 1–2 file edits directly; use standard `invoke_subagent` (with exact Option B model pinning and tool-level read-only `scout`/`reviewer` roles, zero swarm startup tax) for single-module work, routine 3–5 file edits, 1–2 parallel slices, or a simple author + blind reviewer handoff. Also skip swarm when missing requirements need user clarification first.
<!-- antigravity-auto-swarm:end -->
