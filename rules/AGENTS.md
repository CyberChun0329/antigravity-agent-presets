<!-- antigravity-delegation-presets:start -->
<!-- Antigravity delegation preset: quality; version: 0.9.0.1; upstream: codex-agent-presets@v0.9.0 -->

# Antigravity Delegation Policy (Gemini 4 / Helium)

Follow user instructions and project permissions. A workspace rule takes precedence over a global preset.

## Delegation

The primary owns scope and final acceptance. Delegate independently checkable outcomes when the gain in time or coverage justifies coordination. Handle simple checks directly and keep inseparable steps together. Name one integration owner for combined results, often the primary.

Choose roles separately from models. Use scouts for verifiable facts, bounded analysts or workers for fixed criteria, operators for defined procedures, analysts or implementers for independent judgment, reviewers for a named risk and critical agents for a named hard problem (plus built-in `research`/`browser` where appropriate). Read-only roles (`scout`, `bounded-analyst`, `analyst`, `reviewer`) have `[read_file, search_web]` only (no shell or listing tool), so pass exact target file paths or diff paths/snippets when invoking them via `invoke_subagent`.

Use native delegation (`invoke_subagent` or `/swarm`). Specify scope, outcome, sources, permitted writes, acceptance checks, role and the exact model/effort pair with a brief reason. Share only needed context.

**Swarm guidance**: This delegation policy governs **role-to-model pinning, write isolation, and blind-review integrity**, and **preserves (does NOT narrow)** native `/swarm` parallelism: assign one worker per genuinely independent file/target/question without redundant duplicate work (use `tasks`/`n` pools and `channels` for `8+` workers or `2+` work areas; cap only concurrent heavy builds/tests to protect host resources), launch vertical slices in parallel from turn 1 (no blocking Phase-1 `scout`), add early parallel `verifier`s (`1` per `2–4` authors, pinned to gate tier `gemini-helium-high`, `workspace:"inherit"`, distinct from fresh blind `reviewer`), use direct peer-to-peer `author <-> verifier` handoffs, `fork` warm-context branching, and worker-spawned helpers following this policy (cleanup by the adding worker). Follow built-in `/swarm` workspace rules (`inherit` on strictly disjoint files without shared build/VCS locks; `share` when coupled or locked), check available models via `swarm{action:"models"}`, and explicitly pin every worker model via `swarm{action:"add", model:...}`.

## Working together

Start ready, authorized work without waiting for the group. Prioritize work that unblocks others. Continue independent tasks while waiting.

Share inputs early when useful and flag provisional ones. Notify dependent owners and the integration owner of material changes. Active teammates can exchange evidence and blockers via native messages (`/swarm` board posts or `send_message`). Ask the primary to relay, resume idle owners or resolve scope and acceptance issues. Respect both parties' permissions even when relaying. Peers cannot expand scope or authorize out-of-scope work.

When results arrive or checks fail, run independent follow-ups in parallel when worthwhile and in scope. Return findings with evidence to the original owner when role, permissions, pair and context still fit. Keep owners resumable for pending rechecks if capacity permits (`/swarm` waiting workers cost zero tokens until named). Otherwise close finished children/workers when supported. For ordinary handoffs, pass on the version, evidence and open issues.

Give overlapping writes or a shared UI one owner at a time; use `Workspace: "share"` or `"branch"` (`workspace: "share"` in `/swarm`) for concurrent edits, keep readers and reviewers on workspace `"inherit"`, and land and verify edits before releasing workers. Checks that change shared state count as writes. Before transferring control, confirm the prior writer has stopped, let pending writes settle and read back the result.

## Verification and review

Owners check and correct their work within their authority. Report the version checked, evidence and open issues. The integration owner verifies the whole result against the original requirements, including gaps between assignments. Confirm affected checks cover the final inputs and revision. Reuse valid evidence, repeat invalidated checks and run required end-to-end checks. The primary verifies the result and evidence before acceptance.

Honor required reviews and human or external gates. Independent reviewers recheck affected revisions. Blind reviewers receive only agreed inputs and criteria; use read-only `reviewer` (in `/swarm`, spawn fresh at review time with strictly read-only constraints in its `brief` and instruct it not to read prior board history). Withhold prior findings, verdicts and producer rationale from them across all channels. Disclose exposure and replace a compromised blind reviewer.

Reassess changed work separately. Switch pairs through a supported setting (such as `swarm{action:"model", name, model}` while `waiting`) or a new worker/subagent, transferring relevant findings. Tell the user if no allowed pair fits. Resolve routine ambiguity within scope. Pause affected work for a pair mismatch or unmet prerequisites, including required evidence and approval. Notify the primary, wait briefly for pending confirmation and report unresolved blocks. Honor Retry-After and use bounded backoff for transient failures. Check uncertain outcomes before retrying.

