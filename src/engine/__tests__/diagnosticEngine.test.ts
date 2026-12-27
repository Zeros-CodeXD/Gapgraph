import { describe, expect, it } from 'vitest';
import { algebraGraph, demoPersonas, physicsGraph } from '../../data';
import {
  evaluateDiagnostic,
  getDownstreamIds,
  getUpstreamIds,
  validateDag,
} from '../diagnosticEngine';
import {
  decodeSessionHash,
  encodeSessionHash,
  validateSessionState,
} from '../shareCodec';
import type { KnowledgeGraph, StudentResponse } from '../types';

describe('DAG validation', () => {
  it('validates the Algebra & Functions graph cleanly', () => {
    const result = validateDag(algebraGraph);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.topologicalOrder).toHaveLength(algebraGraph.nodes.length);
  });

  it('validates the Physics: Motion & Forces graph cleanly', () => {
    const result = validateDag(physicsGraph);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.topologicalOrder).toHaveLength(physicsGraph.nodes.length);
  });

  it('rejects cycles in a prerequisite graph', () => {
    const cyclicGraph: KnowledgeGraph = {
      id: 'algebra',
      title: 'Cyclic Test',
      subtitle: '',
      nodes: [
        {
          id: 'a',
          title: 'A',
          shortLabel: 'A',
          tier: 0,
          columnLabel: 'Foundations',
          x: 0,
          y: 0,
          description: '',
          prerequisites: ['b'],
          sandboxType: 'area-model',
          transferCheck: { prompt: '', options: [] },
        },
        {
          id: 'b',
          title: 'B',
          shortLabel: 'B',
          tier: 1,
          columnLabel: 'Core',
          x: 0,
          y: 0,
          description: '',
          prerequisites: ['a'],
          sandboxType: 'area-model',
          transferCheck: { prompt: '', options: [] },
        },
      ],
      questions: [],
    };
    const result = validateDag(cyclicGraph);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.toLowerCase().includes('cycle'))).toBe(true);
    expect(result.topologicalOrder).toEqual([]);
  });

  it('rejects dangling prerequisite IDs', () => {
    const badGraph: KnowledgeGraph = {
      id: 'algebra',
      title: 'Dangling Test',
      subtitle: '',
      nodes: [
        {
          id: 'a',
          title: 'A',
          shortLabel: 'A',
          tier: 0,
          columnLabel: 'Foundations',
          x: 0,
          y: 0,
          description: '',
          prerequisites: ['nonexistent_node'],
          sandboxType: 'area-model',
          transferCheck: { prompt: '', options: [] },
        },
      ],
      questions: [],
    };
    const result = validateDag(badGraph);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.toLowerCase().includes('dangling'))).toBe(true);
  });

  it('ensures every question target and triggersRootNodeId exists in both graphs', () => {
    for (const graph of [algebraGraph, physicsGraph]) {
      const nodeIds = new Set(graph.nodes.map((n) => n.id));
      for (const q of graph.questions) {
        expect(nodeIds.has(q.targetNodeId)).toBe(true);
        for (const opt of q.options) {
          if (opt.triggersRootNodeId) {
            expect(nodeIds.has(opt.triggersRootNodeId)).toBe(true);
          }
        }
        for (const reason of q.reasoningOptions) {
          if (reason.triggersRootNodeId) {
            expect(nodeIds.has(reason.triggersRootNodeId)).toBe(true);
          }
        }
      }
    }
  });
});

describe('Upstream / downstream traversal', () => {
  it('computes transitive upstream prerequisites accurately', () => {
    const upstream = getUpstreamIds(algebraGraph, 'rational_simplify');
    expect(upstream).toContain('factor_common');
    expect(upstream).toContain('distributive_area');
    expect(upstream).toContain('signed_ops');
  });

  it('computes transitive downstream dependents accurately', () => {
    const downstream = getDownstreamIds(physicsGraph, 'slope_rate');
    expect(downstream).toContain('vel_vs_acc');
    expect(downstream).toContain('kinematics_1d');
    expect(downstream).toContain('newton_second');
    expect(downstream).toContain('projectile_peak');
  });
});

