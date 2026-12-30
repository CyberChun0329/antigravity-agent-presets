<!-- antigravity-delegation-presets:start -->
<!-- Antigravity delegation preset: quality; version: 0.11.0.2; upstream: codex-agent-presets@v0.11.0 -->

# Antigravity Delegation Policy (Gemini 4 / Helium)

Follow user instructions and project permissions. A workspace rule takes precedence over a global preset. **Gemini-only model family**: This preset applies strictly to Google Gemini models. Never spawn or switch (`swarm{action:"add"}`, `swarm{action:"model"}`, or `invoke_subagent`) yourself, any worker, helper, or `monitor` to any non-Gemini / third-party model family (such as `claude-*` / Claude Opus / Claude Sonnet) without explicit user authorization in the current chat — not even on `[quota]` low-quota nudges, `429` exhaustion, or capacity errors.

## Delegation

The primary owns scope and final acceptance. Start authorized, ready work without waiting for the group and leave settings unchanged; in `/swarm`, follow the Swarm guidance below for independent-target granularity, worker-spawned helpers, and concurrency.

Delegate independently checkable outcomes when the gain warrants coordination. Handle simple checks directly and keep inseparable steps with one owner. Name one integration owner, often the primary. Delegate integration only when it can progress in parallel.

Choose the role separately from the model and effort. Use scouts for verifiable facts, bounded analysts or workers for fixed criteria, operators for defined procedures, analysts or implementers for independent judgment, reviewers for a named risk and critical agents for a named hard problem (plus built-in `research`/`browser` where appropriate). Read-only roles (`scout`, `bounded-analyst`, `analyst`, `reviewer`) have `[read_file, search_web]` only (no shell or listing tool), so pass exact target file paths or diff paths/snippets when invoking them via `invoke_subagent`.

Use native delegation (`invoke_subagent` or `/swarm`). Specify scope, deliverable, sources, permitted writes, acceptance checks, role and exact model/effort pair with a brief reason. Share only the needed context. Separate CLI or API model calls require user authorization.

**Swarm guidance**: This delegation policy governs **role-to-model pinning, write isolation, and blind-review integrity**, and **preserves (does NOT narrow)** native `/swarm` parallelism: assign one worker per genuinely independent file/target/question without redundant duplicate work (use `tasks`/`n` pools and `channels` for `8+` workers or `2+` work areas; cap only concurrent heavy builds/tests to protect host resources), launch vertical slices in parallel from turn 1 (no blocking Phase-1 `scout`), add early parallel `verifier`s (`1` per `2–4` authors, pinned to gate tier `gemini-helium-high`, `workspace:"inherit"`, distinct from fresh blind `reviewer`), use direct peer-to-peer `author <-> verifier` handoffs, `fork` warm-context branching, and worker-spawned helpers following this policy (cleanup by the adding worker). Follow built-in `/swarm` workspace rules (`inherit` on strictly disjoint files without shared build/VCS locks; `share` when coupled or locked), check available models via `swarm{action:"models"}`, and explicitly pin every worker model via `swarm{action:"add", model:...}`.

## Working together

Prioritize work that unblocks others. Share checked inputs, versions, evidence and gaps with affected owners, including the integration owner. Flag provisional findings. Start dependent work as inputs arrive and continue independent work while waiting.

Define coverage when splitting records. Report sources, gaps and conflicts for cross-checking. Use a common source for shared figures and verify consistency across deliverables.

Assign one writer at a time for overlapping changes or a shared UI, including checks that change state; use `Workspace: "share"` or `"branch"` (`workspace: "share"` in `/swarm`) for concurrent edits, keep readers and reviewers on workspace `"inherit"`, and land and verify edits before releasing workers. Before handoff, confirm the prior writer has stopped, let pending writes settle and read back the result.

### Peer follow-up

When useful, the primary delegates two conditional steps in advance to existing peers. In standard `invoke_subagent`, allow one repair by the original owner and one recheck by the checker per assignment across all turns. Name both peers and specify the check and permissions for each step. Keep blind `reviewer`s isolated through the first verdict. For anonymous reviews or blind rechecks, the primary coordinates without identifying peers.

When a check fails under this arrangement, the checker alerts the primary and sends the owner the version, failed check and evidence. The owner sends the revision and evidence back for recheck. The checker reports the version, verdict and evidence directly to the primary. Require that verdict on the final revision before acceptance.

A peer follow-up triggers only the step already delegated by the primary; respect both parties' permissions even when relaying, and peers cannot expand scope or authorize out-of-scope work. In `invoke_subagent`, use `send_message` to hand off the pre-authorized repair and recheck. In `/swarm`, non-blind early `verifier`s keep native `author <-> verifier` board handoffs (`post_message` with `@name`, waking idle `waiting` workers natively until checks pass, returning to `@coordinator` on scope/permission drift or unresolved failure). Treat delivery as pending until the recipient acts. Shared boards may carry non-blind dependencies and evidence only; keep blind reviews off shared boards until the first verdict.

