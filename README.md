# GapGraph

A zero-backend, client-side **Prerequisite & Misconception Diagnostic Studio** built for ConstructEd 2026 ("Build beyond the right answer").

## Problem

Conventional quizzes grade only final answers. A student can earn 75% while carrying unresolved foundational misconceptions masked by memorized shortcuts, low-confidence guesses, or lucky elimination. GapGraph shifts assessment from scorekeeping to root-cause diagnosis and visual repair.

## Architecture

- **Pure Diagnostic Engine (`src/engine/`)**: Zero-dependency TypeScript core performing DFS cycle/dangling validation (`validateDag`), backward root-cause misconception tracing, illusion-of-competence detection (correct answer paired with flawed reasoning or confidence below 60%), forward downstream blocking propagation, metacognitive Brier score calibration, and live healing after transfer verification.
- **Declarative Knowledge Graphs (`src/data/`)**: Two complete 8-node, 3-tier STEM DAGs (*Algebra & Functions* and *Physics: Motion & Forces*), each with 4 two-tier trap questions and 3 one-click judge demo personas.
- **Interactive Repair Micro-Labs (`src/components/RepairSandbox.tsx`)**: Four client-side SVG sandboxes with no external video dependencies:
  - `area-model`: Live proportional `(a + b)^2` partition proving the `2ab` gap vs. `a^2 + b^2`.
  - `number-line-flip`: Scaling and reflection across zero demonstrating inequality sign reversal.
  - `factor-cancel`: Side-by-side comparison of term-by-term factoring vs. illegal partial cancellation with live numeric counterexample.
  - `motion-graph`: Synced position track, `v(t)`, and `a(t)` scrubber covering 1D braking, vertical toss apex (`v = 0, a = -9.8 m/s^2`), constant-velocity equilibrium, and position-time slopes.
- **Shareable Hash State (`src/engine/shareCodec.ts`)**: Validated base64url `#report=` URL hash encoding/decoding and `try/catch`-guarded `localStorage` persistence.

## Running Locally & Tests

```bash
npm install
npm run dev      # Start local Vite dev server
npm test         # Run Vitest unit suite
npm run build    # Produce static dist/ bundle (base: './')
```

## Pedagogical Foundations

- **Knowledge Space Theory** (Doignon & Falmagne, 1999): Directed acyclic prerequisite structure and implication propagation.
- **Illusion of Competence** (Koriat & Bjork, 2005): Separating surface answer accuracy from justified, well-calibrated comprehension.
- **Mastery Learning** (Bloom, 1968): Requiring root-concept remediation and fresh transfer verification before marking downstream mastery.

## AI-Assistance Disclosure

Built with AI-assisted code generation and verification tooling strictly scoped inside `./gapgraph/`. All diagnostic logic, graph schemas, and educational copy were reviewed, tested via automated Vitest suites, and audited for mathematical accuracy and pedagogical validity.
