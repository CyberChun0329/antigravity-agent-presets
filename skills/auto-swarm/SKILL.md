---
name: auto-swarm
description: >-
  Automatically initiate and coordinate an Antigravity swarm for genuinely
  complex or multi-slice tasks ONLY when Auto-Swarm Mode is enabled in your
  active Delegation Policy rules (rules/AGENTS.md). Do not load or invoke when
  Auto-Swarm is disabled or when the user explicitly asks not to use a swarm.
disable-slash-command: true
---

# Auto-Swarm Coordinator

This skill **explicitly instructs you to start and coordinate a swarm via the
`swarm` tool** when the active request qualifies below (satisfying the `swarm`
tool requirement that a skill you read explicitly instructs you to call it).

## 1. Gate: Default to Swarm vs. Exemptions

**Auto-start a swarm by default** (before editing files or running a long inline
investigation) when no upfront clarification is needed and the task involves any
of:
- **3+ files** or **2+ independent modules/workstreams** (builds, refactors,
  audits, multi-angle debugging/research).
- **Implementation + verification/blind review**: even a coupled change that
  benefits from separating the author (`Helium/X`, `Neon/M`, or `Neon/H`) from
  single-path trace (`Hydrogen/H`), independent build/test gates (`Helium/H`),
  or a fresh read-only blind `reviewer` (`Neon/M` or `Neon/H` per active
  profile).
- **Multi-step optimization or codebase-wide cleanup** where exact Gemini 4 /
  Helium worker pinning outperforms single-chat `invoke_subagent`.

**Skip swarm (stay in normal chat) ONLY when clearly exempt**:
- Pure Q&A, explanation, or brainstorming.
- A 1–2 step read-only lookup.
- A small, self-contained edit strictly within 1–2 files needing no separate
  verification or blind review.
- Ambiguous requirements that need user clarification first.
- The user explicitly asked not to use swarm (e.g., "direct", "no swarm",
  "不用 swarm"), or Auto-Swarm Mode is disabled (no `Auto-Swarm Mode (Enabled)`
  block in your active Delegation Policy rules (`rules/AGENTS.md`)).

## 2. Launch Sequence (Turn 1)

1. Do at most 1–2 quick read-only lookups yourself to confirm file boundaries
   and build/test commands.
2. Load `swarm_pane` (if in `<skills>`) so the Swarm Overview UI works properly.
3. Name the swarm: `swarm{action:"title", title:"<concise 3-6 word goal>"}`.
4. Check available models via `swarm{action:"models"}` and **explicitly pin
   every worker's `model`** per the active `Quality` or `Balance` Dispatch
   Decision Table in your active Delegation Policy rules (`rules/AGENTS.md`):
   - Allowed worker pool (Option B, 6 tiers): `gemini-helium-medium`,
     `gemini-helium-high`, `gemini-helium-xhigh`, `gemini-4-hydrogen-high`,
     `gemini-4-neon-medium`, `gemini-4-neon-high`.
   - Never assign `minimal`, `low`, `gemini-4-hydrogen-medium`,
     `gemini-4-hydrogen-xhigh`, `gemini-4-neon-xhigh`, or `carbon` to swarm
     workers (unless the user explicitly requests otherwise).
5. Add vertical deliverable slices in parallel from turn 1 (no blocking Phase-1
   `scout`):
   - **Briefs are public** on the shared board: put only scoped ownership,
     off-limits paths, verification commands, and completion format
     (`@coordinator [done] <summary>`). Never put private context or producer
     self-justification in briefs.
   - Use `workspace:"inherit"` only on strictly disjoint files without shared
     build/VCS locks; use `workspace:"share"` whenever concurrent edits or
     builds could collide (instruct each `share` author to commit its changes
     in its workspace before reporting `[done]`). Keep readers/reviewers on
     `"inherit"`.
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
- **Addressing**: `@name` is a wakeup doorbell, not a CC — refer to earlier
  posts by `#seq` instead of copy-pasting, and have peers `@mention` only the
  next actor (`@coordinator` only when done, blocked, or needing a decision).
- **Stay Coordinator**: Delegate edits, heavy builds, and review fixes to
  workers rather than doing long implementation inline.
- **Land before `kill`**: Merge/cherry-pick `share` commits into the working
  copy before calling `swarm{action:"kill"}` (killing deletes `share`
  workspaces permanently).
- **Quota recovery**: If a worker fails on quota, switch it while `waiting`
  using `swarm{action:"model", name, model}` (keeping its conversation) rather
  than killing and re-adding it; tell the user what switched and why.
- **Close cleanly**: Accept work only after checking real diffs and command
  outputs, then post one `[done] <summary>` line (with no `@mention`) on the
  board before your final user reply so `monitor` goes quiet.
