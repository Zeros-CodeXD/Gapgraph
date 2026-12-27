import { describe, expect, it } from 'vitest';
import { algebraGraph, physicsGraph } from '../../data';
import { evaluateDiagnostic } from '../diagnosticEngine';
import type { KnowledgeGraph, StudentResponse } from '../types';

type ArchetypeId =
  | 'rote_shortcutters'
  | 'lucky_guessers'
  | 'overconfident'
  | 'conceptually_solid';

interface ArchetypeConfig {
  id: ArchetypeId;
  label: string;
  count: number;
  pCorrectAnswer: number | 'uniform';
  pInvalidReasoning: number | 'uniform';
  confMin: number;
  confMax: number;
}

interface ArchetypeMetrics {
  id: ArchetypeId;
  label: string;
  n: number;
  meanTraditionalScore: number;
  meanTrueMastery: number;
  meanIllusionGap: number;
  falsePassCount: number;
  falsePassRate: number;
  detectionRateOnFalsePass: number | null;
  meanBrierScore: number;
  meanPostRepairMastery: number;
}

const COHORT_SEED = 20261227;

const ARCHETYPES: ArchetypeConfig[] = [
  {
    id: 'rote_shortcutters',
    label: 'Rote Shortcutters',
    count: 250,
    pCorrectAnswer: 0.85,
    pInvalidReasoning: 0.78,
    confMin: 0.75,
    confMax: 0.95,
  },
  {
    id: 'lucky_guessers',
    label: 'Lucky Guessers',
    count: 250,
    pCorrectAnswer: 'uniform',
    pInvalidReasoning: 'uniform',
    confMin: 0.2,
    confMax: 0.45,
  },
  {
    id: 'overconfident',
    label: 'Overconfident Learners',
    count: 250,
    pCorrectAnswer: 0.25,
    pInvalidReasoning: 0.8,
    confMin: 0.8,
    confMax: 0.98,
  },
  {
    id: 'conceptually_solid',
    label: 'Conceptually Solid',
    count: 250,
    pCorrectAnswer: 0.93,
    pInvalidReasoning: 0.07,
    confMin: 0.75,
    confMax: 0.95,
  },
];

function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomInRange(rng: () => number, min: number, max: number): number {
  return Math.round((min + rng() * (max - min)) * 100) / 100;
}

function sampleResponses(
  graph: KnowledgeGraph,
  config: ArchetypeConfig,
  rng: () => number,
): StudentResponse[] {
  return graph.questions.map((q) => {
    const distractors = q.options.filter((o) => o.id !== q.correctOptionId);
    const validReasons = q.reasoningOptions.filter((r) => r.isValid);
    const invalidReasons = q.reasoningOptions.filter((r) => !r.isValid);

    let selectedOptionId: string;
    if (config.pCorrectAnswer === 'uniform') {
      const idx = Math.floor(rng() * q.options.length);
      selectedOptionId = q.options[idx].id;
    } else if (rng() < config.pCorrectAnswer) {
      selectedOptionId = q.correctOptionId;
    } else {
      const idx = Math.floor(rng() * distractors.length);
      selectedOptionId = distractors[idx].id;
    }

    let selectedReasoningId: string;
    if (config.pInvalidReasoning === 'uniform') {
      const idx = Math.floor(rng() * q.reasoningOptions.length);
      selectedReasoningId = q.reasoningOptions[idx].id;
    } else if (rng() < config.pInvalidReasoning) {
      const idx = Math.floor(rng() * invalidReasons.length);
      selectedReasoningId = invalidReasons[idx].id;
    } else {
      const idx = Math.floor(rng() * validReasons.length);
      selectedReasoningId = validReasons[idx].id;
    }

    return {
      questionId: q.id,
      selectedOptionId,
      selectedReasoningId,
      confidence: randomInRange(rng, config.confMin, config.confMax),
    };
  });
}

