import type { KnowledgeGraph } from '../engine/types';

export const algebraGraph: KnowledgeGraph = {
  id: 'algebra',
  title: 'Algebra & Functions',
  subtitle: 'Diagnostic trace across sign rules, area distribution, factoring, and inequalities.',
  nodes: [
    // Tier 0: Foundations (x = 135)
    {
      id: 'signed_ops',
      title: 'Signed Operations & Precedence',
      shortLabel: 'Signed Operations',
      tier: 0,
      columnLabel: 'Foundations',
      x: 135,
      y: 105,
      description:
        'Applies exponent precedence before outer negation (distinguishing -x^2 from (-x)^2) and maintains sign accuracy across multiplication and division.',
      prerequisites: [],
      sandboxType: 'number-line-flip',
      transferCheck: {
        prompt: 'Evaluate -x^2 + 2 when x = -4.',
        options: [
          {
            id: 'a',
            label: '-14',
            isCorrect: true,
            feedback: 'Correct. Square -4 first to get 16, apply the outer negative for -16, then add 2 to reach -14.',
          },
          {
            id: 'b',
            label: '18',
            isCorrect: false,
            feedback: 'Incorrect. The exponent binds only to x, so (-4)^2 = 16 is negated afterward rather than canceling the minus signs first.',
          },
          {
            id: 'c',
            label: '10',
            isCorrect: false,
            feedback: 'Incorrect. Remember to square -4 (giving 16), then negate to -16 before adding 2.',
          },
        ],
      },
    },
    {
      id: 'distributive_area',
      title: 'Distributive Law & Area',
      shortLabel: 'Distributive Area',
      tier: 0,
      columnLabel: 'Foundations',
      x: 135,
      y: 235,
      description:
        'Models (a + b)^2 as a partitioned rectangle containing a^2, two equal ab cross-terms, and b^2 rather than squaring terms independently.',
      prerequisites: [],
      sandboxType: 'area-model',
      transferCheck: {
        prompt: 'What is the missing middle term when expanding (y + 5)^2 into y^2 + ___ + 25?',
        options: [
          {
            id: 'a',
            label: '10y',
            isCorrect: true,
            feedback: 'Correct. The two rectangular cross-areas each measure 5y, contributing 2(5y) = 10y.',
          },
          {
            id: 'b',
            label: '5y',
            isCorrect: false,
            feedback: 'Incorrect. That includes only one of the two rectangular cross-areas in the square model.',
          },
          {
            id: 'c',
            label: '0 (no middle term)',
            isCorrect: false,
            feedback: 'Incorrect. Omitting the cross-terms undercounts the square by 2ab = 10y.',
          },
        ],
      },
    },
    {
      id: 'neg_reflection',
      title: 'Order & Reflection Across Zero',
      shortLabel: 'Negative Reflection',
      tier: 0,
      columnLabel: 'Foundations',
      x: 135,
      y: 365,
      description:
        'Recognizes that multiplying or dividing both sides of an inequality by a negative number reflects positions across zero and reverses order.',
      prerequisites: [],
      sandboxType: 'number-line-flip',
      transferCheck: {
        prompt: 'If -3m < 12, which inequality correctly describes m?',
        options: [
          {
            id: 'a',
            label: 'm > -4',
            isCorrect: true,
            feedback: 'Correct. Dividing by -3 reflects both sides across zero, flipping < to >.',
          },
          {
            id: 'b',
            label: 'm < -4',
            isCorrect: false,
            feedback: 'Incorrect. Test m = -5: -3(-5) = 15, which is not less than 12. The sign must flip.',
          },
          {
            id: 'c',
            label: 'm > 4',
            isCorrect: false,
            feedback: 'Incorrect. Dividing +12 by -3 yields -4, not +4.',
          },
        ],
      },
    },

    // Tier 1: Core Mechanics (x = 430)
    {
      id: 'factor_common',
      title: 'Common Factor Extraction',
      shortLabel: 'Common Factoring',
      tier: 1,
      columnLabel: 'Core Mechanics',
      x: 430,
      y: 170,
      description:
        'Divides every term in a sum by a shared factor before cancelling against a denominator.',
      prerequisites: ['distributive_area', 'signed_ops'],
      sandboxType: 'factor-cancel',
      transferCheck: {
        prompt: 'Simplify (3x + 12) / 3 cleanly for all real x.',
        options: [
          {
            id: 'a',
            label: 'x + 4',
            isCorrect: true,
            feedback: 'Correct. Factoring 3(x + 4) divides every additive term by 3 before cancelling.',
          },
          {
            id: 'b',
            label: 'x + 12',
            isCorrect: false,
            feedback: 'Incorrect. Cancelling 3 only from 3x leaves 12 undivided. Test x = 1: (15)/3 = 5, not 13.',
          },
          {
            id: 'c',
            label: '3x + 4',
            isCorrect: false,
            feedback: 'Incorrect. Division must apply to the first term 3x as well as 12.',
          },
        ],
      },
    },
    {
      id: 'linear_ineq',
      title: 'Linear Inequalities',
      shortLabel: 'Linear Inequalities',
      tier: 1,
      columnLabel: 'Core Mechanics',
      x: 430,
      y: 300,
      description:
        'Solves single-variable inequalities consistently across negative scaling and multi-step isolation.',
      prerequisites: ['signed_ops', 'neg_reflection'],
      sandboxType: 'number-line-flip',
      transferCheck: {
        prompt: 'Solve -4x + 2 >= 10 for x.',
        options: [
          {
            id: 'a',
            label: 'x <= -2',
            isCorrect: true,
            feedback: 'Correct. Subtract 2 to get -4x >= 8, then divide by -4 and flip the inequality to x <= -2.',
          },
          {
            id: 'b',
            label: 'x >= -2',
            isCorrect: false,
            feedback: 'Incorrect. Dividing by -4 requires reversing >= to <=.',
          },
          {
            id: 'c',
            label: 'x <= 2',
            isCorrect: false,
            feedback: 'Incorrect. 8 divided by -4 is -2, not +2.',
          },
        ],
      },
    },

    // Tier 2: Target Topics (x = 725)
    {
      id: 'quad_expand',
      title: 'Binomial Expansion',
      shortLabel: 'Binomial Expansion',
      tier: 2,
      columnLabel: 'Target Topics',
      x: 725,
      y: 105,
      description:
        'Expands squared binomials accurately by preserving cross-product terms across distributive multiplication.',
      prerequisites: ['distributive_area', 'factor_common'],
      sandboxType: 'area-model',
      transferCheck: {
        prompt: 'Expand (x + 4)^2 completely.',
        options: [
          {
            id: 'a',
            label: 'x^2 + 8x + 16',
            isCorrect: true,
            feedback: 'Correct. Both 4x cross-areas combine to 8x between x^2 and 16.',
          },
          {
            id: 'b',
            label: 'x^2 + 16',
            isCorrect: false,
            feedback: 'Incorrect. Exponents do not distribute directly over addition.',
          },
          {
            id: 'c',
            label: 'x^2 + 4x + 16',
            isCorrect: false,
            feedback: 'Incorrect. Two 4x cross-terms are produced, not one.',
          },
        ],
      },
    },
    {
      id: 'rational_simplify',
      title: 'Rational Simplification',
      shortLabel: 'Rational Fractions',
      tier: 2,
      columnLabel: 'Target Topics',
      x: 725,
      y: 235,
      description:
        'Cancels only common multiplicative factors across numerators and denominators, avoiding term-wise cancellation.',
      prerequisites: ['factor_common'],
      sandboxType: 'factor-cancel',
      transferCheck: {
        prompt: 'Simplify (5x - 15) / 5 for all real x.',
        options: [
          {
            id: 'a',
            label: 'x - 3',
            isCorrect: true,
            feedback: 'Correct. Factoring 5(x - 3)/5 cleanly cancels the shared factor 5.',
          },
          {
            id: 'b',
            label: 'x - 15',
            isCorrect: false,
            feedback: 'Incorrect. Test x = 4: (20 - 15)/5 = 1, whereas 4 - 15 = -11.',
          },
          {
            id: 'c',
            label: '5x - 3',
            isCorrect: false,
            feedback: 'Incorrect. Both terms in the numerator must be divided by 5.',
          },
        ],
      },
    },
    {
      id: 'func_eval',
      title: 'Function Evaluation & Signs',
      shortLabel: 'Function Evaluation',
      tier: 2,
      columnLabel: 'Target Topics',
      x: 725,
      y: 365,
      description:
        'Substitutes negative inputs safely using parentheses and respects exponent-before-negation precedence.',
      prerequisites: ['linear_ineq', 'signed_ops'],
      sandboxType: 'number-line-flip',
      transferCheck: {
        prompt: 'Given g(x) = -x^2 + 6, compute g(-2).',
        options: [
          {
            id: 'a',
            label: '2',
            isCorrect: true,
            feedback: 'Correct. (-2)^2 = 4, outer negation gives -4, and -4 + 6 = 2.',
          },
          {
            id: 'b',
            label: '10',
            isCorrect: false,
            feedback: 'Incorrect. Do not cancel the outer negative with the input sign before squaring.',
          },
          {
            id: 'c',
            label: '4',
            isCorrect: false,
            feedback: 'Incorrect. Compute -((-2)^2) + 6 = -4 + 6 = 2.',
          },
        ],
      },
    },
  ],
  questions: [
    {
      id: 'alg_q1',
      targetNodeId: 'quad_expand',
      context: 'Quadratic Expressions',
      prompt: 'Expand (x + 3)^2 completely.',
      options: [
        { id: 'a', label: 'x^2 + 6x + 9' },
        {
          id: 'b',
          label: 'x^2 + 9',
          misconception: "Freshman's Dream",
          triggersRootNodeId: 'distributive_area',
          diagnosis: 'Treated (a + b)^2 as a^2 + b^2, dropping the 2ab rectangular cross-area.',
        },
        {
          id: 'c',
          label: 'x^2 + 3x + 9',
          misconception: 'Single Cross-Term Omission',
          triggersRootNodeId: 'distributive_area',
          diagnosis: 'Counted only one 3x cross-term instead of both rectangular regions.',
        },
      ],
      correctOptionId: 'a',
      reasoningOptions: [
        {
          id: 'r1',
          label: 'The square expands (x + 3)(x + 3), producing two equal 3x cross-areas alongside x^2 and 9.',
          isValid: true,
        },
        {
          id: 'r2',
          label: 'Exponents distribute directly over addition, so each term is simply squared independently.',
          isValid: false,
          misconception: "Freshman's Dream",
          triggersRootNodeId: 'distributive_area',
          diagnosis: 'Assumed exponentiation distributes linearly across sums, masking a foundational area-model gap.',
        },
      ],
    },
    {
      id: 'alg_q2',
      targetNodeId: 'rational_simplify',
      context: 'Algebraic Fractions',
      prompt: 'Simplify (2x + 6) / 2 for all real x.',
      options: [
        { id: 'a', label: 'x + 3' },
        {
          id: 'b',
          label: 'x + 6',
          misconception: 'Illegal Term Cancellation',
          triggersRootNodeId: 'factor_common',
          diagnosis: 'Cancelled 2 with one additive term instead of factoring 2 from the full numerator.',
        },
        {
          id: 'c',
          label: '2x + 3',
          misconception: 'Partial Dividend Error',
          triggersRootNodeId: 'factor_common',
          diagnosis: 'Divided the constant term by 2 while leaving the variable term 2x untouched.',
        },
      ],
      correctOptionId: 'a',
      reasoningOptions: [
        {
          id: 'r1',
          label: 'Factor out 2 across the entire numerator to write 2(x + 3)/2, then cancel the shared factor.',
          isValid: true,
        },
        {
          id: 'r2',
          label: 'Cancel the matching 2 in 2x with the denominator 2 directly, leaving +6 unchanged.',
          isValid: false,
          misconception: 'Illegal Term Cancellation',
          triggersRootNodeId: 'factor_common',
          diagnosis: 'Applied factor cancellation to an isolated addend rather than a factored product.',
        },
      ],
    },
    {
      id: 'alg_q3',
      targetNodeId: 'linear_ineq',
      context: 'Inequalities',
      prompt: 'Solve the inequality -2x > 6 for x.',
      options: [
        { id: 'a', label: 'x < -3' },
        {
          id: 'b',
          label: 'x > -3',
          misconception: 'Missing Sign-Flip',
          triggersRootNodeId: 'neg_reflection',
          diagnosis: 'Divided by a negative without reversing the inequality direction across zero.',
        },
        {
          id: 'c',
          label: 'x < 3',
          misconception: 'Sign Drop During Division',
          triggersRootNodeId: 'signed_ops',
          diagnosis: 'Reversed the inequality symbol but dropped the negative sign on 6 / -2.',
        },
      ],
      correctOptionId: 'a',
      reasoningOptions: [
        {
          id: 'r1',
          label: 'Dividing by a negative reflects values across zero, reversing relative order from > to <.',
          isValid: true,
        },
        {
          id: 'r2',
          label: 'Treat the inequality sign like an equals sign and preserve its direction after dividing.',
          isValid: false,
          misconception: 'Missing Sign-Flip',
          triggersRootNodeId: 'neg_reflection',
          diagnosis: 'Equated inequality operations with equality rules, ignoring sign reflection.',
        },
      ],
    },
    {
      id: 'alg_q4',
      targetNodeId: 'func_eval',
      context: 'Function Substitution',
      prompt: 'Given f(x) = -x^2 + 4, evaluate f(-3).',
      options: [
        { id: 'a', label: '-5' },
        {
          id: 'b',
          label: '13',
          misconception: 'Precedence Sign-Absorption',
          triggersRootNodeId: 'signed_ops',
          diagnosis: 'Cancelled two negative signs before applying the exponent, treating -(-3)^2 as +9.',
        },
        {
          id: 'c',
          label: '-2',
          misconception: 'Linear Multiplication Confusion',
          triggersRootNodeId: 'signed_ops',
          diagnosis: 'Evaluated -3^2 as -6 instead of squaring -3 to 9 and negating to -9.',
        },
      ],
      correctOptionId: 'a',
      reasoningOptions: [
        {
          id: 'r1',
          label: 'Square the input first ((-3)^2 = 9), then apply the outer negation to get -9 + 4 = -5.',
          isValid: true,
        },
        {
          id: 'r2',
          label: 'Two negative signs always cancel immediately before applying an exponent.',
          isValid: false,
          misconception: 'Precedence Sign-Absorption',
          triggersRootNodeId: 'signed_ops',
          diagnosis: 'Violated order of operations by cancelling outer negation prior to squaring.',
        },
      ],
    },
  ],
};