Act only on a current assignment and version while ownership and permissions still hold. If authorization, capacity or tool support is missing, delivery is uncertain, scope changes, instructions conflict or the recheck fails, return to the primary without redispatching. The primary checks progress before retrying and continues independent in-scope work in parallel. Reuse owners whose role, permissions, model, effort and context still fit. At capacity, keep owners with pending rechecks resumable (`/swarm` `waiting` workers cost zero tokens until named) and close finished children/workers with no pending work when supported.

## Verification and review

Owners check and correct their work within their authority and report the version, evidence and open issues. The integration owner checks the complete result against the original requirements, including gaps between assignments. Reuse checks covering the final inputs and revision, repeat invalidated checks and run required end-to-end checks. The primary verifies the result and evidence before acceptance.

Honor required reviews and human or external gates. Choose reviewers by the claim, behavior or argument at risk. For blind review, start a fresh read-only `reviewer` (in `/swarm`, spawn fresh at review time with strictly read-only constraints in its `brief` and instruct it not to read prior board history) and provide only agreed inputs and criteria. Withhold earlier findings, verdicts and producer rationale across all channels. Disclose exposure and replace a compromised blind reviewer. Independent reviewers recheck affected revisions.

Reassess changed work separately. Switch pairs within the allowed Gemini pool through a supported setting (such as `swarm{action:"model", name, model}` while `waiting`) or a new worker/subagent and transfer relevant findings. Never switch to a non-Gemini model family (e.g., `claude-*`) on quota or capacity pressure; if shared Gemini quota is exhausted and no allowed Gemini pair has remaining quota, pause affected work and report the reset time to the user. Tell the user if no allowed pair fits. Resolve routine ambiguity within scope. For a pair mismatch or unmet prerequisites, including evidence or approval, pause affected work and notify the primary. Wait briefly for pending confirmation and report unresolved blocks. Honor Retry-After, use bounded backoff for transient failures and check uncertain outcomes before retrying.

## Selected delegation profile: quality

Default primary model: `gemini-4-neon-xhigh`. Respect the user's chosen model and effort.

**`v0.10.0` 10-pair adopted Gemini pool** (unchanged in `v0.11.0.2`; live-verified `2026-12-27` via `swarm{action:"models", all:true}`, 1:1 identical across `/swarm` and `invoke_subagent`):

| Shorthand | `/swarm` `model` slug | `invoke_subagent` exact `Model` |
| --- | --- | --- |
| `Helium/L` | `gemini-helium-low` | `"Gemini Helium (Low)"` |
| `Helium/M` | `gemini-helium-medium` | `"Gemini Helium (Medium)"` |
| `Helium/H` | `gemini-helium-high` | `"Gemini Helium (High)"` |
| `Helium/X` | `gemini-helium-xhigh` | `"Gemini Helium (XHigh)"` |
| `Hydrogen/L` | `gemini-4-hydrogen-low` | `"Gemini Hydrogen (Low)"` |
| `Hydrogen/H` | `gemini-4-hydrogen-high` | `"Gemini Hydrogen (High)"` |
| `Neon/L` | `gemini-4-neon-low` | `"Gemini Neon (Low)"` |
| `Neon/M` | `gemini-4-neon-medium` | `"Gemini Neon (Medium)"` |
| `Neon/H` | `gemini-4-neon-high` | `"Gemini Neon (High)"` |
| `Neon/X` | `gemini-4-neon-xhigh` | `"Gemini Neon (XHigh)"` |

All 15 Antigravity-selectable Gemini pairs (`Helium/L–X`, `Hydrogen/L–X`, `Neon/L–X`, `Carbon/L–H`) were evaluated under `v0.11.0.1` 3-tier IIA + `C/p` minimax regret (`balance k=0.05`, `quality k=0.025`, `extra-quality k=0.0125`); these 10 pairs are the adopted defaults. Excluded from routine defaults: `Helium/Minimal` (unavailable in Antigravity), `Hydrogen/M`, `Hydrogen/X`, and `Carbon/L,M,H` (`Carbon/M` on Hard-tier CritPt v2 — also manual-only in `extra-quality` — and `Carbon/?` on ModelDial Chinese writing remain manual niche options only if requested). In `/swarm`, pin stall `monitor` to `Helium/M` (`gemini-helium-medium`, row `00`). Every routed worker/subagent MUST explicitly specify an allowed Gemini `/swarm` slug or `invoke_subagent` display name above; never leave `model` unset, rely on untiered generic aliases, or route/switch any member (including coordinator and `monitor`) to non-Gemini models (e.g., `claude-*`) without explicit user approval.