describe('Diagnostic evaluation & illusion gap', () => {
  it('handles empty responses gracefully without NaN', () => {
    const summary = evaluateDiagnostic(algebraGraph, [], []);
    expect(summary.answeredCount).toBe(0);
    expect(summary.traditionalScore).toBe(0);
    expect(summary.trueMastery).toBe(0);
    expect(summary.illusionGap).toBe(0);
    expect(summary.brierScore).toBe(0);
    expect(summary.calibrationLabel).toBe('Not Yet Assessed');
  });

  it('detects Traditional Score vs True Mastery Illusion Gap in demo persona 1', () => {
    const persona = demoPersonas[0];
    const summary = evaluateDiagnostic(algebraGraph, persona.responses, persona.repairedNodeIds);
    expect(summary.traditionalScore).toBe(75);
    expect(summary.trueMastery).toBe(25);
    expect(summary.illusionGap).toBe(50);
    expect(summary.rootGapCount).toBe(2);
    expect(summary.nodeEvaluations.distributive_area.status).toBe('root_gap');
    expect(summary.nodeEvaluations.neg_reflection.status).toBe('root_gap');
  });

  it('flags masked misconception when right answer pairs with flawed reasoning', () => {
    const responses: StudentResponse[] = [
      {
        questionId: 'alg_q1',
        selectedOptionId: 'a', // right answer
        selectedReasoningId: 'r2', // Freshman's Dream
        confidence: 0.9,
      },
    ];
    const summary = evaluateDiagnostic(algebraGraph, responses, []);
    expect(summary.nodeEvaluations.quad_expand.status).toBe('fragile');
    expect(summary.nodeEvaluations.quad_expand.illusionDetected).toBe(true);
    expect(summary.nodeEvaluations.distributive_area.status).toBe('root_gap');
    expect(summary.nodeEvaluations.distributive_area.misconceptions[0].maskedByCorrectAnswer).toBe(
      true,
    );
  });

  it('marks right answer + valid reasoning with low confidence (<0.60) as fragile', () => {
    const responses: StudentResponse[] = [
      {
        questionId: 'alg_q2',
        selectedOptionId: 'a',
        selectedReasoningId: 'r1',
        confidence: 0.45,
      },
    ];
    const summary = evaluateDiagnostic(algebraGraph, responses, []);
    expect(summary.traditionalScore).toBe(100);
    expect(summary.trueMastery).toBe(0);
    expect(summary.nodeEvaluations.rational_simplify.status).toBe('fragile');
    expect(summary.nodeEvaluations.rational_simplify.lowConfidence).toBe(true);
  });

  it('propagates downstream blocking from active root gaps', () => {
    const responses: StudentResponse[] = [
      {
        questionId: 'phy_q2',
        selectedOptionId: 'b', // wrong -> triggers vector_signs
        selectedReasoningId: 'r2',
        confidence: 0.85,
      },
    ];
    const summary = evaluateDiagnostic(physicsGraph, responses, []);
    expect(summary.nodeEvaluations.vector_signs.status).toBe('root_gap');
    expect(summary.nodeEvaluations.vel_vs_acc.status).toBe('blocked');
    expect(summary.nodeEvaluations.free_body.status).toBe('blocked');
    expect(summary.nodeEvaluations.projectile_peak.status).toBe('blocked');
  });

  it('downgrades mastered downstream dependent to fragile while upstream root gap is active', () => {
    const responses: StudentResponse[] = [
      {
        questionId: 'alg_q3',
        selectedOptionId: 'b', // triggers neg_reflection
        selectedReasoningId: 'r2',
        confidence: 0.8,
      },
      {
        questionId: 'alg_q4',
        selectedOptionId: 'a', // mastered directly
        selectedReasoningId: 'r1',
        confidence: 0.9,
      },
    ];
    const summary = evaluateDiagnostic(algebraGraph, responses, []);
    expect(summary.nodeEvaluations.neg_reflection.status).toBe('root_gap');
    expect(summary.nodeEvaluations.func_eval.status).toBe('fragile');
    expect(summary.nodeEvaluations.func_eval.blockedBy).toContain('neg_reflection');
  });

  it('heals root gaps and lifts True Mastery upon repair', () => {
    const persona = demoPersonas[0];
    const before = evaluateDiagnostic(algebraGraph, persona.responses, []);
    const after = evaluateDiagnostic(algebraGraph, persona.responses, [
      'distributive_area',
      'neg_reflection',
    ]);
    expect(after.nodeEvaluations.distributive_area.status).toBe('mastered');
    expect(after.nodeEvaluations.distributive_area.wasRepaired).toBe(true);
    expect(after.nodeEvaluations.quad_expand.status).toBe('mastered');
    expect(after.nodeEvaluations.neg_reflection.status).toBe('mastered');
    expect(after.rootGapCount).toBe(0);
    expect(after.trueMastery).toBeGreaterThan(before.trueMastery);
  });

  it('computes accurate Brier scores for perfect, overconfident, and underconfident cases', () => {
    const perfect = evaluateDiagnostic(
      algebraGraph,
      algebraGraph.questions.map((q) => ({
        questionId: q.id,
        selectedOptionId: q.correctOptionId,
        selectedReasoningId: 'r1',
        confidence: 1.0,
      })),
    );
    expect(perfect.brierScore).toBe(0);
    expect(perfect.calibrationLabel).toBe('Well Calibrated');

    const overconfidentPersona = demoPersonas[1];
    const overconfident = evaluateDiagnostic(physicsGraph, overconfidentPersona.responses);
    expect(overconfident.brierScore).toBeGreaterThan(0.5);
    expect(overconfident.calibrationLabel).toBe('Overconfident (Illusion Risk)');

    const underconfident = evaluateDiagnostic(
      algebraGraph,
      algebraGraph.questions.map((q) => ({
        questionId: q.id,
        selectedOptionId: q.correctOptionId,
        selectedReasoningId: 'r1',
        confidence: 0.25,
      })),
    );
    expect(underconfident.brierScore).toBeCloseTo(0.563, 2);
    expect(underconfident.meanConfidenceError).toBe(-0.75);
    expect(underconfident.calibrationLabel).toBe('Underconfident (Low Trust)');
  });
});

