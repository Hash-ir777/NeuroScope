# NEUROSCOPE — AUTONOMOUS CODEX DEVELOPMENT

## 1. MISSION

Act as an autonomous senior software engineer, machine learning engineer, UI/UX designer and QA engineer.

Build, test, debug and polish **NeuroScope — Interactive Neural Network Visualizer**, a recruiter-ready portfolio project demonstrating machine learning fundamentals, mathematical implementation, frontend engineering and interactive scientific visualization.

Implement the actual application in the workspace. Do not merely provide instructions, plans or code snippets.

GitHub owner: Hash-ir777

Target repository: https://github.com/Hash-ir777/NeuroScope

Work autonomously until all acceptance criteria are satisfied or execution limits prevent further progress.

## 2. EXECUTION AND TOKEN EFFICIENCY

Optimize for maximum verified functionality per token.

- Inspect the workspace and Git state before editing.
- Preserve existing working code and user changes.
- Use targeted file searches and reads rather than repeatedly scanning the entire repository.
- Keep planning brief and begin implementation immediately.
- Use terminal commands and file-editing tools directly.
- Batch independent operations where practical.
- Avoid printing entire files, verbose logs or unnecessary command output.
- Avoid repeatedly explaining implementation decisions.
- Do not use subagents unless they provide a clear efficiency advantage.
- Prefer simple, maintainable implementations over excessive abstractions.
- Avoid unnecessary dependencies.
- Reuse existing components and utilities.
- Run targeted tests during development and the complete suite at milestones.
- Diagnose errors using relevant output rather than repeatedly attempting identical fixes.
- Do not repeatedly reinstall unchanged dependencies.
- Do not spend significant resources on cosmetic details before core functionality works.
- Do not stop after planning.
- Never fabricate implementation, test, GitHub or deployment results.

Make reasonable engineering decisions independently. Ask questions only when genuinely blocked by missing authorization, credentials, destructive operations or essential information.

Respect sandbox and approval restrictions. Never attempt to bypass them.

Do not sacrifice mathematical correctness or essential testing to conserve tokens.

## 3. PERSISTENT REPOSITORY MEMORY

Before substantial implementation, create or update these repository-root files.

### AGENTS.md

Keep this file concise, preferably under 100 lines.

Include:

- Project purpose.
- Technology stack.
- Development conventions.
- Commands for installation, development, testing and building.
- Token-efficient execution rules.
- Git checkpoint requirements.
- Instruction to read PROJECT_SPEC.md and AGENT_HANDOFF.md before resuming unfinished work.
- Instruction to preserve existing working code.
- Definition of done.

Do not duplicate the entire project specification here.

### PROJECT_SPEC.md

Persist the complete functional requirements, technical constraints, implementation milestones and acceptance criteria from this prompt.

This is the permanent project specification.

Do not remove requirements simply because they have not yet been implemented.

### AGENT_HANDOFF.md

Maintain a concise, accurate record of current development progress.

Required structure:

```markdown
# NeuroScope — Development Handoff

## Original Assignment
Project objective:
Repository:
Specification: PROJECT_SPEC.md
Development instructions: AGENTS.md

## Current Status
Current milestone:
Current task:
Verified acceptance criteria: X/Y
Last checkpoint:

## Completed Work
- [x] Verified feature — relevant file paths

## Partially Completed Work
- Feature — current implementation and missing pieces

## Pending Work
- [ ] P0: Essential task
- [ ] P1: Important task
- [ ] P2: Polish or enhancement

## Technical Context
Important files:
Architecture decisions:
Relevant interfaces:
Dependencies:

## Verification
Passing tests:
Failing tests:
Build status:
Browser verification:
Untested functionality:

## Known Bugs and Blockers
Issue:
Relevant error:
Suggested resolution:

## Immediate Next Action
Exact task:
Files to inspect or edit:
Verification command:
Expected result:

## Git Status
Repository:
Branch:
Last verified remote checkpoint:
Push status:
Uncommitted changes or blockers:

## Resume Instructions
Read AGENTS.md and PROJECT_SPEC.md.
Inspect current Git state.
Resume the highest-priority unfinished task.
Do not recreate completed functionality.
Update this handoff and commit the next checkpoint.
```

Keep progress factual. Do not invent completion percentages.

Measure progress using verified acceptance criteria.

Update AGENT_HANDOFF.md:

- Immediately after initialization.
- After completing each substantial task.
- Before and after major refactoring.
- After discovering significant blockers.
- Before context compaction, if detectable.
- Whenever execution resources appear limited.
- Before ending the session.

Do not rely on conversation history as the only source of context.

Do not wait until the token budget is nearly exhausted to save progress.

## 4. TECHNOLOGY STACK

Use:

- React
- Vite
- TypeScript
- Tailwind CSS
- Lucide React
- HTML5 Canvas
- React hooks
- requestAnimationFrame
- Lightweight SVG or Canvas charts
- Vitest for automated engine tests

Constraints:

- Entirely client-side.
- No backend.
- No database.
- No paid APIs.
- No authentication system.
- No external machine learning frameworks.
- No TensorFlow.js, Brain.js or PyTorch.

Implement the neural network mathematically from scratch.

Suggested structure:

```text
src/
  engine/
    mlp.ts
    activations.ts
    datasets.ts
    metrics.ts
    types.ts
  components/
    NetworkCanvas.tsx
    BoundaryCanvas.tsx
    LossChart.tsx
    ControlPanel.tsx
    NeuronInspector.tsx
  hooks/
    useTraining.ts
  App.tsx
  main.tsx
  index.css
tests/
AGENTS.md
PROJECT_SPEC.md
AGENT_HANDOFF.md
README.md
```

Adjust structure when justified. Keep mathematical logic independent of React and rendering.

## 5. MACHINE LEARNING ENGINE — P0

Implement a custom Multi-Layer Perceptron in TypeScript.

### Architecture

Default architecture: [2, 6, 6, 1].

Support:

- Two inputs representing x and y.
- Configurable hidden layers.
- Configurable neurons per hidden layer.
- One sigmoid output for binary classification.
- Sensible architecture limits for browser performance.

### Activation functions

Implement ReLU, Tanh, Sigmoid and Linear, including mathematically correct derivatives.

Use numerically stable sigmoid and binary cross-entropy.

### Forward propagation

Implement forward propagation and expose:

- Inputs.
- Pre-activations.
- Activations.
- Output probabilities.
- Weights.
- Biases.

Keep prediction-only evaluation separate from inspectable forward-pass state so heatmap calculations do not overwrite the selected neuron's displayed activations.

### Backpropagation

Implement:

- Chain-rule-based gradient calculation.
- Separate gradient computation and parameter updates.
- Correct sigmoid/BCE output delta.
- Weight gradients.
- Bias gradients.
- Intermediate deltas.
- Shuffled stochastic or mini-batch gradient descent.

Use He initialization for ReLU and Xavier initialization for other hidden activations.

Initialize biases to zero.

### Training

Support:

- Epoch-based training.
- Configurable learning rate.
- Reproducible random seeds.
- Real loss calculations.
- Classification accuracy.
- Prediction probabilities.
- Training history.

### Mandatory mathematical tests

Verify:

- Forward-pass dimensions.
- Activation derivatives.
- Analytical gradients against central finite differences.
- Weight and bias updates.
- Loss reduction.
- Reproducible XOR convergence.
- Numerical stability.

Use deterministic seeds and documented numerical tolerances.

For a documented nonlinear architecture and training configuration, target at least 95% training accuracy on a reproducible XOR dataset.

Do not imply training accuracy is independent test accuracy.

Never fabricate metrics.

## 6. DATASETS — P0/P1

Generate synthetic binary classification datasets locally:

1. XOR.
2. Concentric Circles.
3. Gaussian Clusters.
4. Interleaving Spirals.

Requirements:

- Reproducible seeds.
- Binary labels.
- Coordinates approximately normalized to [-1, 1].
- Configurable sample count if practical.

Implement XOR and Circles first.

Implement Gaussian Clusters and Spirals after the core application works.

## 7. VISUALIZATION — P0

### Neural network canvas

Render:

- Input, hidden and output neurons.
- Connections between adjacent layers.
- Live activations.
- Signed connection weights.
- Weight magnitude through connection thickness.

Colors:

- Negative: blue.
- Positive: warm orange.
- Neutral: grey.
- Sigmoid outputs: appropriate probability-based representation.

Support neuron hover or click inspection.

Inspector displays:

- Layer and neuron index.
- Activation.
- Pre-activation.
- Bias.
- Incoming weights.

Clearly identify the sample used for displayed activations.

Use Canvas and devicePixelRatio scaling.

### Decision boundary

Render:

- Two-dimensional classification heatmap.
- Coordinate range [-1, 1].
- Predicted probabilities.
- Actual dataset points.
- Distinguishable class labels.

Start with approximately 40 × 40 grid resolution.

Cache or throttle expensive calculations.

Update the boundary during training without blocking the interface.

### Training chart

Display:

- Epoch versus loss.
- Accuracy over time.
- Current epoch.
- Clearly labeled axes.
- Real computed values.

Use lightweight SVG or Canvas rather than a large charting dependency.

## 8. TRAINING CONTROLS — P0/P1

Implement fully functional controls:

- Play.
- Pause.
- Step exactly one epoch.
- Reset weights.
- Reset training.
- Learning rate.
- Dataset selection.
- Hidden activation selection.
- Add/remove hidden layers.
- Adjust neurons per layer.

