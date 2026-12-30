---
name: auto-swarm
description: >-
  Automatically initiate and coordinate an Antigravity swarm for heavy
  multi-stream collaboration (3+ parallel workstreams, 5+ batched targets,
  large cross-module refactors/audits, or /goal runs) ONLY when Auto-Swarm
  Mode is enabled in your active Delegation Policy rules (rules/AGENTS.md).
  Prefer exact invoke_subagent for lighter 1–2 slice work; do not load or
  invoke when Auto-Swarm is disabled or when the user asks not to use a swarm.
disable-slash-command: true
---

# Auto-Swarm Coordinator

This skill **explicitly instructs you to start and coordinate a swarm via the
`swarm` tool** when the active request qualifies below (satisfying the `swarm`
tool requirement that a skill you read explicitly instructs you to call it).

> **Antigravity-native invariant**: The native `/swarm` concurrency primitives
> below (independent-target granularity, early parallel `verifier`s, direct
> peer-to-peer handoffs, `fork`, worker-spawned helpers, `tasks`/`n` pools,
> `channels`, and short coordinator turns) are durable Antigravity-native
> invariants preserved across **all** future `codex-agent-presets` upstream
> syncs. Upstream syncs update only methodology, role contracts, write
> isolation, blind review, and the model-pinning pool/table — never narrow or
> overwrite these primitives.

## 1. Gate: Auto-Swarm vs. Exact `invoke_subagent` vs. Direct Chat

Choose the lightest execution surface that fits the task's parallelism and coordination needs:

- **Auto-start `/swarm`** (before editing files or running a long inline investigation) when no swarm is active, Auto-Swarm Mode is enabled, no upfront clarification is needed, the user did not ask to skip swarm, and the task justifies swarm startup overhead:
  - **3+ independent parallel workstreams/modules**.
  - **5+ independent targets/files** batched via `tasks`.
  - **Large cross-module refactors, repo-wide multi-angle audits, or `/goal` long-running runs** that benefit from early parallel `verifier`s (`author <-> verifier` peer handoffs), `fork` warm-context branching, worker-spawned helpers, `channels`, stall `monitor`, or mid-run within-Gemini model switching.
- **Use exact `invoke_subagent` instead of `/swarm`**: single-module features or fixes, routine **3–5 file** edits, **1–2 parallel slices**, or a simple **`author + independent blind reviewer`** handoff. Use the exact 10-pair `v0.10.0` Gemini `Model` display names from your active Delegation Policy rules (`rules/AGENTS.md`) — zero swarm startup tax, with tool-level hard read-only enforcement on `scout`, `bounded-analyst`, `analyst`, and `reviewer`.
- **Stay direct in primary chat**: pure Q&A, explanation, or brainstorming; 1–2 step read-only lookups; small, self-contained **1–2 file** edits; ambiguous requirements needing user clarification first; or when the user explicitly asks not to use swarm (e.g., "direct", "no swarm", "不用 swarm") or Auto-Swarm Mode is disabled (no `Auto-Swarm Mode (Enabled)` block in `rules/AGENTS.md`).

## 2. Launch Sequence (Turn 1)

1. Do at most 1–2 quick read-only lookups yourself to confirm file boundaries
   and build/test commands.
2. Load `swarm_pane` (if in `<skills>`) so the Swarm Overview UI works properly.
3. Name the swarm: `swarm{action:"title", title:"<concise 3-6 word goal>"}`.
4. Check available models via `swarm{action:"models"}` and **explicitly pin
   every worker's `model`** per the active `quality`, `balance`, or
   `extra-quality` Dispatch decision tree in your active Delegation Policy
   rules (`rules/AGENTS.md`):
   - Allowed worker pool (`v0.10.0`, 10 adopted Gemini pairs; unchanged in `v0.11.0.2`): `gemini-helium-low`,
     `gemini-helium-medium`, `gemini-helium-high`, `gemini-helium-xhigh`,
     `gemini-4-hydrogen-low`, `gemini-4-hydrogen-high`, `gemini-4-neon-low`,
     `gemini-4-neon-medium`, `gemini-4-neon-high`, `gemini-4-neon-xhigh`.
   - **Gemini-only family boundary**: Never assign or switch the coordinator,
     any worker, helper, or `monitor` to any non-Gemini / third-party model
     family (such as `claude-*`) unless the user explicitly authorizes it in
     the current chat. Also exclude `minimal`, `gemini-4-hydrogen-medium`,
     `gemini-4-hydrogen-xhigh`, and `carbon` from routine swarm workers
     (unless explicitly requested).
