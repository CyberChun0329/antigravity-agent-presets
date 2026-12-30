# Changelog

## v0.11.0.2 — 2026-12-30

- **Enforced strict Gemini-only model-family boundary**: Updated `profiles/{balance,quality,extra-quality}.md`, `rules/AGENTS.md`, and [skills/auto-swarm/SKILL.md](skills/auto-swarm/SKILL.md) so the coordinator, workers, helpers, and `monitor` never spawn or switch (`swarm{action:"add"}`, `swarm{action:"model"}`, `invoke_subagent`) to non-Gemini / third-party model families (e.g., `claude-*`) without explicit user authorization — even on `[quota]` nudges or `429` exhaustion (pausing and reporting the reset time instead).
- **Synced metadata, UI & docs to `v0.11.0.2`**: Updated `plugin.json`, `UPSTREAM.json`, `AGENTS.md`, `bin/presets-mcp-server.py`, `ui/app.html`, and `README*.md` (upstream stays `codex-agent-presets@v0.11.0`; `benchmarks/` unchanged at `v0.11.0.1`).

## v0.11.0.1 — 2026-12-30

- **Added the Extra Quality preset** ([profiles/extra-quality.md](profiles/extra-quality.md), IIA `k = 0.0125`, upstream stays `codex-agent-presets@v0.11.0`) for abundant-quota workflows (`Neon/X` on 24/39 heavy evidence/coding/ops/science/design rows, `Helium/X` on MLCR-AA & Briefcase, `Neon/H` on drafting/single-path/reference/component coding/known-argument proofs, `Hydrogen/H` on ToneBench, `Neon/L` on GDP.pdf, and `Helium/M` on CritPt v2 — keeping `Carbon/M` as a manual Hard-tier escalation and zero `Carbon` defaults).
- **Updated benchmarks, MCP server, 3-card UI & docs to `v0.11.0.1`**: Extended [benchmarks/evaluate.py](benchmarks/evaluate.py) and added [benchmarks/routing-0.11.0.1.csv](benchmarks/routing-0.11.0.1.csv) (`114` case-preset rows, `246 match, 0 mismatch, 1 unknown`), updated `bin/presets-mcp-server.py`, rebuilt the 3-card `ui/app.html` control panel, and synced metadata and documentation.

## v0.11.0 — 2026-12-29

- **Synced with `codex-agent-presets@v0.11.0` (`0c196f6`)**: Added pre-authorized `### Peer follow-up` to `profiles/quality.md`, `profiles/balance.md`, and `rules/AGENTS.md` (one direct repair & recheck via `send_message` in `invoke_subagent`, preserving native `/swarm` `author <-> verifier` board handoffs and isolating blind reviews off shared boards).
- **Synced Roles UI, metadata & docs to `v0.11.0`**: Added the bilingual **Peer revision / 同级返修** 3-step flow card to the Roles tab and updated metadata/docs to `v0.11.0` (`benchmarks/` unchanged at `v0.10.0`).

## v0.10.0 — 2026-12-27

- **Synced with `codex-agent-presets@v0.10.0` (`4ffd8b2`)**: Expanded `profiles/quality.md`, `profiles/balance.md`, and `rules/AGENTS.md` to all **38 upstream decision-tree cases** (adding `09p`, `31h`, `38/38e/38v`, `57t`, `64/64a`, `71/73`, etc.), record-splitting coverage and cross-deliverable consistency in `## Working together`, and risk-based blind-review selection in `## Verification and review`, while preserving Antigravity-native `/swarm` primitives and the Windows `v0.9.0.1` transactional updater.
- **Refreshed 2026-12-27 benchmarks & IIA + `C/p` minimax-regret model**: Updated [benchmarks/evaluate.py](benchmarks/evaluate.py) to upstream's `v0.10.0` formula across all **15** selectable Gemini pairs (`246 match, 0 mismatch, 1 unknown`), added verified [benchmarks/writing-0.10.0.csv](benchmarks/writing-0.10.0.csv) and [benchmarks/routing-0.10.0.csv](benchmarks/routing-0.10.0.csv) (`00` monitor + 38 cases, `10` adopted pairs: `Helium/L·M·H·X`, `Hydrogen/L·H`, `Neon/L·M·H·X`, `0` Carbon defaults, `8` documented departures).
- **Synced metadata, UI & docs to `v0.10.0`**: Updated `plugin.json`, `UPSTREAM.json`, `skills/auto-swarm/SKILL.md`, `profiles/auto-swarm.md`, `bin/`, `ui/` (38-case decision tree + IIA picks + refreshed charts), `README*.md`, and `EVIDENCE*.md`.

## v0.9.0.1 — 2026-12-27

