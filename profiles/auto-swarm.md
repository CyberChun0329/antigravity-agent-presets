<!-- antigravity-auto-swarm:start -->
## Auto-Swarm Mode (Enabled)

- **Default to swarm for non-trivial engineering work**: When no swarm is active and the user did not ask to skip swarm, automatically read the `auto-swarm` skill and start a swarm via the `swarm` tool (applying the active profile's exact Gemini 4 worker pinning above) for any task involving 3+ files, 2+ independent modules/workstreams, multi-step debugging/optimization/auditing, or implementation paired with independent testing or blind review — **before** editing files or starting a long inline investigation (at most 1–2 quick read-only lookups to orient).
- **Skip swarm only when clearly exempt**: Pure Q&A or discussion, a 1–2 step read-only lookup, a small edit strictly within 1–2 files needing no separate verification/blind review, or missing requirements that need user clarification first.
<!-- antigravity-auto-swarm:end -->