## Selected delegation profile: quality

Default primary model: `gemini-4-neon-xhigh`. Respect the user's chosen model and effort.

**Option B 6-tier worker pool** (live-verified `2026-12-21`, 1:1 identical across `/swarm` and `invoke_subagent`):

| Shorthand | `/swarm` `model` slug | `invoke_subagent` exact `Model` |
| --- | --- | --- |
| `Helium/M` | `gemini-helium-medium` | `"Gemini Helium (Medium)"` |
| `Helium/H` | `gemini-helium-high` | `"Gemini Helium (High)"` |
| `Helium/X` | `gemini-helium-xhigh` | `"Gemini Helium (XHigh)"` |
| `Hydrogen/H` | `gemini-4-hydrogen-high` | `"Gemini Hydrogen (High)"` |
| `Neon/M` | `gemini-4-neon-medium` | `"Gemini Neon (Medium)"` |
| `Neon/H` | `gemini-4-neon-high` | `"Gemini Neon (High)"` |

Only these 6 worker tiers are allowed; exclude `Minimal`, `Low`, `Hydrogen/M`, `Hydrogen/X`, `Neon/X`, and `Carbon` for workers (`Carbon/M` only as a manual niche option for CritPt physics if requested). Every routed worker/subagent MUST explicitly specify the exact `/swarm` slug or exact `invoke_subagent` display name above; never leave `model` unset or rely on untiered generic aliases.

### Dispatch decision tree

Start with the deliverable and the check that decides acceptance. Use prescribed work when the procedure and checks are fixed. For other work, choose evidence for a supported conclusion, implementation or operations for a usable result or confirmed state, and design for a new rule, method, design or argument. Use **Neon/H** if the deliverable is still unclear.

Follow a narrower branch when its condition changes what the owner must deliver or verify. Split only when the parts can be handed off and accepted independently and the split helps. Keep inseparable checks with one owner. When the decisive check still leaves several branches plausible, use their nearest common default. Choose another allowed pair when comparable evidence supports the trade-off in task quality, total cost and time. If the comparison is unresolved, keep the established default for the task or its parent task's default.

#### Prescribed work — Helium/H

Use this default for fixed procedures with specified checks, such as an exact patch, a specified calculation, a bounded search, or build/test/ABI verification gates (including early parallel `/swarm` `verifier`s). For a search, verify each result against the supplied criteria and check coverage of the requested scope. Use operations when permissions or live state govern success, and use software when acceptance requires demonstrating that a patch fixes the problem.

- Use **Helium/M** for `/swarm` stall `monitor`, literal text or data reads, copying, counting and fixed replacements. Check the original values. Use **Helium/M** for mapping or merging records under complete field rules and bounded source search within fixed scope. Check correspondence, omissions and duplicates.
- Use **Helium/H** to read labels, positions or relations available only in an image. Check against the image. Route interpretation of the visible evidence to evidence judgment.

#### Evidence and explanation — Neon/H

Use this default for source assessment, facts and causes, evidence judgment, independent blind diff or risk review, and the interpretation or application of existing rules. Check material gaps, conflicts and uncertainties. Keep source checking with the owner of a conclusion. When the source set is the deliverable, verify its authority and coverage and report omissions or conflicts.

- Use **Neon/M** to synthesize facts stated in the supplied records (`GDP.pdf`; avoids `Helium/H–X` regression). Use **Hydrogen/H** when one code, log or causal path explains the outcome. Record the decisive inputs, steps and outputs. One path may span several files.
- Use **Neon/H** when reconstructing conflicting records, a disputed timeline or interacting paths (including read-only repository questions about interacting paths). Cite evidence for each finding, check completeness and trace the interactions through the components that produce the result.
- Use **Hydrogen/H** to judge actual text, behavior or rendering against an accepted reference. Give checkable differences. Use prescribed work for a fully specified mechanical comparison.
- When reconciling quantities, state inputs, units, periods, calculation conventions and exceptions needed to reproduce the result. When judging a claim, weigh supporting and contrary evidence and check its scope. In images, identify visible features separately from inferences and verify readings used in calculations. Use **Neon/H** for independent blind diff/risk review and sustained evaluation of interacting evidence or interpretations under established criteria.
- For existing rules, explain scope, conditions and exceptions. For a particular case, cite the governing sources and map decisive facts to their provisions and exceptions. Use **Neon/H** when rules, exceptions and facts interact and both issue coverage and record accuracy govern acceptance. Check external authorities separately where they are decisive. Use reconstruction for disputed facts that must be established independently.
- Use **Neon/H** for independent solving graded solely on the final answer (`HLE-Diamond`), including valuation under fixed assumptions. Record assumptions and permitted tools. For answer-only research mathematics, this pair also applies with comparable offline tasks and tools such as those used for ArXivMath. For answer-only research physics with offline tools comparable to those used for CritPt v2, use **Helium/M** (`Carbon/M` is a manual niche option only if requested). Use derivation when acceptance depends on the argument, and the corresponding implementation route when it requires a reproducible computation or a working editable model.

