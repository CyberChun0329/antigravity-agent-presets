# Antigravity Agent Presets (Gemini 4)

**v0.8.0** *(upstream `v0.8.0`)* · [简体中文](README.zh-CN.md)

Native Antigravity plugin providing evidence-backed **Gemini 4** (`Hydrogen`, `Neon`, `Carbon`) subagent and `/swarm` delegation presets, adapting the `v0.8.0` squared-loss selection methodology, acceptance-first routing tree, and eight-role architecture of [codex-agent-presets](https://github.com/CyberChun0329/codex-agent-presets) (`v0.8.0`).

See the [Gemini 4 benchmark evidence](EVIDENCE.md) and [offline AA benchmark suite](benchmarks/README.md) (`169/169` verified token-to-cost checks, `v0.8.0` `dQ² + w × dC²` replay & `skip_anchor` sensitivity audit, `2026-12-10` snapshot) behind every routing choice.

> [!IMPORTANT]
> **Auto-Swarm Mode is enabled by default (`skills/auto-swarm/SKILL.md` + `rules/AGENTS.md`).**
> In Antigravity, standard `invoke_subagent` only exposes coarse model tags (`flash` / `pro` / `inherit`) and cannot pin `Neon Medium` or `Neon High` under a `Neon XHigh` primary chat. With **Auto-Swarm ON**, non-trivial engineering tasks (3+ files, parallel modules, multi-step optimization/auditing, or implementation + independent testing/blind review) automatically launch `/swarm` with exact per-worker Gemini 4 pinning (`Hydrogen Medium/High`, `Neon Medium/High`), skipping only for pure Q&A, 1–2 step lookups, or small 1–2 file edits. You can also invoke `/swarm` or `/goal /swarm` explicitly, or toggle Auto-Swarm off anytime in the **Gemini 4 Presets** panel.

## Why Two Profiles Instead of Four?

Unlike OpenAI's 15-candidate GPT-6.x grid, Artificial Analysis data shows Gemini 4's useful subagent Pareto frontier collapses cleanly to **four worker tiers** (`Hydrogen/M`, `Hydrogen/H`, `Neon/M`, `Neon/H`), while `Hydrogen/X` and routine `Carbon` are Pareto-dominated across 8 of 10 core benchmarks and all 6 AA Capability Indexes, and `Neon/X` workers suffer steep cost premiums with regressions on document QA and guardrail violations.

Two focused profiles cover the entire Pareto-efficient space without padding:

| Profile | Preference | Primary / Coordinator | Swarm Worker Center of Gravity |
| --- | --- | --- | --- |
| [Balance](profiles/balance.md) | Best quality-to-quota ratio (reference baseline) | `gemini-4-neon-high` (or `xhigh`) | **`Neon/M`** + `Hydrogen/M-H`, `Neon/H` for E2E & architecture |
| [Quality](profiles/quality.md) *(default)* | Maximum task-relevant quality without worker XHigh bloat | `gemini-4-neon-xhigh` | **`Neon/H`** + `Neon/M` single-component + `Hydrogen/H` gates + `Hydrogen/M` lookup/monitor |

## Two Antigravity Control Surfaces (One Plugin)

1. **`/swarm` mode (full exact model & effort pinning)**
   - Built-in `/swarm` leaves `model` unset so every worker inherits the coordinator's model (forcing all workers onto `Neon XHigh` when your main chat is `Neon XHigh`).
   - This plugin checks available models via `swarm{action:"models"}` and explicitly pins workers via `swarm{action:"add", model:...}` across `gemini-4-hydrogen-medium`, `gemini-4-hydrogen-high`, `gemini-4-neon-medium`, and `gemini-4-neon-high`, while keeping `/swarm`'s turn-1 parallel vertical slicing and `inherit`/`share` workspace rules intact.
2. **Standard `invoke_subagent` mode (verified runtime collapse)**
   - Antigravity's `invoke_subagent` only accepts coarse tags (`inherit`, `flash_lite`, `flash`, `pro`). Empirical runtime inspection (`n = 213` local invocations) shows:
     - `"flash"` → `gemini-4-hydrogen-tiered-high` (**Hydrogen High**)
     - `"pro"` → `gemini-4-hydrogen-tiered-xhigh` (**Hydrogen XHigh**, *not* Neon — off the Pareto frontier on 8 of 10 core benchmarks)
     - `"inherit"` → exact parent model and effort (**Neon XHigh** or **Neon High**)
   - Both profiles avoid `"pro"`, routing Hydrogen work to `"flash"` and Neon work to `"inherit"`, backed by 8 least-privilege native subagents (`agents/*.md`) with tool-level read-only enforcement for `scout`, `bounded-analyst`, `analyst`, and `reviewer`.

## Task Routing Summary

| Task | Role(s) | Balance (`/swarm`) | Quality *(default, `/swarm`)* | `invoke_subagent` |
| --- | --- | --- | --- | --- |
| Stall `monitor`, literal lookup, field mapping, bounded search, CritPt offline physics | `monitor`, `scout`, `critical` | `Hydrogen/M` | `Hydrogen/M` | `"flash"` |
| Document synthesis combining stated facts in supplied text | `bounded-analyst` | `Hydrogen/M` | `Neon/H` | `"flash"` (balance) / `"inherit"` (quality) |
| Single-path trace, fixed-reference review, settled writing/editing, build/test gates | `bounded-analyst`, `bounded-worker` | `Hydrogen/H` | `Hydrogen/H` | `"flash"` |
| Terminal-led environment recovery (rerun failing check) | `implementer` | `Hydrogen/H` | `Neon/H` | `"flash"` (balance) / `"inherit"` (quality) |
| Ordinary single-component software feature/fix/refactor with contract tests | `bounded-worker` | `Neon/M` | `Neon/M` | `"flash"` (fixed) / `"inherit"` (complex) |
| State- or permission-constrained multi-step workflow | `operator` | `Neon/M` | `Neon/H` | `"inherit"` |
| Evidence & rule judgment, independent blind diff/risk review | `analyst`, `reviewer` | `Neon/M` | `Neon/H` | `"inherit"` |
| Conflicting-record or multi-component reconstruction | `analyst` | `Neon/M` | `Neon/H` | `"inherit"` |
| Non-terminal exploratory tool workflows; editable / visual-dense deliverables | `implementer` | `Neon/M` | `Neon/H` | `"inherit"` |
| Demanding cross-component E2E code integration (1 E2E owner) | `implementer` | `Neon/H` | `Neon/H` | `"inherit"` |
| Scientific computation & numerical validation *(escalate Balance to `Neon/H` for error bounds/stability)* | `implementer`, `critical` | `Neon/M` | `Neon/H` | `"inherit"` |
| Hard fixed-answer reasoning questions | `analyst`, `critical` | `Neon/M` | `Neon/H` | `"inherit"` |
| System contracts, original architecture, visual/interaction design, sustained proofs | `critical` / Primary | `Neon/H` | `Neon/H` (or Primary `Neon/X`) | `"inherit"` (or primary) |

Full structured table: [benchmarks/routing-0.8.0.csv](benchmarks/routing-0.8.0.csv) (historical: [routing-0.7.3.csv](benchmarks/routing-0.7.3.csv)).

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

This plugin ships an interactive **Gemini 4 Presets** UI powered by a zero-dependency Python 3 stdlib MCP server ([bin/presets-mcp-server.py](bin/presets-mcp-server.py)) and a pre-bundled single-file HTML view ([ui/app.html](ui/app.html)) — no `npm install` or `pip install` required.

- **Where to open**: Antigravity left sidebar (**Gemini 4 Presets**), the side pane **`+`** menu, or by asking in chat (`Open the Gemini 4 Presets control panel`).
- **One-click profile & Auto-Swarm toggles**: Switch live between **Quality** *(default)* and **Balance**, and toggle **Auto-Swarm Mode** *(enabled by default)* on or off independently — atomically updates `rules/AGENTS.md` (with bundled [skills/auto-swarm/SKILL.md](skills/auto-swarm/SKILL.md)) so multi-slice / complex tasks automatically activate `/swarm` while simple Q&A and single-file edits stay in normal chat.
- **Interactive inspection & updates**: Bilingual (`EN / 中文`, auto-detected from host locale) UI featuring a live **Decision Tree** that updates as you toggle profiles or control surfaces, a `Diff only` 17-row routing matrix filter with click-to-expand AA rationale, 8 least-privilege roles, 11 verified AA Pareto charts showing score, cost, average time, guardrail violations, and `v0.8.0` squared-loss picks (including `Antigravity CLI v2.1`), one-click `rules/AGENTS.md` file view, background **auto-check** + **Check Updates** button, and safe one-click **Update Now** (preserving your active profile and Auto-Swarm state).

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

To switch between `quality` (default) and `balance`, click the toggle switch in the **Gemini 4 Presets** panel (recommended — preserves Auto-Swarm automatically). If switching via CLI while keeping Auto-Swarm enabled:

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
Install Antigravity Agent Presets v0.8.0 from:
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

- **Default workflow (Auto-Swarm ON)**: Keep Orchestrate Mode **OFF** and select `Gemini 4 Neon (XHigh)` (or `Neon High`). Ask normally — pure Q&A and small 1–2 file edits stay in normal chat, while 3+ file changes, multi-module builds/audits, and tasks needing independent testing or blind review automatically activate `/swarm` with exact Gemini 4 worker pinning (`Neon High` / `Neon Medium` / `Hydrogen High` / `Hydrogen Medium`).
- **Explicit overnight / long-horizon runs**: Use **`/goal /swarm <your objective>`** (or `/goal /swarm /<skill> <objective>`). To force a single chat on a specific prompt, simply add "no swarm" or toggle **Auto-Swarm** off in the **Gemini 4 Presets** panel.

## Upstream Sync & Versioning

This repository tracks [CyberChun0329/codex-agent-presets](https://github.com/CyberChun0329/codex-agent-presets) (`main`) as its upstream methodology, role-contract, and version baseline (recorded in [UPSTREAM.json](UPSTREAM.json), currently aligned to `v0.8.0`).

- **Version rule**: Releases synchronized with upstream mirror upstream's `X.Y.Z` version; Antigravity-only revisions while upstream stays on `X.Y.Z` append a fourth segment (`X.Y.Z.1`, `X.Y.Z.2`, …). See [AGENTS.md](AGENTS.md) for maintainer guidelines.