describe('shareCodec serialization', () => {
  it('round-trips valid session state cleanly', () => {
    const state = {
      v: 1 as const,
      subjectId: 'physics' as const,
      responses: demoPersonas[1].responses,
      repairedNodeIds: ['vector_signs'],
    };
    const hash = encodeSessionHash(state);
    expect(hash.startsWith('#report=')).toBe(true);
    const decoded = decodeSessionHash(hash);
    expect(decoded).toEqual(state);
  });

  it('returns null safely on malformed or oversized hash strings', () => {
    expect(decodeSessionHash('')).toBeNull();
    expect(decodeSessionHash('#other=abc')).toBeNull();
    expect(decodeSessionHash('#report=!!!invalid_base64!!!')).toBeNull();
    expect(decodeSessionHash(`#report=${'a'.repeat(5000)}`)).toBeNull();
    expect(validateSessionState({ v: 99, subjectId: 'algebra' })).toBeNull();
  });

  it('ensures every red/amber node in all 3 demo personas has a valid sandbox + transfer check and heals to mastered', () => {
    const validSandboxes = new Set([
      'area-model',
      'number-line-flip',
      'factor-cancel',
      'motion-graph',
    ]);
    for (const persona of demoPersonas) {
      const graph = persona.subjectId === 'algebra' ? algebraGraph : physicsGraph;
      const summary = evaluateDiagnostic(graph, persona.responses, persona.repairedNodeIds);
      const flaggedNodes = graph.nodes.filter((n) => {
        const st = summary.nodeEvaluations[n.id].status;
        return st === 'root_gap' || st === 'fragile';
      });
      for (const node of flaggedNodes) {
        expect(validSandboxes.has(node.sandboxType)).toBe(true);
        expect(node.transferCheck.options.filter((o) => o.isCorrect).length).toBeGreaterThanOrEqual(
          1,
        );
        const healed = evaluateDiagnostic(graph, persona.responses, [
          ...persona.repairedNodeIds,
          node.id,
        ]);
        expect(healed.nodeEvaluations[node.id].status).toBe('mastered');
        expect(healed.nodeEvaluations[node.id].wasRepaired).toBe(true);
      }

      // Exact #report= round-trip for every demo persona
      const encoded = encodeSessionHash({
        v: 1,
        subjectId: persona.subjectId,
        responses: persona.responses,
        repairedNodeIds: persona.repairedNodeIds,
      });
      expect(decodeSessionHash(encoded)).toEqual({
        v: 1,
        subjectId: persona.subjectId,
        responses: persona.responses,
        repairedNodeIds: persona.repairedNodeIds,
      });
    }
  });
});
