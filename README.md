# Antigravity Agent Presets (Gemini 4 / Helium)

**v0.11.0.2** *(upstream `v0.11.0`)* · [简体中文](README.zh-CN.md)

Native Antigravity plugin providing evidence-backed **Gemini 4 / Helium** (`Helium`, `Hydrogen`, `Neon`, `Carbon`) subagent and `/swarm` delegation presets across **3 profiles** (**Balance**, **Quality**, **Extra Quality**), synchronized with the **IIA + `C/p` minimax-regret** selection model, **38-case acceptance-first decision tree**, record-splitting and cross-deliverable consistency rules, pre-authorized peer repair/recheck handoffs, risk-based blind-review discipline, and eight-role architecture of [codex-agent-presets](https://github.com/CyberChun0329/codex-agent-presets) (`v0.11.0`, `0c196f6`).

See the [Gemini 4 / Helium benchmark evidence](EVIDENCE.md) and [offline AA benchmark suite](benchmarks/README.md) (`2026-12-27` snapshot across 16 Gemini variants, 15 selectable pairs evaluated across `114` case-preset combinations, `AutomationBench v1.5` 300 runs, live 6 AA Capability Indexes, refreshed 10-row `Antigravity CLI v2.1`, and 61 verified writing observations) behind every routing choice.

> [!IMPORTANT]
> **Auto-Swarm Mode is enabled by default (`skills/auto-swarm/SKILL.md` + `rules/AGENTS.md`).**
> With **Auto-Swarm ON**, the plugin uses a calibrated 3-tier ladder with exact **10-pair Gemini pinning** (`Helium/L·M·H·X`, `Hydrogen/L·H`, `Neon/L·M·H·X`, unchanged in `v0.11.0.2`): pure Q&A, 1–2 step lookups, and small 1–2 file edits stay **direct**; single-module work, routine 3–5 file edits, 1–2 parallel slices, or author + blind reviewer handoffs use exact **`invoke_subagent`** (zero swarm startup tax, tool-level read-only `scout`/`reviewer`); and heavy work (3+ parallel streams, 5+ batched targets, large cross-module refactors/audits, or `/goal` runs) automatically launches **`/swarm`**. You can also invoke `/swarm` or `/goal /swarm` explicitly, or toggle Auto-Swarm off anytime in the **Gemini 4 / Helium Presets** panel.

## Why Three Profiles & the 10-Pair Adopted Pool?

Under the **IIA + `C/p` minimax-regret** replay across all **15 Antigravity-selectable Gemini pairs** (excluding only unavailable `Helium/minimal`; no arbitrary `Low` or `Carbon` ban) and all **3 cost weights** (`k = 0.05 / 0.025 / 0.0125`), **10 pairs** earn default routes with **zero `Carbon` defaults**:

- **`Helium/X`** holds every niche where it genuinely beats `Neon/X` across all 3 tiers: `MLCR-AA` (`14`: `35.56%`, `$0.197/task`), `AA-Briefcase` editable deliverables (`52`: `#1` `1751.4 Elo`, lowest PersonalityBench `slop = 1437.8`, highest `naturalSounding = 998.2`), plus Balance `Industry` (`09p`), Balance/Quality `39`, Balance `44`/`48`, and Quality `38`/`56o`.
- **`Neon/L`** wins `GDP.pdf` checklist synthesis (`12`) across all 3 presets with the highest full-pass rate across all 15 Gemini variants (`43.6%`, `$0.175`, `51.8 s`).
- **`Hydrogen/L·H`** cover voice-led English script writing (`38v`: `ToneBench`, `Hydrogen/H` adopted outright & invariantly in Extra Quality), while **`Hydrogen/H`** stays retained on Balance/Quality single-path trace (`13`) and reference checks (`18`) for its low `8.7%` Omniscience hallucination.
- **`Neon/X`** serves as Quality & Extra Quality coordinator (`01`) and unleashes across **24 of 39 rows in Extra Quality** (`01`/`09`/`09p`/`14c`/`30`/`31`/`31h`/`33`/`37`/`44`/`44m`/`71`/`73`/`48`/`56`/`56o`/`55`/`57`/`57t`/`58`/`60`/`63`/`64`/`70`), winning `9/14` evaluated Extra Quality panels directly (including `#1` across all 6 Capability Indexes and `65.66%` native `CLI:TB`).
- **Excluded from routine defaults**: `Helium/Minimal` (unavailable in Antigravity), `Hydrogen/M`, `Hydrogen/X`, and `Carbon/L,M,H` (`Carbon/M` on Hard-tier CritPt v2 `82.3% / 69.0%` at `$2.33–$3.09` and `Carbon/?` on Chinese `ModelDial` `94.1` remain manual niche options only).

| Profile | Preference | Primary / Coordinator | Worker Center of Gravity |
| --- | --- | --- | --- |
| [Balance](profiles/balance.md) | Best quality-to-cost ratio (`k = 0.05`) | `gemini-4-neon-high` (or `xhigh`) | **`Helium/L·M·H·X`** + `Hydrogen/L·H` + `Neon/L·M·H` (`Neon/X` only on `30`/`33`/`44m`/`73`) |
| [Quality](profiles/quality.md) *(default)* | Higher reliability (`k = 0.025`) | `gemini-4-neon-xhigh` | **`Helium/M·H·X`** + `Hydrogen/H` + `Neon/L·H·X` (`Neon/X` on `14c`/`30`/`33`/`44m`/`48`/`55`/`57t`/`63`/`64`/`71`/`73`) |
| [Extra Quality](profiles/extra-quality.md) | Abundant quota / max quality (`k = 0.0125`) | `gemini-4-neon-xhigh` | **`Neon/X`** across 24/39 rows + `Neon/H` (`13`/`18`/`38`/`39`/`64a`) + `Helium/M·H·X` + `Hydrogen/H` + `Neon/L` |

## Exact Model Pinning Across `/swarm` and `invoke_subagent`

All **10 adopted `v0.10.0` pairs** map **1:1 identically** across `/swarm` and `invoke_subagent` (live-verified `2026-12-27` via `swarm{action:"models", all:true}`):

| Tier | `/swarm` `model` slug | `invoke_subagent` exact `Model` display name |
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

- **`/swarm` mode**: Built-in `/swarm` leaves `model` unset (inheriting the coordinator). This plugin checks `swarm{action:"models"}` and pins every worker via `swarm{action:"add", model:"<slug>"}`, preserving full native shared-board parallelism (independent-target granularity without duplicate work, early parallel `verifier`s on `gemini-helium-high`, peer-to-peer handoffs, `fork`, worker-spawned helpers, `tasks`/`n` pools, and `channels`).
- **`invoke_subagent` mode**: Pin the exact display-name string above on the 8 least-privilege native subagents (`agents/*.md`, with tool-level read-only enforcement for `scout`, `bounded-analyst`, `analyst`, and `reviewer`). Never leave `Model` unset or rely on untiered generic aliases.
- **Gemini-only model family**: All presets apply strictly to Gemini models — never spawning or switching the coordinator, workers, helpers, or `monitor` to non-Gemini / third-party families (e.g., `claude-*`) without explicit user authorization, even on `[quota]` nudges or `429` exhaustion (pauses and reports the reset time instead).

## How agents work together

One owner checks the combined result. When splitting records, define the coverage of each part; agents report sources, gaps, and conflicts so the integration owner can check across parts. Use a common source for shared figures and verify consistency across deliverables.

Work starts as soon as its inputs are ready without waiting for the group. Only one writer controls overlapping changes, a shared UI, or checks that change state at a time (use `Workspace: "share"` / `"branch"` for concurrent edits, and confirm the prior writer has stopped, writes have settled, and the result is read back before handoff).

**One direct repair and recheck per assignment (`invoke_subagent`).** The primary can assign both conditional steps in advance to the original owner and checker, naming both peers and specifying the check, permitted edits, and costly tests. A peer can trigger only the step already assigned via `send_message`, without expanding scope:

1. If the check fails, the checker alerts the primary and sends the owner the version, failed check, and evidence.
2. The owner sends the revision and evidence back to the same checker while independent work continues.
3. The checker reports the version, verdict, and evidence to the primary, which verifies the complete deliverable and makes the final decision.

In **`/swarm`**, non-blind early `verifier`s keep native `author <-> verifier` board handoffs (`post_message` `@name`, waking idle `waiting` workers natively at zero idle token cost until checks pass, returning to `@coordinator` on scope/permission drift or unresolved failure). **Blind `reviewer`s** stay isolated off shared boards through their first verdict; the primary coordinates anonymous reviews and blind rechecks, and takes over if authorization, capacity, or tool support is missing, delivery is uncertain, scope changes, instructions conflict, or the recheck fails. See **8 Roles** in the control panel for the visual flow.

## Task Routing Summary (`00` Monitor + 38 Upstream Decision-Tree Cases)

Each tier applies 1:1 to both `/swarm` (slug) and `invoke_subagent` (exact display name). Full structured table: [benchmarks/routing-0.11.0.1.csv](benchmarks/routing-0.11.0.1.csv) (archives: [routing-0.10.0.csv](benchmarks/routing-0.10.0.csv), [routing-0.8.1.csv](benchmarks/routing-0.8.1.csv), [routing-0.8.0.1.csv](benchmarks/routing-0.8.0.1.csv), [routing-0.8.0.csv](benchmarks/routing-0.8.0.csv), [routing-0.7.3.csv](benchmarks/routing-0.7.3.csv)).

| ID | Task | Role(s) | Balance | Quality *(default)* | Extra Quality |
| --- | --- | --- | --- | --- | --- |
| `00` | Stall `monitor` watchdog (`/swarm` only) | `monitor` | `Helium/M` | `Helium/M` | `Helium/M` |
| `01` | Task selection (entry fallback / coordinator) | `primary` | `Neon/H` | `Neon/X` | `Neon/X` |
| `02` | Fixed procedures and searches | `scout`, `bounded-worker` | `Helium/M` | `Helium/H` | `Helium/H` |
| `03` | Fully checkable reads and mappings | `scout` | `Helium/L` | `Helium/M` | `Helium/M` |
| `05` | Image-only readings | `scout` | `Helium/H` | `Helium/H` | `Helium/H` |
| `09` | Evidence and existing rules | `analyst`, `reviewer` | `Neon/M` | `Neon/H` | `Neon/X` |
| `09p` | Combined professional judgment *(Bal→`Neon/H` if Legal/Eng non-hal governs)* | `analyst` | `Helium/X` | `Neon/H` | `Neon/X` |
| `12` | Checklist across supplied records (`gdp-pdf`) | `bounded-analyst` | `Neon/L` | `Neon/L` | `Neon/L` |
| `13` | One causal or execution path | `bounded-analyst` | `Hydrogen/H` | `Hydrogen/H` | `Neon/H` |
| `14` | Reconstruct conflicting records or paths (`mlcr-aa`) | `analyst` | `Helium/X` | `Helium/X` | `Helium/X` |
| `14c` | Interacting paths from code alone (`CLI:QA`) | `analyst` | `Neon/H` | `Neon/X` | `Neon/X` |
| `18` | Judgment against an accepted reference | `bounded-analyst`, `reviewer` | `Hydrogen/H` | `Hydrogen/H` | `Neon/H` |
| `30` | Issue coverage and record fidelity (`harvey-lab-aa`) | `critical` | `Neon/X` | `Neon/X` | `Neon/X` |
| `31` | Final answer only | `analyst` | `Neon/M` | `Neon/H` | `Neon/X` |
| `31h` | Difficult closed-book reasoning (`hle-diamond`) | `analyst`, `critical` | `Neon/M` | `Neon/H` | `Neon/X` |
| `33` | Offline research math with required top-tier | `critical` | `Neon/X` | `Neon/X` | `Neon/X` |
| `35` | Tool-assisted research physics (`critpt-v2`; `Carbon/M` manual niche) | `bounded-analyst` | `Helium/L` | `Helium/M` | `Helium/M` |
| `37` | Delivery and operations | `implementer` | `Helium/X` | `Neon/H` | `Neon/X` |
| `38` | Drafting and substantive rewriting *(Qual→`Neon/H` strict; Extra→`Helium/X` low-slop)* | `bounded-worker` | `Helium/M` | `Helium/X` | `Neon/H` |
| `38e` | Local edits and proofreading | `bounded-worker` | `Helium/M` | `Helium/M` | `Helium/H` |
| `38v` | Style-led or narrative writing (`ToneBench`) | `bounded-worker` | `Hydrogen/L` | `Hydrogen/H` | `Hydrogen/H` |
| `39` | Software implementation and repair | `bounded-worker` | `Helium/X` | `Helium/X` | `Neon/H` |
| `44` | Integration and end-to-end behavior (`CLI:FC`) | `implementer` | `Helium/X` | `Neon/H` | `Neon/X` |
| `44m` | Cross-language migration with extra time and budget | `critical` | `Neon/X` | `Neon/X` | `Neon/X` |
| `71` | Interactive browser 3D | `implementer` | `Neon/H` | `Neon/X` | `Neon/X` |
| `73` | Single-scene fidelity and interaction (`aa-3d`) | `critical` | `Neon/X` | `Neon/X` | `Neon/X` |
| `48` | Permission- or state-sensitive operations (`automationbench-aa`) | `operator` | `Helium/X` | `Neon/X` | `Neon/X` |
| `56` | Terminal-led recovery (`CLI:TB`) | `implementer` | `Helium/H` | `Neon/H` | `Neon/X` |
| `56o` | Other environment recovery | `operator`, `implementer` | `Helium/H` | `Helium/X` | `Neon/X` |
| `52` | Editable deliverables with live dependencies | `implementer` | `Helium/X` | `Helium/X` | `Helium/X` |
| `55` | Iterative parametric geometry | `implementer`, `critical` | `Neon/H` | `Neon/X` | `Neon/X` |
| `57` | Scientific computing with an established method | `implementer` | `Neon/M` | `Neon/H` | `Neon/X` |
| `57t` | Scientific workflow with terminal validation (`tb-science`) | `implementer`, `critical` | `Neon/H` | `Neon/X` | `Neon/X` |
| `58` | Numerical error and stability | `implementer`, `critical` | `Neon/H` | `Neon/H` | `Neon/X` |
| `60` | New designs, rules and methods | `critical` | `Neon/H` | `Neon/H` | `Neon/X` |
| `63` | Research design | `critical` | `Neon/H` | `Neon/X` | `Neon/X` |
| `64` | Proofs, derivations and counterexamples | `critical`, `primary` | `Neon/H` | `Neon/X` | `Neon/X` |
| `64a` | Known key argument | `analyst`, `critical` | `Neon/M` | `Neon/H` | `Neon/H` |
| `70` | Interaction design | `implementer`, `critical` | `Helium/X` | `Neon/H` | `Neon/X` |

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
- **One-click profile & Auto-Swarm toggles**: Switch live between **Balance**, **Quality** *(default)*, and **Extra Quality**, and toggle **Auto-Swarm Mode** *(enabled by default)* independently — atomically updates `rules/AGENTS.md` (with bundled [skills/auto-swarm/SKILL.md](skills/auto-swarm/SKILL.md)).
- **Interactive inspection & updates**: Bilingual (`EN / 中文`) UI featuring a live **38-case Decision Tree** (`+ 00` monitor) synchronized with 3-tier IIA + `C/p` picks, a `Diff only` routing matrix filter across all 3 presets with click-to-expand rationale, 8 least-privilege roles (with the **Peer revision** flow card), refreshed `2026-12-27` AA benchmark charts, one-click `rules/AGENTS.md` view, background **auto-check** + **Check Updates**, and safe one-click **Update Now** (including the Windows NTFS transactional in-place tarball updater from `v0.9.0.1`).

## Install as a Native Antigravity Plugin

This repository root **is** a valid Antigravity plugin (`plugin.json` + `mcp_config.json` + `skills/auto-swarm/SKILL.md` + `agents/*.md` + `rules/AGENTS.md`). Antigravity loads it automatically with no restart required (`customization://antigravity-agent-presets`).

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

To switch between `balance`, `quality` (default), and `extra-quality`, click a preset card in the **Gemini 4 / Helium Presets** panel (preserves Auto-Swarm automatically). Via CLI while keeping Auto-Swarm enabled (substitute `balance.md`, `quality.md`, or `extra-quality.md`):

```sh
{
  cat ~/.gemini/config/plugins/antigravity-agent-presets/profiles/extra-quality.md
  printf '\n'
  cat ~/.gemini/config/plugins/antigravity-agent-presets/profiles/auto-swarm.md
} > ~/.gemini/config/plugins/antigravity-agent-presets/rules/AGENTS.md
```

### Option 3: Prompt-Driven Install inside Antigravity

```text
Install Antigravity Agent Presets v0.11.0.2 from:
https://github.com/CyberChun0329/antigravity-agent-presets

Before writing, ask me which choices are missing:
1. Scope: global plugin (~/.gemini/config/plugins/antigravity-agent-presets) or current workspace (.agents/plugins/antigravity-agent-presets).
2. Profile: balance, quality (recommended), or extra-quality.

Check GetAllPlugins first for any existing plugin, skill (auto-swarm), or agent name collisions (scout, bounded-analyst, bounded-worker, operator, analyst, implementer, reviewer, critical); report collisions before writing.

After confirmation:
- Clone or install the plugin root (plugin.json, mcp_config.json, UPSTREAM.json, assets/logo.svg, bin/presets-mcp-server.py, ui/app.html, benchmarks/, profiles/, skills/auto-swarm/SKILL.md, all 8 agents/*.md), and compose rules/AGENTS.md from profiles/<chosen-profile>.md plus profiles/auto-swarm.md (unless I ask to disable Auto-Swarm).
- Validate plugin.json and mcp_config.json are valid JSON, skills/auto-swarm/SKILL.md has valid frontmatter (name: auto-swarm, disable-slash-command: true), all 8 agents/*.md have valid frontmatter (subagent: true, mainAgent: false, minimal tools, no model/color), and verify discovery via GetAllPlugins.
```

## Recommended Daily Usage

- **Default workflow (Auto-Swarm ON)**: Keep Orchestrate Mode **OFF** and select `Gemini 4 Neon (XHigh)` (or `Neon High`). Ask normally — Q&A, 1–2 step lookups, and 1–2 file edits stay direct; routine 3–5 file edits, 1–2 parallel slices, or author + blind reviewer handoffs route through exact `invoke_subagent`; and 3+ parallel streams, 5+ batched targets, large cross-module refactors/audits, or `/goal` runs automatically activate `/swarm` with exact `v0.10.0` 10-pair worker pinning.
- **Explicit overnight / long-horizon runs**: Use **`/goal /swarm <your objective>`**. To force a single chat on a specific prompt, add "no swarm" or toggle **Auto-Swarm** off in the **Gemini 4 / Helium Presets** panel.

## Upstream Sync & Versioning

This repository tracks [CyberChun0329/codex-agent-presets](https://github.com/CyberChun0329/codex-agent-presets) (`main`) as its upstream methodology, role-contract, and version baseline (recorded in [UPSTREAM.json](UPSTREAM.json): upstream `v0.11.0`, commit `0c196f6`, local Antigravity version **`v0.11.0.2`**).

- **Version rule**: Releases synchronized with upstream mirror upstream's `X.Y.Z` version; Antigravity-only revisions while upstream stays on `X.Y.Z` append a fourth segment (`X.Y.Z.1`, `X.Y.Z.2`, …). See [AGENTS.md](AGENTS.md) for maintainer guidelines.
