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

## Reproducible Synthetic Cohort Stress-Test (n = 1,000)

The table below reports results from **simulated synthetic learner profiles** (not human pilot subjects), executed against the live `evaluateDiagnostic()` engine in `src/engine/__tests__/cohortBenchmark.test.ts` using a deterministic Mulberry32 PRNG (seed `20261227`). Each archetype contains 250 learners split evenly between Algebra and Physics (1,000 sessions total). Judges can reproduce these exact numbers locally via `npm test`.

| Archetype | n | Mean Traditional Score | Mean True Mastery | Mean Illusion Gap | Traditional False-Pass Rate (`>= 75%` w/ `>= 1` root gap) | GapGraph Detection Rate (False-Pass) | Mean Brier Score | Mean Post-Repair Mastery |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Rote Shortcutters | 250 | 85.7% | 18.9% | 66.8% | 90.8% | 100.0% | 0.590 | 87.3% |
| Lucky Guessers | 250 | 32.2% | 0.0% | 32.2% | 9.6% | 100.0% | 0.169 | 22.4% |
| Overconfident Learners | 250 | 25.1% | 3.9% | 21.2% | 5.2% | 100.0% | 0.766 | 33.1% |
| Conceptually Solid | 250 | 93.2% | 85.5% | 7.7% | 46.0% | 100.0% | 0.128 | 93.2% |

Across the simulated cohort, final-answer grading alone passes 90.8% of Rote Shortcutters at `>= 75%` even though they carry at least one active root prerequisite gap, inflating their average grade by 66.8 percentage points above verified conceptual mastery (`85.7%` vs. `18.9%`). GapGraph flags 100.0% of false-pass learners across every archetype, separates Overconfident Learners (`0.766` Brier Score) from Conceptually Solid Learners (`0.128` Brier Score), and lifts Rote Shortcutters to `87.3%` True Mastery after detected root prerequisite nodes are repaired.

## Pedagogical Foundations

- **Knowledge Space Theory** (Doignon & Falmagne, 1999): Directed acyclic prerequisite structure and implication propagation.
- **Illusion of Competence** (Koriat & Bjork, 2005): Separating surface answer accuracy from justified, well-calibrated comprehension.
- **Mastery Learning** (Bloom, 1968): Requiring root-concept remediation and fresh transfer verification before marking downstream mastery.

## AI-Assistance Disclosure

Built with AI-assisted code generation and verification tooling strictly scoped inside `./gapgraph/`. All diagnostic logic, graph schemas, and educational copy were reviewed, tested via automated Vitest suites, and audited for mathematical accuracy and pedagogical validity.
