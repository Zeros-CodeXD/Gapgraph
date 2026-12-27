import type { DemoPersona } from '../engine/types';

export const demoPersonas: DemoPersona[] = [
  {
    id: 'hidden_gaps',
    label: '75% Grade · 2 Hidden Gaps',
    description:
      'High traditional score (3/4 right), but one correct answer masks a root misconception and one wrong answer exposes a second root gap.',
    subjectId: 'algebra',
    responses: [
      {
        questionId: 'alg_q1',
        selectedOptionId: 'a', // right answer
        selectedReasoningId: 'r2', // flawed reasoning -> masks Freshman's Dream on distributive_area
        confidence: 0.85,
      },
      {
        questionId: 'alg_q2',
        selectedOptionId: 'a', // right answer
        selectedReasoningId: 'r1', // valid reasoning
        confidence: 0.45, // low confidence -> fragile
      },
      {
        questionId: 'alg_q3',
        selectedOptionId: 'b', // wrong answer -> Missing Sign-Flip on neg_reflection
        selectedReasoningId: 'r2',
        confidence: 0.85,
      },
      {
        questionId: 'alg_q4',
        selectedOptionId: 'a', // right answer
        selectedReasoningId: 'r1', // valid reasoning
        confidence: 0.85,
      },
    ],
    repairedNodeIds: [],
  },
  {
    id: 'overconfident',
    label: 'Overconfident Learner',
    description:
      'High certainty (90–95%) paired with conceptual misconceptions across Physics topics, producing a severe Brier calibration error.',
    subjectId: 'physics',
    responses: [
      {
        questionId: 'phy_q1',
        selectedOptionId: 'b', // v=0, a=0
        selectedReasoningId: 'r2',
        confidence: 0.95,
      },
      {
        questionId: 'phy_q2',
        selectedOptionId: 'b', // +a while slowing down
        selectedReasoningId: 'r2',
        confidence: 0.92,
      },
      {
        questionId: 'phy_q3',
        selectedOptionId: 'b', // force impetus myth
        selectedReasoningId: 'r2',
        confidence: 0.9,
      },
      {
        questionId: 'phy_q4',
        selectedOptionId: 'a', // right + valid
        selectedReasoningId: 'r1',
        confidence: 0.95,
      },
    ],
    repairedNodeIds: [],
  },
  {
    id: 'post_repair',
    label: 'Post-Repair Mastery',
    description:
      'Same initial diagnostic gaps in Algebra after completing the visual sandboxes and passing transfer checks on both root prerequisites.',
    subjectId: 'algebra',
    responses: [
      {
        questionId: 'alg_q1',
        selectedOptionId: 'a',
        selectedReasoningId: 'r2',
        confidence: 0.85,
      },
      {
        questionId: 'alg_q2',
        selectedOptionId: 'a',
        selectedReasoningId: 'r1',
        confidence: 0.85,
      },
      {
        questionId: 'alg_q3',
        selectedOptionId: 'b',
        selectedReasoningId: 'r2',
        confidence: 0.85,
      },
      {
        questionId: 'alg_q4',
        selectedOptionId: 'a',
        selectedReasoningId: 'r1',
        confidence: 0.9,
      },
    ],
    repairedNodeIds: ['distributive_area', 'neg_reflection', 'linear_ineq'],
  },
];