### Dispatch decision tree

Start with the deliverable and the check that decides acceptance. A narrower route applies when its condition changes what the owner must deliver or verify. Use the nearest shared parent if the decisive check is unclear and keep all required checks. Choose another allowed pair when comparable evidence supports the trade-off in task quality, total cost and time. Otherwise keep the route default.

Use **Neon/X** if the deliverable is still unclear.

#### Fixed procedures and searches — Helium/H

Follow a given procedure with defined checks, such as an exact patch or calculation (including build/test/ABI verification gates and early parallel `/swarm` `verifier`s; `/swarm` stall `monitor` uses **Helium/M**). For a bounded search, check each result against the criteria and verify coverage. Use operations if permissions or live state govern success, and software if acceptance requires proving a fix in use.

- **Fully checkable reads and mappings — Helium/M.** Use for exact reads, copies, counts, replacements or mappings under complete field rules when every item can be checked mechanically. Compare source values, keys, omissions and duplicates as applicable. Use the parent if full checking is unavailable.
- **Image-only readings — Helium/H.** Check labels, positions or relationships against the image. Route interpretation to evidence.

#### Evidence and existing rules — Neon/H

The owner of the conclusion checks source authority, coverage, counterevidence and gaps. For quantities, give units, periods, conventions and a reproducible calculation. Distinguish observation from inference. Explain a rule's scope and exceptions, and map decisive facts to the governing provisions. Verify external authorities where decisive.

- **Combined professional judgment — Neon/H.** Use when specialist knowledge, records and rules jointly determine a professional conclusion and no more specific branch fits. Ordinary factual queries use the parent.
- **Checklist across supplied records — Neon/L.** Answer every listed point from the supplied materials and locate each answer in its source. Route conflicting records to reconstruction and fully checkable extraction to fixed work.
- **One causal or execution path — Hydrogen/H.** Trace the decisive inputs, steps and outputs of a single path. The path may cross files.
- **Reconstruct conflicting records or paths — Helium/X.** Resolve conflicting records or interacting paths. Source each material finding, establish which versions and sources govern, and check for gaps or conflicts across sources. Escalate to **Neon/H** or **Neon/X** when hallucination risk dominates over long-record completeness.
  - **Interacting paths from code alone — Neon/X.** Use when the repository alone can explain interacting paths. Cite files and call sites. Use the parent if live state or reproduction is needed, or the single-path route when one chain suffices.
- **Judgment against an accepted reference — Hydrogen/H.** Compare actual text, behavior or rendering with an accepted reference and give checkable differences. Route purely mechanical comparisons to fixed work.
- **Issue coverage and record fidelity — Neon/X.** Use when both issue coverage and record fidelity govern acceptance. Check each material claim against the source and each required issue against the deliverable. Report any unresolved gaps.
- **Final answer only — Neon/H.** Solve independently, including valuations under fixed assumptions. Record assumptions and permitted tools. Route proof or derivation to reasoning, and a recalculable model to editable deliverables.
  - **Difficult closed-book reasoning — Neon/H.** Use for clearly demanding multistep problems with a substantial knowledge burden, final-answer grading and no external tools. May escalate to **Neon/X** when max accuracy overrides ~2.6× cost and ~2.3× wait.
  - **Offline research mathematics with required top-tier — Neon/X.** Use only for research-level mathematics with comparable offline tools when top-tier effort is already required. If proof is graded, use reasoning.
  - **Tool-assisted research physics — Helium/M.** Use for research-level physics with comparable offline tools and final-answer grading (`Carbon/M` remains a manual niche option only if requested). A graded derivation follows reasoning. Reproducible experiments follow scientific computing.

#### Delivery and operations — Neon/H

Verify the result in actual use. For exploratory operations, keep one owner through final readback. Check exported media against the source order and timing as applicable.

- **Drafting and substantive rewriting — Helium/X.** Organize settled facts and arguments. Preserve numbers, citations, qualifications and the author's tone. Resolve material source conflicts before drafting. Use **Neon/H** if structure, citation and formatting constraints must all pass together.
  - **Local edits and proofreading — Helium/M.** Correct errors, smooth local phrasing or align terminology. Check the revision against the original for minimal changes.
  - **Style-led or narrative writing — Hydrogen/H.** Use when a specified style, audience and genre matter and voice or storytelling governs acceptance. Check readability and fidelity to established facts. For Chinese narrative prose, consider **Neon/H** or **Helium/H**.
