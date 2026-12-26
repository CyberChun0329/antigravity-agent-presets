# Antigravity Agent Presets (Gemini 4 / Helium)

**v0.9.0.1** *(upstream `v0.9.0`)* · [简体中文](README.zh-CN.md)

Native Antigravity plugin providing evidence-backed **Gemini 4 / Helium** (`Helium`, `Hydrogen`, `Neon`, `Carbon`) subagent and `/swarm` delegation presets, adapting the `v0.8.0` squared-loss selection methodology, acceptance-first routing tree, `v0.9.0` multi-round collaboration rules, and eight-role architecture of [codex-agent-presets](https://github.com/CyberChun0329/codex-agent-presets) (`v0.9.0`).

See the [Gemini 4 / Helium benchmark evidence](EVIDENCE.md) and [offline AA benchmark suite](benchmarks/README.md) (refreshed `2026-12-19` like-for-like snapshot across 16 Gemini variants, `AutomationBench v1.5` 300 tasks, `10`-row `Antigravity CLI v2.1`, and `v0.8.0.1` `dQ² + w × dC²` replay) behind every routing choice.

> [!IMPORTANT]
> **Auto-Swarm Mode is enabled by default (`skills/auto-swarm/SKILL.md` + `rules/AGENTS.md`).**
> With **Auto-Swarm ON**, the plugin uses a calibrated 3-tier ladder with exact **Option B** pinning (`Helium/M-H-X`, `Hydrogen/H`, `Neon/M-H`): pure Q&A, 1–2 step lookups, and small 1–2 file edits stay **direct**; single-module work, routine 3–5 file edits, 1–2 parallel slices, or author + blind reviewer handoffs use exact **`invoke_subagent`** (zero swarm startup tax, tool-level read-only `scout`/`reviewer`); and heavy work (3+ parallel streams, 5+ batched targets, large cross-module refactors/audits, or `/goal` runs) automatically launches **`/swarm`**. You can also invoke `/swarm` or `/goal /swarm` explicitly, or toggle Auto-Swarm off anytime in the **Gemini 4 / Helium Presets** panel.

## Why Two Profiles & Option B (6-Tier Worker Pool)?

Gemini Helium (released `2026-12-18`, same `$1.50/$7.50/$0.075` per 1M API pricing as Hydrogen) beats Hydrogen across coding, terminal, automation, briefcase deliverables, and CritPt — **yet blind 1:1 replacement loses measurable quality** on read-only repo Q&A (`SWE-Atlas-QnA`: `Helium/H` `46.0%` vs `Hydrogen/H` `54.6%`), knowledge hallucination (`Omniscience`: `15.8–19.9%` vs `Hydrogen/H` `8.7%` and `Neon/H` `13.9%`), and `GDP.pdf` (`Helium/H-X` regress `-5.6pp / -4.6pp`). Option B therefore converges cleanly on a **6-tier worker pool**:

- **Active workers**: `Helium/M`, `Helium/H`, `Helium/X`, `Hydrogen/H` (single-path trace & Balance repo Q&A specialist), `Neon/M`, `Neon/H`.
- **Excluded for workers**: `Minimal`, `Low`, `Hydrogen/M`, `Hydrogen/X`, `Neon/X` (coordinator-only), and `Carbon` (manual CritPt niche only).

Two focused profiles cover the entire Pareto-efficient space without padding:

| Profile | Preference | Primary / Coordinator | Swarm Worker Center of Gravity |
| --- | --- | --- | --- |
| [Balance](profiles/balance.md) | Best quality-to-quota ratio (reference baseline) | `gemini-4-neon-high` (or `xhigh`) | **`Helium/M-H-X`** + `Hydrogen/H` trace/Q&A + `Neon/M` review/sci/HLE + `Neon/H` E2E & arch |
| [Quality](profiles/quality.md) *(default)* | Maximum task-relevant quality without `Neon/X` bloat | `gemini-4-neon-xhigh` | **`Helium/X`** coding/ops/artifacts + `Helium/H` gates + `Helium/M` lookup/writing + `Hydrogen/H` trace + `Neon/M` `GDP.pdf` + `Neon/H` review/recovery/E2E/sci/HLE |

## Exact Model Pinning Across `/swarm` and `invoke_subagent`

Both `/swarm` and `invoke_subagent` pin the exact 6 Option B model/effort tiers **1:1 identically** (live-verified `2026-12-21`):

| Tier | `/swarm` `model` slug | `invoke_subagent` exact `Model` display name |
| --- | --- | --- |
| `Helium/M` | `gemini-helium-medium` | `"Gemini Helium (Medium)"` |
| `Helium/H` | `gemini-helium-high` | `"Gemini Helium (High)"` |
| `Helium/X` | `gemini-helium-xhigh` | `"Gemini Helium (XHigh)"` |
| `Hydrogen/H` | `gemini-4-hydrogen-high` | `"Gemini Hydrogen (High)"` |
| `Neon/M` | `gemini-4-neon-medium` | `"Gemini Neon (Medium)"` |
| `Neon/H` | `gemini-4-neon-high` | `"Gemini Neon (High)"` |

- **`/swarm` mode**: Built-in `/swarm` leaves `model` unset (inheriting the coordinator). This plugin checks `swarm{action:"models"}` and pins every worker via `swarm{action:"add", model:"<slug>"}`, adding shared-board parallelism (independent-target granularity without duplicate work, early parallel `verifier`s, peer-to-peer handoffs, `fork`, worker-spawned helpers, `tasks`/`n` pools, and `channels`).
- **`invoke_subagent` mode**: Pin the exact display-name string above on the 8 least-privilege native subagents (`agents/*.md`, with tool-level read-only enforcement for `scout`, `bounded-analyst`, `analyst`, and `reviewer`). Never leave `Model` unset or rely on untiered generic aliases.

## How agents work together

Work can start as soon as its inputs are ready without waiting for the whole group. When results arrive or a check fails, independent follow-ups run in parallel and findings return to the original owner when role, permissions, pair, and context still fit (keeping `/swarm` owners resumable at zero idle token cost). For example, one agent can reproduce a bug on the failing revision while another prepares a fix in a separate `Workspace: "share"` / `"branch"` copy. Overlapping writes, a shared UI, and checks that change shared state have one owner at a time, and control transfers only after the prior writer stops, pending writes settle, and the result is read back.

Active teammates can exchange findings and blockers via `/swarm` board posts or `send_message` within their permissions (peers cannot expand scope or authorize out-of-scope work). When a source changes, affected work is checked again — for example, a revised dataset may change both a chart and the conclusion drawn from it. One integration owner checks the combined result against the original request, including gaps between assignments; the primary gives final approval. Blind reviewers stay isolated across all channels and receive only the agreed inputs and criteria.

## Task Routing Summary (17-Row Option B)

Each tier applies 1:1 to both `/swarm` (slug) and `invoke_subagent` (exact display name) from the mapping above.

| # | Task | Role(s) | Balance | Quality *(default)* |
| --- | --- | --- | --- | --- |
| `01` | Stall `monitor` watchdog (`/swarm` only) | `monitor` | `Helium/M` | `Helium/M` |
| `02` | Literal lookup, copying, field mapping, bounded search | `scout` | `Helium/M` | `Helium/M` |
| `03` | Document synthesis over supplied text (`GDP.pdf`) | `bounded-analyst` | `Helium/M` | `Neon/M` |
| `04` | Single-path code/log trace; fixed-reference review | `bounded-analyst` | `Hydrogen/H` | `Hydrogen/H` |
| `05` | Settled writing & editing (claims fixed) | `bounded-worker` | `Helium/M` | `Helium/M` |
| `06` | Build, test, ABI & verification gates | `bounded-worker` | `Helium/H` | `Helium/H` |
| `07` | Single-component feature/fix/refactor w/ contract tests | `bounded-worker` | `Helium/X` | `Helium/X` |
| `08` | State- or permission-constrained multi-step workflow *(Qual→`Neon/H` only when max completion overrides cost)* | `operator` | `Helium/H` | `Helium/X` |
| `09` | Evidence & rule judgment, reconciliation, independent blind diff/risk review | `analyst`, `reviewer` | `Neon/M` | `Neon/H` |
| `10` | Conflicting-record or multi-component reconstruction *(Bal pure read-only repo Q&A may use `Hydrogen/H`)* | `analyst` | `Neon/M` | `Neon/H` |
| `11` | Terminal-led environment recovery *(budget-tight Qual may use `Helium/X`)* | `implementer` | `Helium/H` | `Neon/H` |
| `12` | Non-terminal exploratory tool workflows; editable/visual-dense deliverables | `implementer` | `Helium/H` | `Helium/X` |
| `13` | Cross-component E2E code integration (1 E2E owner) | `implementer` | `Neon/H` | `Neon/H` |
| `14` | Scientific computation & numerical validation *(Bal→`Neon/H` for error bounds/stability)* | `implementer`, `critical` | `Neon/M` | `Neon/H` |
| `15` | Hard fixed-answer reasoning | `analyst`, `critical` | `Neon/M` | `Neon/H` |
| `16` | Research-level physics w/ CritPt-like offline tools | `critical` | `Helium/M` | `Helium/M` |
| `17` | System contracts, original architecture, visual/interaction design, proofs/derivations/counterexamples *(step down only when key steps are clear; fixed check alone → `06` `Helium/H`)* | `critical` / Primary | `Neon/H` *(clear steps: `Neon/M`)* | `Neon/H` *(missing step: Primary `Neon/X`)* |

Full structured table: [benchmarks/routing-0.8.1.csv](benchmarks/routing-0.8.1.csv) (archived: [routing-0.8.0.1.csv](benchmarks/routing-0.8.0.1.csv), [routing-0.8.0.csv](benchmarks/routing-0.8.0.csv), [routing-0.7.3.csv](benchmarks/routing-0.7.3.csv)).

## Eight Least-Privilege Subagent Roles (`agents/*.md`)

| Role | Access | Tools | Purpose |
| --- | --- | --- | --- |
| `scout` | Read-only | `[read_file, search_web]` | Bounded, checkable source search and verifiable fact extraction |
| `bounded-analyst` | Read-only | `[read_file, search_web]` | Fixed-criteria verification and single-path trace checks |
| `analyst` | Read-only | `[read_file, search_web]` | Independent analysis, competing constraints, multi-component reconstruction |
| `reviewer` | Read-only | `[read_file, search_web]` | Independent risk, diff, or pre-acceptance blind verification |
| `bounded-worker` | Read + Write | `[read_file, edit_file, write_file, run_command, manage_task, search_web]` | Fixed-target edits, build/test gates, unit tests |
| `operator` | Read + Write | `[read_file, edit_file, write_file, run_command, manage_task, search_web]` | Ordered state/permission procedures with objective final-state checks |
| `implementer` | Read + Write | `[read_file, edit_file, write_file, run_command, manage_task, search_web]` | Independent cross-module implementation, integration, proportionate validation |
| `critical` | Read + Write | `[read_file, edit_file, write_file, run_command, manage_task, search_web]` | Hard architectural, algorithmic, or proof problems (edits only if authorized) |

## Built-In Graphical Control Panel (MCP App UI)

This plugin ships an interactive **Gemini 4 / Helium Presets** UI powered by a zero-dependency Python 3 stdlib MCP server ([bin/presets-mcp-server.py](bin/presets-mcp-server.py)) and a pre-bundled single-file HTML view ([ui/app.html](ui/app.html)) — no `npm install` or `pip install` required.

- **Where to open**: Antigravity left sidebar (**Gemini 4 / Helium Presets**), the side pane **`+`** menu, or by asking in chat (`Open the Gemini 4 / Helium Presets control panel`).
- **One-click profile & Auto-Swarm toggles**: Switch live between **Quality** *(default)* and **Balance**, and toggle **Auto-Swarm Mode** *(enabled by default)* on or off independently — atomically updates `rules/AGENTS.md` (with bundled [skills/auto-swarm/SKILL.md](skills/auto-swarm/SKILL.md)) so heavy work (3+ parallel streams, 5+ batched targets, large cross-module refactors/audits, or `/goal` runs) automatically activates `/swarm`, routine 3–5 file edits / 1–2 slices / author + blind reviewer handoffs use exact `invoke_subagent`, and Q&A / 1–2 file edits stay direct.
- **Interactive inspection & updates**: Bilingual (`EN / 中文`, auto-detected from host locale) UI featuring a live **Decision Tree** that updates as you toggle profiles (showing unified Option B exact tiers for both `/swarm` and `invoke_subagent`), a `Diff only` 17-row routing matrix filter with click-to-expand AA rationale, 8 least-privilege roles, 11 verified AA Pareto charts showing score, cost, average time, `AutomationBench v1.5` violations, and `v0.8.0.1` squared-loss picks (including 10-row `Antigravity CLI v2.1`), one-click `rules/AGENTS.md` file view, background **auto-check** + **Check Updates** button, and safe one-click **Update Now** (preserving your active profile and Auto-Swarm state).

## Install as a Native Antigravity Plugin

This repository root **is** a valid Antigravity plugin (`plugin.json` + `mcp_config.json` + `skills/auto-swarm/SKILL.md` + `agents/*.md` + `rules/AGENTS.md`). Antigravity loads it automatically with no restart required and lets you toggle it on/off in Customizations (`customization://antigravity-agent-presets`).

### Option 1: Antigravity CLI One-Line Install (Fastest — ships with `quality` active)

```sh
agy plugin install https://github.com/CyberChun0329/antigravity-agent-presets
```

### Option 2: Direct Git Clone

**Global plugin (all workspaces):**

```sh
git clone https://github.com/CyberChun0329/antigravity-agent-presets.git \
  ~/.gemini/config/plugins/antigravity-agent-presets
```

**Single workspace only:**

```sh
git clone https://github.com/CyberChun0329/antigravity-agent-presets.git \
  .agents/plugins/antigravity-agent-presets
```

To switch between `quality` (default) and `balance`, click the toggle switch in the **Gemini 4 / Helium Presets** panel (recommended — preserves Auto-Swarm automatically). If switching via CLI while keeping Auto-Swarm enabled:

```sh
{
  cat ~/.gemini/config/plugins/antigravity-agent-presets/profiles/balance.md
  printf '\n'
  cat ~/.gemini/config/plugins/antigravity-agent-presets/profiles/auto-swarm.md
} > ~/.gemini/config/plugins/antigravity-agent-presets/rules/AGENTS.md
```

### Option 3: Prompt-Driven Install inside Antigravity

Paste this prompt into Antigravity:

```text
Install Antigravity Agent Presets v0.9.0.1 from:
https://github.com/CyberChun0329/antigravity-agent-presets

Before writing, ask me which choices are missing:
1. Scope: global plugin (~/.gemini/config/plugins/antigravity-agent-presets) or current workspace (.agents/plugins/antigravity-agent-presets).
2. Profile: balance or quality (recommended).

Check GetAllPlugins first for any existing plugin, skill (auto-swarm), or agent name collisions (scout, bounded-analyst, bounded-worker, operator, analyst, implementer, reviewer, critical); report collisions before writing.

After confirmation:
- Clone or install the plugin root (plugin.json, mcp_config.json, UPSTREAM.json, assets/logo.svg, bin/presets-mcp-server.py, ui/app.html, benchmarks/, profiles/, skills/auto-swarm/SKILL.md, all 8 agents/*.md), and compose rules/AGENTS.md from profiles/<chosen-profile>.md plus profiles/auto-swarm.md (unless I ask to disable Auto-Swarm).
- Validate plugin.json and mcp_config.json are valid JSON, skills/auto-swarm/SKILL.md has valid frontmatter (name: auto-swarm, disable-slash-command: true), all 8 agents/*.md have valid frontmatter (subagent: true, mainAgent: false, minimal tools, no model/color), and verify discovery via GetAllPlugins.
```

## Recommended Daily Usage

- **Default workflow (Auto-Swarm ON)**: Keep Orchestrate Mode **OFF** and select `Gemini 4 Neon (XHigh)` (or `Neon High`). Ask normally — Q&A, 1–2 step lookups, and small 1–2 file edits stay direct; routine 3–5 file edits, 1–2 parallel slices, or author + blind reviewer handoffs route through exact `invoke_subagent`; and 3+ parallel streams, 5+ batched targets, large cross-module refactors/audits, or `/goal` runs automatically activate `/swarm` with exact Option B worker pinning (`Helium/M-H-X` / `Hydrogen/H` / `Neon/M-H`).
- **Explicit overnight / long-horizon runs**: Use **`/goal /swarm <your objective>`** (or `/goal /swarm /<skill> <objective>`). To force a single chat on a specific prompt, simply add "no swarm" or toggle **Auto-Swarm** off in the **Gemini 4 / Helium Presets** panel.

## Upstream Sync & Versioning

This repository tracks [CyberChun0329/codex-agent-presets](https://github.com/CyberChun0329/codex-agent-presets) (`main`) as its upstream methodology, role-contract, and version baseline (recorded in [UPSTREAM.json](UPSTREAM.json): upstream `v0.9.0`, commit `203858d`, local Antigravity revision **`v0.9.0.1`**).

- **Version rule**: Releases synchronized with upstream mirror upstream's `X.Y.Z` version; Antigravity-only revisions while upstream stays on `X.Y.Z` append a fourth segment (`X.Y.Z.1`, `X.Y.Z.2`, …). See [AGENTS.md](AGENTS.md) for maintainer guidelines.