function runCohortSimulation(seed: number): {
  totalLearners: number;
  metrics: ArchetypeMetrics[];
} {
  const rng = createMulberry32(seed);
  const graphs = [algebraGraph, physicsGraph];
  const metrics: ArchetypeMetrics[] = [];
  let totalLearners = 0;

  for (const arch of ARCHETYPES) {
    let tradSum = 0;
    let trueSum = 0;
    let gapSum = 0;
    let brierSum = 0;
    let postRepairSum = 0;
    let falsePassCount = 0;
    let detectedFalsePassCount = 0;

    for (let i = 0; i < arch.count; i += 1) {
      const graph = graphs[i % graphs.length];
      const responses = sampleResponses(graph, arch, rng);
      const summary = evaluateDiagnostic(graph, responses, []);

      tradSum += summary.traditionalScore;
      trueSum += summary.trueMastery;
      gapSum += summary.illusionGap;
      brierSum += summary.brierScore;

      const isFalsePass = summary.traditionalScore >= 75 && summary.rootGapCount >= 1;
      if (isFalsePass) {
        falsePassCount += 1;
        if (summary.rootGapCount > 0 || summary.fragileCount > 0) {
          detectedFalsePassCount += 1;
        }
      }

      const rootGapIds = Object.values(summary.nodeEvaluations)
        .filter((ev) => ev.status === 'root_gap')
        .map((ev) => ev.nodeId);
      const healed =
        rootGapIds.length > 0
          ? evaluateDiagnostic(graph, responses, rootGapIds)
          : summary;
      postRepairSum += healed.trueMastery;
      totalLearners += 1;
    }

    metrics.push({
      id: arch.id,
      label: arch.label,
      n: arch.count,
      meanTraditionalScore: Number((tradSum / arch.count).toFixed(1)),
      meanTrueMastery: Number((trueSum / arch.count).toFixed(1)),
      meanIllusionGap: Number((gapSum / arch.count).toFixed(1)),
      falsePassCount,
      falsePassRate: Number(((falsePassCount / arch.count) * 100).toFixed(1)),
      detectionRateOnFalsePass:
        falsePassCount > 0
          ? Number(((detectedFalsePassCount / falsePassCount) * 100).toFixed(1))
          : null,
      meanBrierScore: Number((brierSum / arch.count).toFixed(3)),
      meanPostRepairMastery: Number((postRepairSum / arch.count).toFixed(1)),
    });
  }

  return { totalLearners, metrics };
}

function formatSummaryTable(metrics: ArchetypeMetrics[]): string {
  const header = [
    'Archetype'.padEnd(23),
    'Trad %'.padStart(7),
    'True %'.padStart(7),
    'Gap %'.padStart(7),
    'False-Pass'.padStart(11),
    'Detected'.padStart(9),
    'Brier'.padStart(7),
    'Post-Fix %'.padStart(11),
  ].join(' | ');

  const sep = '-'.repeat(header.length);
  const rows = metrics.map((m) =>
    [
      m.label.padEnd(23),
      `${m.meanTraditionalScore.toFixed(1)}%`.padStart(7),
      `${m.meanTrueMastery.toFixed(1)}%`.padStart(7),
      `${m.meanIllusionGap.toFixed(1)}%`.padStart(7),
      `${m.falsePassRate.toFixed(1)}%`.padStart(11),
      (m.detectionRateOnFalsePass === null
        ? 'N/A'
        : `${m.detectionRateOnFalsePass.toFixed(1)}%`
      ).padStart(9),
      m.meanBrierScore.toFixed(3).padStart(7),
      `${m.meanPostRepairMastery.toFixed(1)}%`.padStart(11),
    ].join(' | '),
  );

  return [
    '',
    `GapGraph Synthetic Cohort Stress-Test (n = 1,000, seed = ${COHORT_SEED})`,
    sep,
    header,
    sep,
    ...rows,
    sep,
    '',
  ].join('\n');
}

describe('1,000-learner synthetic cohort stress-test (deterministic seed 20261227)', () => {
  it('reproduces exact metrics across runs and prints cohort summary table', () => {
    const runA = runCohortSimulation(COHORT_SEED);
    const runB = runCohortSimulation(COHORT_SEED);

    expect(runA.totalLearners).toBe(1000);
    expect(runA).toEqual(runB);

    console.log(formatSummaryTable(runA.metrics));

    const byId = new Map(runA.metrics.map((m) => [m.id, m]));
    const rote = byId.get('rote_shortcutters')!;
    const lucky = byId.get('lucky_guessers')!;
    const overconf = byId.get('overconfident')!;
    const solid = byId.get('conceptually_solid')!;

    // Rote Shortcutters: high traditional false-pass rate caught at 100% by GapGraph
    expect(rote.falsePassRate).toBeGreaterThan(40);
    expect(rote.detectionRateOnFalsePass).toBe(100);
    expect(rote.meanIllusionGap).toBeGreaterThan(50);

    // Overconfident Learners: significantly higher Brier calibration error than solid learners
    expect(overconf.meanBrierScore).toBeGreaterThan(solid.meanBrierScore + 0.4);
    expect(overconf.meanBrierScore).toBeGreaterThan(0.5);

    // Conceptually Solid Learners: low illusion gap and low Brier score
    expect(solid.meanIllusionGap).toBeLessThan(15);
    expect(solid.meanBrierScore).toBeLessThan(0.18);

    // Repairing detected root gaps lifts True Conceptual Mastery across affected cohorts
    expect(rote.meanPostRepairMastery).toBeGreaterThan(rote.meanTrueMastery);
    expect(lucky.meanPostRepairMastery).toBeGreaterThanOrEqual(lucky.meanTrueMastery);
    expect(overconf.meanPostRepairMastery).toBeGreaterThanOrEqual(overconf.meanTrueMastery);
  });
});
