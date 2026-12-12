# Changelog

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