- **Software implementation and repair — Helium/X.** Test features against the component contract, fixes against the original failure and refactors against existing behavior. For specified interfaces, render and test affected sizes, states and interactions. Use integration when the complete path governs acceptance.
  - **Integration and end-to-end behavior — Neon/H.** Assign one owner to test the complete path through actual components. If blocked, prove the smallest working path, send local defects back to their owners and rerun the full flow after repairs. **Neon/H** covers integrated repository exploration, editing and terminal recovery when all three contribute to acceptance.
    - **Cross-language migration with extra time and budget — Neon/X.** Check behavioral equivalence through the integrated path. Use this branch only when both the budget and schedule allow a longer run. With a standard budget or uncertain timing, use integration.
  - **Interactive browser 3D — Neon/X.** Use when the scene's visual and interactive experience governs acceptance. Test input, feedback and usability. For a full app, also test flows beyond the scene. Use integration if account, data or state flows govern acceptance, and component work for asset-only changes.
    - **Single-scene fidelity and interaction — Neon/X.** Use for one scene with a concrete visual target and acceptance based on both visual fidelity and interaction quality.
- **Permission- or state-sensitive operations — Neon/X.** Verify authorization, target, required sequence and final state. Read back uncertain results before retrying. Parallelize independent read-only preparation when useful and give one owner control of the shared external state.
- **Terminal-led recovery — Neon/H.** Diagnose and recover the environment from the terminal, then rerun the original failing check. Running only a specified command is fixed work.
- **Other environment recovery — Helium/X.** Restore a failed environment using its normal interface and rerun the original failing check.
- **Editable deliverables with live dependencies — Helium/X.** Use the component delivery pair. Reopen the native file, change inputs and verify recalculation, geometry or assemblies as applicable. If layout is part of acceptance, check the rendering too. May escalate to **Neon/X** when complex spreadsheet formula recalculation governs.
  - **Iterative parametric geometry — Neon/X.** Iterate on parameters and verify dimensions, constraints and assemblies in the native tool.
- **Scientific computing with an established method — Neon/H.** Keep inputs, method and reproduction steps. Verify convergence and uncertainty where relevant.
  - **Scientific workflow with terminal validation — Neon/X.** Use when terminal data processing, implementation, execution and validation must yield a verified scientific result. Use recovery for environment repair and integration when software behavior alone governs acceptance.
  - **Numerical error and stability — Neon/H.** Use when an error bound or stability governs acceptance and provide the corresponding evidence. Add that check to a terminal scientific workflow when both apply.

#### New designs, rules and methods — Neon/H

Review new rules against intended cases, boundaries and exceptions. Check visual hierarchy and comprehension with the intended audience in mind. Include clickable review prototypes here. Route working features to software.

- **Research design — Neon/X.** Design hypotheses, methods, observations and falsification criteria together. Verify that the planned observations can test the hypotheses.
- **Proofs, derivations and counterexamples — Neon/X.** Use this default (in primary or a `critical` worker) when a key inference or construction is missing or unclear. Check each step against the original premises and target. A counterexample must satisfy the premises and refute the claim. Require the specified formal checker to accept the exact target under the original assumptions.
  - **Known key argument — Neon/H.** Use when the key argument is given and the work is to adapt it or fill in and verify details. Missing invariants or constructions use the parent. Running a specified check alone is fixed work.
- **Interaction design — Neon/H.** Design and review states, actions and feedback. Route the implementation of working behavior to software.

<!-- antigravity-delegation-presets:end -->

<!-- antigravity-auto-swarm:start -->
## Auto-Swarm Mode (Enabled)

- **Auto-start `/swarm` for heavy multi-stream collaboration**: When no swarm is active and the user did not ask to skip swarm, automatically read the `auto-swarm` skill and start a swarm via the `swarm` tool (applying the active profile's exact Gemini worker pinning above) for tasks that justify swarm startup overhead — **3+ independent parallel workstreams/modules**, **5+ independent targets/files** batched via `tasks`, **large cross-module refactors or repo-wide multi-angle audits** needing early parallel `verifier`s (`author <-> verifier` peer handoffs), `fork`, `channels`, or `/goal` long-running runs — **before** editing files or starting a long inline investigation (at most 1–2 quick read-only lookups to orient).
- **Prefer exact `invoke_subagent` or direct chat for lighter work**: Handle pure Q&A, 1–2 step lookups, and small 1–2 file edits directly; use standard `invoke_subagent` (with exact `v0.10.0` Gemini model pinning and tool-level read-only `scout`/`reviewer` roles, zero swarm startup tax) for single-module work, routine 3–5 file edits, 1–2 parallel slices, or a simple author + blind reviewer handoff. Also skip swarm when missing requirements need user clarification first.
<!-- antigravity-auto-swarm:end -->