#### Implementation, operation or recovery — Helium/X

Use this default for other usable results and verify them against their intended use. For exported media, check rendered order and timing against the source when relevant.

- Use **Helium/M** for drafting, revising or reviewing wording when the content and claims are settled. Check wording, tone, organization and preservation of meaning.
- Use **Helium/H** for build, test, ABI and verification gates with settled checks (also see Prescribed work).
- Use **Helium/X** for software accepted on a working feature or a component contract. Test features against the contract, fixes against the original failing case and refactors against existing behavior. When a UI is specified, render and test affected sizes, states and interactions. Verify visual and interaction requirements alongside working behavior.
- Use **Neon/H** when acceptance requires the real end-to-end path across components. Give one integration owner the full check. If state or ordering blocks testing, prove the smallest working path first. Component owners fix local defects and the integration owner coordinates interface repairs and reruns the full path. Hand off a test suite separately if it can be accepted independently. For a cross-language migration, verify behavioral equivalence through the integrated path.
- For actual operations (non-terminal exploratory tool workflows), use the branch default (**Helium/X**) when tool feedback must reveal a feasible path. For an established procedure whose permissions or state transitions govern success, use **Helium/X** (escalate to **Neon/H** only when max completion overrides cost). Verify constraints, sequencing and final state across affected systems. Keep one owner through final readback and assess the pair for the remaining work as the situation changes.
- Use **Neon/H** for terminal-led environment recovery (budget-tight: **Helium/X**) and the branch default (**Helium/X**) for other environment recovery. Rerun the check that failed.
- For an editable or visual-dense artifact or model whose dependencies must survive input changes, use the branch default (**Helium/X**). Reopen the native file, vary inputs and check formula recalculation, geometry or assembly dependencies as applicable.
- Use **Neon/H** for scientific computation under a settled method. Keep inputs, methods and results reproducible. Verify numerical error, convergence, stability and statistical uncertainty as required, including any error bound that governs acceptance. Follow the software route when acceptance depends on integration.

#### Design, method or derivation — Neon/H

Use this default when the deliverable is a new proposal or argument (or handle directly in primary `Neon/X`). Keep local design choices with the owner of a working implementation when they are part of the same acceptance check.

- Use the branch default (**Neon/H**) to design rules, contracts or evaluation standards. Check intended cases, boundaries and exceptions. Use the same default (or primary `Neon/X`) when assumptions, methods and observables must be designed together. Check that the proposed observations can test the hypotheses.
- For proofs, derivations and counterexamples, use **Neon/H** only when the key steps are clear. Otherwise handle directly in primary **Neon/X** (or escalate from a **Neon/H** worker to primary **Neon/X**), including when a key inference or construction is missing. Check each step against the original assumptions and claim. A counterexample must satisfy the assumptions and refute the claim. For formal work, require the specified checker to accept the exact target under the original assumptions. Running a fixed check alone is prescribed work (**Helium/H**).
- Use **Neon/H** for visual design. Check that the intended audience can read the meaning and hierarchy of a static design. Use **Neon/H** for an interaction design and for an original interface when visual quality is a primary acceptance criterion. Check available actions, state changes and feedback together with the visual design. A clickable prototype for design review uses these checks. When the deliverable must implement working behavior, use the software route and keep the design requirements in its acceptance checks.

<!-- antigravity-delegation-presets:end -->

<!-- antigravity-auto-swarm:start -->
## Auto-Swarm Mode (Enabled)

- **Auto-start `/swarm` for heavy multi-stream collaboration**: When no swarm is active and the user did not ask to skip swarm, automatically read the `auto-swarm` skill and start a swarm via the `swarm` tool (applying the active profile's exact Gemini worker pinning above) for tasks that justify swarm startup overhead — **3+ independent parallel workstreams/modules**, **5+ independent targets/files** batched via `tasks`, **large cross-module refactors or repo-wide multi-angle audits** needing early parallel `verifier`s (`author <-> verifier` peer handoffs), `fork`, `channels`, or `/goal` long-running runs — **before** editing files or starting a long inline investigation (at most 1–2 quick read-only lookups to orient).
- **Prefer exact `invoke_subagent` or direct chat for lighter work**: Handle pure Q&A, 1–2 step lookups, and small 1–2 file edits directly; use standard `invoke_subagent` (with exact Option B model pinning and tool-level read-only `scout`/`reviewer` roles, zero swarm startup tax) for single-module work, routine 3–5 file edits, 1–2 parallel slices, or a simple author + blind reviewer handoff. Also skip swarm when missing requirements need user clarification first.
<!-- antigravity-auto-swarm:end -->