- **Fixed Windows one-click tarball updates** (`[WinError 5]` / `[WinError 32]` on watched/open directories) by replacing whole-directory `rename` swaps with transactional in-place file sync (byte-identical skip, Windows lock retries, read-only attribute handling, NTFS junction refusal, `msvcrt` cross-process locking, full rollback, and safe temp-dir cleanup).
- **Verified on native Windows NTFS + Python `3.15.2`** with live Antigravity watchers and synced plugin/UI version metadata to `v0.9.0.1` (upstream policy and [benchmarks/routing-0.8.1.csv](benchmarks/routing-0.8.1.csv) unchanged at `v0.9.0` / `v0.8.1`).

## v0.9.0 — 2026-12-26

- **Synced with `codex-agent-presets@v0.9.0` (`203858d`)**: Added the `## Working together` section and updated `## Delegation` and `## Verification and review` across `profiles/quality.md`, `profiles/balance.md`, and `rules/AGENTS.md` (ready-start work, early provisional input sharing, native peer messaging without scope expansion, parallel follow-ups and resumable owners, shared-state checks counting as writes with stop/settle/readback handoff, single integration-owner whole-result checks, and cross-channel blind-reviewer isolation), preserving the full `v0.8.1` Decision tree, exact Option B pinning, and native `/swarm` primitives.
- **Synced plugin metadata, UI, and docs to `v0.9.0`**: Updated `plugin.json`, `UPSTREAM.json`, `AGENTS.md`, `README.md`, `README.zh-CN.md` (adding `How agents work together` / `子代理如何协作`), and version defaults in `bin/` and `ui/` while keeping [benchmarks/routing-0.8.1.csv](benchmarks/routing-0.8.1.csv) unchanged.

## v0.8.1 — 2026-12-24

- **Synced with `codex-agent-presets@v0.8.1` (`8b529be`)**: Lower reasoning effort for proofs, derivations, and counterexamples only when the key steps are clear (`Neon/M` in Balance, `Neon/H` in Quality), keeping `Neon/H` (Balance) or primary `Neon/X` (Quality) when a key inference or construction is missing; running a fixed checker alone is prescribed work (`06`, `Helium/H`).
- **Synced plugin, routing table, UI, and docs to `v0.8.1`**: Added [benchmarks/routing-0.8.1.csv](benchmarks/routing-0.8.1.csv) (keeping `routing-0.8.0.1.csv` archived for the unchanged `2026-12-19` AA squared-loss replay) and updated profiles, `rules/AGENTS.md`, metadata, UI, and documentation while preserving exact Option B pinning and native `/swarm` primitives.

## v0.8.0.4 — 2026-12-22

- **Restored full upstream `v0.8.0` prose in `profiles/quality.md`, `profiles/balance.md`, and `rules/AGENTS.md`**: Replaced terse routing tables with upstream's complete acceptance-first Delegation, Verification and review, and 4-branch Dispatch decision tree prose (preserving component-owner local fixes, separate test suites, single E2E owner, multi-file single-path traces, and objective acceptance boundaries without subjective labels), while keeping exact 6-tier Option B pinning and Antigravity-native `/swarm` primitives.
- **Locked durable prose rule & synced `v0.8.0.4`**: Recorded faithful upstream prose inheritance in [AGENTS.md](AGENTS.md) and [UPSTREAM.json](UPSTREAM.json), aligned the `Dispatch decision tree` heading reference in [skills/auto-swarm/SKILL.md](skills/auto-swarm/SKILL.md), and bumped version strings across `plugin.json`, `README.md`, and `README.zh-CN.md`.

## v0.8.0.3 — 2026-12-21

- **Requires Antigravity App `v2.42.0+`** (verified with Gemini Helium and exact `invoke_subagent` model/effort selection).
- **Upstream-parity exact pinning everywhere**: Both `/swarm` and `invoke_subagent` now pin the exact same 6 Option B model/effort tiers; retired legacy `flash`/`pro`/`inherit` fallbacks & UI collapse mode, and aligned `profiles/*.md` to the upstream 4-branch dispatch tree.
- **Smarter Auto-Swarm threshold**: Auto-starts `/swarm` only for heavy multi-stream work (`3+` parallel streams, `5+` batched targets, large audits/refactors, or `/goal`); lighter work uses exact `invoke_subagent`.

## v0.8.0.2 — 2026-12-20

- Restored Antigravity-native `/swarm` concurrency primitives in [skills/auto-swarm/SKILL.md](skills/auto-swarm/SKILL.md) and `profiles/*.md` (one worker per independent target without duplicate work, early parallel `verifier`s on `gemini-helium-high` distinct from fresh blind `reviewer`, direct `author <-> verifier` handoffs, `fork`, worker helpers, `tasks`/`n` pools, `channels`, and short coordinator turns).
- Locked durable upstream-sync boundaries in [AGENTS.md](AGENTS.md) and [UPSTREAM.json](UPSTREAM.json) so future `codex-agent-presets` syncs preserve native `/swarm` parallelism while updating only methodology, role contracts, write isolation, blind review, and model pinning.
- Fixed patch-release benchmark fallback in [bin/presets-mcp-server.py](bin/presets-mcp-server.py) to select the highest versioned `routing-*.csv` / `sensitivity-v*.csv` (reusing `v0.8.0.1` Helium data) and bumped plugin/UI version to `0.8.0.2`.