5. **Size to true independent granularity & launch Turn 1 in parallel** (no
   blocking Phase-1 `scout`):
   - **One worker per genuinely independent file, target, or question**: split
     `8` independent files into `8` workers and keep a single coupled function
     with `1` owner. Never lump unrelated files into 2–3 arbitrary buckets, and
     never spawn redundant workers doing the same job.
   - **Pools & channels**: Use `tasks:[...]` for genuinely independent
     multi-target batches (or `n` for homogeneous copies) to spawn
     `<name>-1`..`<name>-<k>` in one call. When `8+` workers or `2+` distinct
     work areas are active (and the `swarm` tool offers `channel`), create one
     channel per area (`#area`), subscribe area workers, keep `main` quiet for
     cross-area asks/decisions/final results, use `@#area` instead of `@all`,
     and archive finished channels.
   - **Briefs are public** on the shared board: put only scoped ownership,
     off-limits paths, verification commands, peer handoff targets, and
     completion format (`@<next-peer>` or `@coordinator [done] <summary>`).
     Never put private context or producer self-justification in briefs.
   - **Workspaces**: Use `workspace:"inherit"` on strictly disjoint files
     without shared build/VCS locks; use `workspace:"share"` whenever concurrent
     edits or locked builds/VCS could collide (instruct each `share` author to
     commit its changes in its workspace before reporting `[done]`). Keep
     readers, verifiers, and reviewers on `"inherit"`.
   - **Early parallel `verifier` (2+ authors)**: On multi-author changes, add
     **1 verifier per 2–4 authors early in Turn 1** — pinned to the active
     profile's gate tier (`gemini-helium-high`), `workspace:"inherit"`, never
     editing product files, and deleting any temporary check scripts when done.
     Have it prepare and run tests, cross-slice contract checks, and regression
     suites in parallel while authors work, batching defects with citations by
     `@name` to owning authors and re-running the **full** suite after each fix
     batch until clean. (This early verifier is distinct from the fresh blind
     `reviewer` in Section 3.)
   - **Stall monitor**: If `swarm_monitor` is in `<skills>` and the swarm has
     2+ parallel task workers, add `monitor` pinned to `gemini-helium-medium`
     with the exact brief: `"You are this swarm's stall monitor. Load the
     swarm_monitor skill and follow it. Post only to break a stall."` Omit
     `monitor` on a 1-author swarm. Do NOT load `swarm_monitor` yourself, and do
     not brief, reply to, or kill `monitor` unless the user asks.
6. Write the Swarm Overview `plan.json` per `swarm_pane` (if `swarm_pane` was
   loaded; also rewrite `plan.json` on Turn-2+ worker adds such as a blind
   `reviewer`), output the exact `open_board` line returned by the latest
   `swarm{action:"add"}` or `swarm{action:"status"}` on its own line (if empty,
   offer none; never invent a link), and end your turn.
   Remember: `post_message`, `read_board`, and `swarm_wait` arrive on the next
   turn after the first `swarm{action:"add"}`.

## 3. Blind Review Isolation

- Spawn a blind `reviewer` **fresh at review time** (so its board cursor starts
  past earlier producer chatter, and instruct it NOT to run
  `read_board{since:0}`) — or isolate it in a dedicated review channel (when
  the `swarm` tool offers channels).
- Declare strictly read-only constraints in its `brief` and pass ONLY the user
  goal/spec, acceptance criteria, and exact changed files/diff paths (withhold
  prior verdicts and producer rationale).

## 4. Coordination & Completion (Turn 2+)

- **Board loop**: Use `swarm_wait{since: <highest seq seen>}` (free while
  asleep; pass `mentions_only: false` when waiting between decisions,
  especially on 1-author swarms without `monitor`, so unaddressed worker posts
  cannot stall you) and `read_board{since: N}` to process updates; end your
  turn normally when replying to the user (no `swarm_wait` needed when
  answering the user).
- **Stalls & restarts**: When `monitor` posts `@coordinator [stall]`, read and
  act on the cited `#seq`s directly without replying to `monitor`. After a
  restart, post `@monitor resume` if the swarm resumes active work.
- **Direct peer-to-peer handoffs (`author <-> verifier`)**: Brief authors and
  verifiers to `@mention` only the next acting peer (`@verifier check #4`,
  `@parser fix #7`) until tests and contracts pass — `@name` is a wakeup
  doorbell, never a CC. Refer to earlier board posts by `#seq` instead of
  copy-pasting, and tag `@coordinator` only when the deliverable is ready,
  blocked, or needs a decision, keeping the coordinator out of the critical
  path.
- **`fork` warm-context branching & worker-spawned helpers**: Pass
  `fork:"<member>"` (or `"coordinator"`) to `swarm{action:"add"}` when an
  investigation or workstream branches mid-flight (or when replacing a killed
  worker whose history matters) so the new worker inherits warm context. Tell
  workers on heavy slices they may `swarm{action:"add"}` helpers for genuinely
  independent sub-tasks or parallel checks — pinning every helper's `model` per
  the active profile's `v0.10.0` Gemini pool table, having helpers report back to the adding
  worker (not `@coordinator`), and killing/cleaning up their own helpers when
  done while integrating results upward.
- **Stay Coordinator ("Do not be the bottleneck")**: Technical work (code,
  investigations, builds/tests, syncs, review fixes) goes to workers; keep
  coordinator turns short (split, brief, judge, integrate). If workers sit
  waiting while you divide work, add a worker to split and brief them.
- **Land before `kill`**: Merge/cherry-pick `share` commits into the working
  copy before calling `swarm{action:"kill"}` (killing deletes `share`
  workspaces permanently).
- **Quota recovery (Gemini-only)**: If a member hits quota or receives a
  `[quota]` low-quota nudge, only switch via `swarm{action:"model", name, model}`
  while `waiting` (keeping its conversation, never killing and re-adding) to
  another allowed **Gemini** tier if Gemini quota remains, and tell the user
  what switched and why. **Never** switch the coordinator, any worker, helper,
  or `monitor` to a non-Gemini model family (`claude-*`, etc.) without explicit
  user approval — Gemini tiers share one quota bucket, so if Gemini quota is
  exhausted, pause the swarm cleanly and report the reset time to the user.
- **Close cleanly**: Accept work only after checking real diffs and command
  outputs, then post one `[done] <summary>` line (with no `@mention`) on the
  board before your final user reply so `monitor` goes quiet.
