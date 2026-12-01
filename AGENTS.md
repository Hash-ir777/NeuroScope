# NeuroScope development

NeuroScope is an interactive browser-based visualizer for a binary neural network implemented from scratch in TypeScript. The interface uses React, Vite, Tailwind, Lucide and Canvas/SVG. Vitest verifies the engine.

- Before resuming, read PROJECT_SPEC.md and AGENT_HANDOFF.md, then inspect Git status and recent commits.
- Preserve existing working code and user changes. Keep the engine independent of React and rendering.
- Use targeted file reads and focused tests. Document deterministic seeds and tolerances. Report observed results.
- Install with `npm ci` using the committed lockfile, or `npm install` to update dependencies.
- Run `npm run dev` for development, `npm run test` for a single automated run, `npm run typecheck` for TypeScript, and `npm run build` for production.
- Update the handoff before each meaningful checkpoint and when a blocker appears. Inspect changes, stage only intended files, validate, commit, push when authorized, and verify the remote SHA. Preserve local checkpoints if delivery is blocked. Never force-push.
- Done means the acceptance criteria in PROJECT_SPEC.md are verified, recovery files are current, and the actual delivery status is documented.