## v0.8.0.1 — 2026-12-19

- Adopted **Gemini Helium** via **Option B (6-tier worker pool)** — `Helium/M,H,X`, `Hydrogen/H` (trace/repo Q&A specialist), and `Neon/M,H` — grounded in the refreshed 2026-12-19 AA snapshot (`AutomationBench v1.5` 300 tasks, refreshed `gdp-pdf`, 10-row `Antigravity CLI v2.1`); upstream methodology stays at `codex-agent-presets@v0.8.0` (`a48fc72`).
- Updated 17-row routing ([routing-0.8.0.1.csv](benchmarks/routing-0.8.0.1.csv)): `Helium/M` (monitor/lookup/settled writing/CritPt/Bal `GDP.pdf`), `Helium/H` (gates, Bal ops/terminal/artifacts), `Helium/X` (single-comp coding, Qual ops/artifacts), `Hydrogen/H` (single-path trace & Bal repo Q&A), `Neon/M` (Qual `GDP.pdf`, Bal review/reconstruction/science/HLE), and `Neon/H` (E2E, Qual review/recovery/science/HLE, architecture).
- Updated `skills/auto-swarm/SKILL.md` (`monitor` pinned to `gemini-helium-medium`), dual-surface `invoke_subagent` explicit model guidance, offline evaluator, and MCP App UI with Helium visual styling and `AutomationBench v1.5` panels.

## v0.8.0 — 2026-12-12

- Synced with `codex-agent-presets@v0.8.0` (`a48fc72`): added normalized squared-loss (`dQ² + w × dC²`) and `skip_anchor` sensitivity replay in [benchmarks/evaluate.py](benchmarks/evaluate.py).
- Refined Gemini 4 routing ([routing-0.8.0.csv](benchmarks/routing-0.8.0.csv)): split terminal-led recovery (`Balance` → `Hydrogen/H`, `Quality` keeps `Neon/H`), added settled writing/editing (`Hydrogen/H`) and Balance error-bound escalation, and tightened acceptance-first reassessment rules.
- Updated the MCP App UI to show per-task average time, `AutomationBench` violations, `v0.8.0` formula picks, and the refreshed decision tree and 17-row routing table.

## v0.7.3.1 — 2026-12-11

- Added default-ON **Auto-Swarm Mode** ([skills/auto-swarm/SKILL.md](skills/auto-swarm/SKILL.md), [profiles/auto-swarm.md](profiles/auto-swarm.md), UI toggle) to automatically start a swarm on non-trivial engineering tasks while keeping Q&A and small 1–2 file edits in normal chat.
- Added non-blocking **auto-check** + **Check Updates** and safe one-click **Update Now** (`git pull --ff-only` or verified release tarball with rollback), preserving active profile and Auto-Swarm state.
- Hardened the MCP server and UI (concurrent stdio dispatch, streaming archive safety limits, file locks, permission preservation, error retry UI, and cross-file routing alignment).
- Added `plugin.json` `author` metadata and `agy plugin install` CLI install instructions.

## v0.7.3 — 2026-12-10

- Initial release of **Antigravity Agent Presets (Gemini 4)**, synchronized with the Pareto methodology and eight-role architecture of `CyberChun0329/codex-agent-presets` (`v0.7.3`, `ee21a601`).
- Captured and verified complete Artificial Analysis (AA) Gemini 4 benchmark dataset (`2026-12-10` snapshot) across all 11 Gemini 4 variants (`Hydrogen` low/medium/high/xhigh, `Neon` low/medium/high/xhigh, `Carbon` low/medium/high), 6 AA Capability Indexes, and AA Coding Agent Index v2.1 (`antigravity-cli`), with `169/169` exact token-to-cost reconstruction matches.
- Authored native Antigravity plugin packaging (`plugin.json`, 8 least-privilege `agents/*.md` roles, default `rules/AGENTS.md` set to `quality`) and two focused Gemini 4 profiles (`balance`, `quality`), excluding Pareto-dominated `Hydrogen/X`, worker `Neon/X`, and routine `Carbon`.
- Added dual control-surface routing: exact Gemini 4 model/effort pinning for `/swarm` workers (`Hydrogen/M`, `Hydrogen/H`, `Neon/M`, `Neon/H`) alongside verified runtime collapse for standard `invoke_subagent` (`"flash"` = Hydrogen High, `"inherit"` = parent Neon, avoiding `"pro"` = Hydrogen XHigh).
- Added native Antigravity MCP App graphical control panel (`mcp_config.json`, zero-dependency stdlib `bin/presets-mcp-server.py`, pre-bundled `ui/app.html`, `assets/logo.svg`) with `aux_pane` and `global` sidebar entrypoints, bilingual (`中文 / EN`) live `Quality` ↔ `Balance` profile toggle, interactive Decision Tree, routing matrix, roles inspector, and 11 AA Pareto benchmark charts (including `Antigravity CLI v2.1`).
