# Repository Development Principles (`antigravity-agent-presets`)

- **Upstream source**: `https://github.com/CyberChun0329/codex-agent-presets` (`main`) is the upstream methodology and role-contract repository; record every sync in `UPSTREAM.json`.
- **Versioning rule**: Mirror upstream's `X.Y.Z` version whenever syncing an upstream release (currently `0.7.3`). When iterating `antigravity-agent-presets` independently while upstream stays on `X.Y.Z`, append a fourth revision segment: `X.Y.Z.1`, `X.Y.Z.2`, etc.
- **Keep version references synchronized**: Update `plugin.json`, `UPSTREAM.json`, `CHANGELOG.md`, `profiles/*.md`, `rules/AGENTS.md`, `README.md`, `README.zh-CN.md`, and `ui/src/app.ts` together on every release; keep `rules/AGENTS.md` byte-identical to the default `profiles/quality.md`.
- **UI bundle hygiene**: Whenever `ui/src/app.ts` or `ui/src/template.html` changes, rebuild the pre-bundled zero-dependency `ui/app.html` (`cd ui && npm install && npm run build`) and verify `bin/presets-mcp-server.py` end to end without committing `ui/node_modules/`.
- **Evidence integrity**: Re-run `python3 benchmarks/evaluate.py` after any benchmark data change and keep `0 mismatch` on `results/cost-checks.csv`.