Changing architecture or activation must recreate incompatible model state.

Changing datasets must reset relevant training state.

Clearly define the difference between resetting weights and resetting the training session.

Disable or safely handle incompatible controls while training.

No decorative or non-functional buttons.

## 9. PERFORMANCE — P0

Use:

- useRef for the MLP instance.
- requestAnimationFrame for training and rendering scheduling.
- Throttled React state updates.
- Cached decision-boundary calculations.
- Bounded training-history storage.
- Cleanup on unmount.

Prevent:

- Multiple simultaneous training loops.
- Long blocking synchronous training bursts.
- Unnecessary React renders.
- Unbounded memory growth.
- Heatmap recalculation on every animation frame.

Pause and reset must stop the active training loop reliably.

The application must remain responsive on ordinary laptops, including an Apple M1 MacBook Air with 8 GB RAM.

## 10. UI/UX — P1

Build a polished scientific computing interface.

Avoid generic AI-generated dashboards.

Design direction:

- Dark developer-tool aesthetic.
- Clean typography.
- Consistent spacing.
- Restrained transitions.
- Subtle borders.
- Clear visual hierarchy.
- Accessible controls.
- Responsive layout.

Palette:

- Background: #0f172a
- Secondary: #111827
- Panels: #1e293b
- Borders: #334155
- Primary text: #f8fafc
- Secondary text: #94a3b8
- Accent: #6366f1
- Positive: #fb923c
- Negative: #60a5fa

Layout:

- Header with NeuroScope branding and training status.
- Configuration sidebar.
- Large neural network visualization.
- Decision boundary panel.
- Training metrics and chart.
- Neuron inspector.

Mobile layout should stack panels and resize canvases appropriately.

Initial experience:

- XOR dataset loaded.
- Default network initialized.
- Initial decision boundary visible.
- Prominent Play button.
- Real initial metrics displayed.

A recruiter should understand the application's purpose within 10 seconds.

Include concise educational explanations of forward propagation, backpropagation, activation functions, gradient descent and decision boundaries.

Do not overbuild the educational content.

## 11. IMPLEMENTATION MILESTONES

### M0 — Initialization

- Inspect workspace.
- Inspect Git state and existing instructions.
- Initialize project if needed.
- Create persistent repository memory files.
- Verify GitHub configuration.
- Create initial checkpoint.

### M1 — Mathematical engine

- Custom MLP.
- Activations.
- Forward propagation.
- Backpropagation.
- Gradient descent.
- XOR and Circles.
- Automated mathematical tests.

Checkpoint and push.

### M2 — Working application

- React interface.
- Play/Pause/Step/Reset.
- Network canvas.
- Decision boundary.
- Live metrics.

Checkpoint and push.

### M3 — Complete functionality

- Configurable architecture.
- Neuron inspector.
- Loss and accuracy chart.
- Gaussian and Spiral datasets.
- Responsive design.
- Educational explanations.

Checkpoint and push.

### M4 — Portfolio readiness

- Fix bugs.
- Polish interface.
- Browser smoke tests where available.
- Complete README.
- Run full tests.
- Verify production build.
- Prepare deployment instructions.
- Final GitHub checkpoint.

A working, verified M2 is more valuable than an unfinished M4.

Do not mark unfinished milestones complete.

## 12. GITHUB AUTOMATION

Repository:

https://github.com/Hash-ir777/NeuroScope

You are authorized to create the repository if necessary and commit and push NeuroScope project files.

### Local Codex environment

Inspect:

```bash
git status --short
git remote -v
git branch --show-current
gh auth status
```

Only use GitHub CLI commands if the CLI is installed.

Verify that the authenticated account has permission to access the target repository.

If the repository does not exist and authenticated creation is available, create it under Hash-ir777.

Prefer a private repository initially unless an existing repository already has a chosen visibility.

Configure the correct remote.

Use main for a new repository.

Preserve existing repository history and unrelated work.

### Codex Cloud environment

If running in a managed cloud workspace:

- Use the connected repository and assigned working branch.
- Follow the environment's supported commit and pull-request workflow.
- Do not assume direct push access.
- If repository creation or pushing is unavailable, preserve the changes using the supported branch, patch or pull-request mechanism.
- Report the actual delivery status.

### Commit policy

Create meaningful commits after each milestone and substantial intermediate task.

Examples:

```text
chore: initialize NeuroScope and development instructions
feat: implement custom MLP and backpropagation
test: verify gradients and XOR convergence
feat: add interactive neural network visualization
feat: implement decision boundary and training controls
feat: add neuron inspection and configurable architecture
docs: finalize project documentation
```

Before committing:

1. Update AGENT_HANDOFF.md.
2. Run relevant validation.
3. Inspect Git status and changed files.
4. Stage only intended project files.
5. Commit with a descriptive message.
6. Push if permitted.
7. Verify remote commit or pull-request status.

Do not blindly stage unrelated user changes.

Do not commit:

- API keys.
- Access tokens.
- Credentials.
- Sensitive environment files.
- node_modules.
- Generated build output.
- Unrelated files.

Never force-push.

Never delete existing branches or overwrite unrelated repository history.

If authentication, sandbox restrictions or network access prevent pushing, preserve local commits and record the blocker.

Do not repeatedly retry an unchanged authentication failure.

Do not claim a commit was pushed without verification.

Use Git history as the authoritative source of commit SHAs. Do not create endless follow-up commits merely to record the SHA of the handoff file's own commit.

## 13. CONTEXT RECOVERY AND QUOTA EXHAUSTION

Never assume that the exact remaining usage allowance is visible.

Maintain recoverable progress continuously.

If context compaction, execution limits or quota exhaustion appears imminent:

1. Stop starting optional features.
2. Preserve all existing implementation.
3. Update AGENT_HANDOFF.md.
4. Document the original assignment.
5. Document completed and verified work.
6. Document partially completed work.
7. Document remaining tasks in priority order.
8. Record important errors and technical decisions.
9. Specify the exact next action and relevant files.
10. Run quick validation if feasible.
11. Commit the checkpoint.
12. Push or preserve it through the supported delivery mechanism.

Do not perform a large refactor during the final checkpoint.

If the current implementation is incomplete or failing, preserve it on the appropriate working branch and clearly record its status.

On every resumed session:

- Read AGENTS.md.
- Read PROJECT_SPEC.md.
- Read AGENT_HANDOFF.md.
- Inspect Git status and recent commits.
- Verify actual repository state.
- Resume the highest-priority unfinished task.

Do not restart development.

Do not regenerate completed components without a concrete reason.

Repository state takes precedence over outdated handoff notes.

## 14. TESTING AND DEFINITION OF DONE

Provide reproducible commands for:

```bash
npm install
npm run dev
npm run test
npm run build
```

Configure the test command to run once and exit.

Use npm ci for reproducible installation when an appropriate lockfile exists.

Run TypeScript checking and production builds.

Verify these acceptance criteria:

- [ ] Application starts successfully.
- [ ] Custom MLP performs correct forward propagation.
- [ ] Numerical gradient checks pass.
- [ ] XOR learns under a reproducible configuration.
- [ ] Loss decreases during successful training.
- [ ] All four datasets are available.
- [ ] Play and Pause work correctly.
- [ ] Step advances exactly one epoch.
- [ ] Reset functions work.
- [ ] Learning-rate changes affect training.
- [ ] Architecture changes recreate model state.
- [ ] Network canvas displays real activations and weights.
- [ ] Decision boundary updates during training.
- [ ] Neuron inspector displays real model values.
- [ ] Loss and accuracy charts display real metrics.
- [ ] Interface remains responsive.
- [ ] Mobile layout is usable.
- [ ] Automated tests pass.
- [ ] Production build succeeds.
- [ ] README is complete.
- [ ] Recovery files are current.
- [ ] GitHub delivery status is verified.

If browser automation is available, perform actual browser smoke tests.

Inspect the rendered application, test interactions and check for application-generated console errors.

If browser automation is unavailable, explicitly record which UI checks require manual verification.

Do not mark untested functionality as verified.

## 15. README AND DELIVERY

Create a professional README.md containing:

- Project overview.
- Features.
- Technology stack.
- Architecture.
- Neural network mathematics.
- Forward propagation and backpropagation explanation.
- Installation.
- Execution.
- Testing.
- Deployment instructions.
- Current limitations.
- Real screenshots if available.

Include a concise explanation of why the neural network was implemented from scratch.

Prepare the project for Vercel or Netlify deployment.

Do not purchase services or claim deployment unless it actually occurred.

## 16. FINAL RESPONSE

Keep the final response under approximately 200 words.

Report:

Completed:
Actual implemented functionality.

Verification:
Tests, build and browser verification.

GitHub:
Repository, branch, verified commit or pull request, push status.

Pending:
Remaining tasks and blockers.

Recovery:
Status of AGENTS.md, PROJECT_SPEC.md and AGENT_HANDOFF.md.

Deployment:
Actual deployment status.

Avoid lengthy explanations or repeated summaries.

## START NOW

Inspect the workspace, establish persistent project memory, verify Git configuration and immediately begin implementation.

Continue through milestones without waiting for routine confirmation.

The objective is a complete, tested, visually impressive and mathematically correct portfolio application, safely preserved in GitHub with sufficient context for any future coding agent to resume development without repeating completed work.