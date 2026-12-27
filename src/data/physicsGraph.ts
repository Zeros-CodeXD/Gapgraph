import type { KnowledgeGraph } from '../engine/types';

export const physicsGraph: KnowledgeGraph = {
  id: 'physics',
  title: 'Physics: Motion & Forces',
  subtitle: 'Diagnostic trace across vector signs, graph slopes, net force, and 1D kinematics.',
  nodes: [
    // Tier 0: Foundations (x = 135)
    {
      id: 'vector_signs',
      title: 'Directional Sign Conventions',
      shortLabel: 'Vector Signs',
      tier: 0,
      columnLabel: 'Foundations',
      x: 135,
      y: 105,
      description:
        'Interprets positive and negative signs strictly as directions along a chosen axis rather than speed increasing or decreasing.',
      prerequisites: [],
      sandboxType: 'motion-graph',
      motionMode: 'braking',
      transferCheck: {
        prompt: 'A runner moves left (-x direction) while slowing down. What is the sign of her acceleration?',
        options: [
          {
            id: 'a',
            label: 'Positive (+a)',
            isCorrect: true,
            feedback: 'Correct. Because motion is in -x and speed is decreasing, acceleration points opposite to velocity (+x).',
          },
          {
            id: 'b',
            label: 'Negative (-a)',
            isCorrect: false,
            feedback: 'Incorrect. Negative acceleration paired with negative velocity would speed her up further left.',
          },
          {
            id: 'c',
            label: 'Zero (a = 0)',
            isCorrect: false,
            feedback: 'Incorrect. Any change in speed requires nonzero acceleration.',
          },
        ],
      },
    },
    {
      id: 'slope_rate',
      title: 'Slope as Rate of Change',
      shortLabel: 'Slope & Rate',
      tier: 0,
      columnLabel: 'Foundations',
      x: 135,
      y: 235,
      description:
        'Reads the steepness (dx/dt) of a position-time graph as velocity rather than height or duration.',
      prerequisites: [],
      sandboxType: 'motion-graph',
      motionMode: 'slope',
      transferCheck: {
        prompt: 'On a position-time graph, Runner P has constant slope 6 m/s and Runner Q has constant slope 2 m/s. Which statement holds?',
        options: [
          {
            id: 'a',
            label: 'Runner P travels three times as fast as Runner Q.',
            isCorrect: true,
            feedback: 'Correct. Velocity equals the slope dx/dt, so 6 / 2 = 3.',
          },
          {
            id: 'b',
            label: 'Both travel at equal speed because both lines are straight.',
            isCorrect: false,
            feedback: 'Incorrect. Straight lines indicate constant velocity, not identical velocity.',
          },
          {
            id: 'c',
            label: 'Runner Q travels faster because the line lies flatter.',
            isCorrect: false,
            feedback: 'Incorrect. A flatter position-time line covers fewer meters per second.',
          },
        ],
      },
    },
    {
      id: 'net_force',
      title: 'Net Force & Equilibrium',
      shortLabel: 'Net Force',
      tier: 0,
      columnLabel: 'Foundations',
      x: 135,
      y: 365,
      description:
        'Distinguishes between sustaining motion (requires 0 N net force) and changing motion (requires nonzero net force).',
      prerequisites: [],
      sandboxType: 'motion-graph',
      motionMode: 'equilibrium',
      transferCheck: {
        prompt: 'A drone hovers steadily in midair while resisting gravity. What is the net vertical force on the drone?',
        options: [
          {
            id: 'a',
            label: '0 N (thrust balances weight)',
            isCorrect: true,
            feedback: 'Correct. Constant velocity (including v = 0 hovering) requires balanced forces summing to 0 N.',
          },
          {
            id: 'b',
            label: 'Equal to the upward thrust alone',
            isCorrect: false,
            feedback: 'Incorrect. Upward thrust cancels downward gravity, leaving zero net force.',
          },
          {
            id: 'c',
            label: 'Downward force greater than thrust',
            isCorrect: false,
            feedback: 'Incorrect. A net downward force would accelerate the drone downward.',
          },
        ],
      },
    },

    // Tier 1: Core Mechanics (x = 430)
    {
      id: 'vel_vs_acc',
      title: 'Velocity vs. Acceleration',
      shortLabel: 'Velocity vs. Accel.',
      tier: 1,
      columnLabel: 'Core Mechanics',
      x: 430,
      y: 170,
      description:
        'Separates instantaneous velocity (where speed points now) from acceleration (how velocity is changing over the next instant).',
      prerequisites: ['vector_signs', 'slope_rate'],
      sandboxType: 'motion-graph',
      motionMode: 'apex',
      transferCheck: {
        prompt: 'A coin drops straight from rest. Immediately after release, when v = 0 m/s, what is its acceleration?',
        options: [
          {
            id: 'a',
            label: '-9.8 m/s^2 downward',
            isCorrect: true,
            feedback: 'Correct. Gravity acts instantly upon release even though velocity starts at 0 m/s.',
          },
          {
            id: 'b',
            label: '0 m/s^2 until it starts moving',
            isCorrect: false,
            feedback: 'Incorrect. If acceleration were zero while v = 0, the coin would remain suspended forever.',
          },
          {
            id: 'c',
            label: '+9.8 m/s^2 upward',
            isCorrect: false,
            feedback: 'Incorrect. With upward defined as positive, downward gravity produces negative acceleration.',
          },
        ],
      },
    },
    {
      id: 'free_body',
      title: 'Free-Body Force Balance',
      shortLabel: 'Free-Body Balance',
      tier: 1,
      columnLabel: 'Core Mechanics',
      x: 430,
      y: 300,
      description:
        'Sums vector force components accurately along each axis without inventing phantom forces in the direction of motion.',
      prerequisites: ['vector_signs', 'net_force'],
      sandboxType: 'motion-graph',
      motionMode: 'equilibrium',
      transferCheck: {
        prompt: 'A crate slides rightward at constant speed with a 15 N rightward push. What is the magnitude of kinetic friction?',
        options: [
          {
            id: 'a',
            label: '15 N to the left',
            isCorrect: true,
            feedback: 'Correct. Constant velocity means zero acceleration, so friction balances the push exactly.',
          },
          {
            id: 'b',
            label: 'Less than 15 N to the left',
            isCorrect: false,
            feedback: 'Incorrect. A weaker opposing force would leave a net rightward push and accelerate the crate.',
          },
          {
            id: 'c',
            label: '0 N because the crate is moving',
            isCorrect: false,
            feedback: 'Incorrect. Motion continues at constant speed only when opposing forces balance out.',
          },
        ],
      },
    },

    // Tier 2: Target Topics (x = 725)
    {
      id: 'kinematics_1d',
      title: '1D Braking & Direction',
      shortLabel: '1D Braking',
      tier: 2,
      columnLabel: 'Target Topics',
      x: 725,
      y: 105,
      description:
        'Predicts velocity-acceleration sign relationships when an object speeds up, slows down, or reverses direction along a line.',
      prerequisites: ['vel_vs_acc'],
      sandboxType: 'motion-graph',
      motionMode: 'braking',
      transferCheck: {
        prompt: 'A train travels east (+x) at 20 m/s and applies brakes to slow to 10 m/s. Which description is accurate?',
        options: [
          {
            id: 'a',
            label: 'Positive velocity, negative acceleration',
            isCorrect: true,
            feedback: 'Correct. Moving east keeps v > 0 while losing speed requires a < 0.',
          },
          {
            id: 'b',
            label: 'Negative velocity, negative acceleration',
            isCorrect: false,
            feedback: 'Incorrect. The train is still heading east (+x) while slowing down.',
          },
          {
            id: 'c',
            label: 'Positive velocity, positive acceleration',
            isCorrect: false,
            feedback: 'Incorrect. Matching positive signs would increase speed above 20 m/s.',
          },
        ],
      },
    },
    {
      id: 'newton_second',
      title: "Newton's Second Law",
      shortLabel: 'Newton Second Law',
      tier: 2,
      columnLabel: 'Target Topics',
      x: 725,
      y: 235,
      description:
        'Applies F_net = m * a to connect net force directly to acceleration rather than to velocity or mass myths.',
      prerequisites: ['free_body', 'vel_vs_acc'],
      sandboxType: 'motion-graph',
      motionMode: 'equilibrium',
      transferCheck: {
        prompt: 'A spacecraft coasts in deep space far from gravity at +120 m/s. What net force keeps it moving at +120 m/s?',
        options: [
          {
            id: 'a',
            label: '0 N',
            isCorrect: true,
            feedback: 'Correct. With zero net force, inertia maintains constant velocity indefinitely.',
          },
          {
            id: 'b',
            label: 'A small continuous forward thrust',
            isCorrect: false,
            feedback: 'Incorrect. Any forward net force would cause continuous acceleration, not steady speed.',
          },
          {
            id: 'c',
            label: '120 N multiplied by the spacecraft mass',
            isCorrect: false,
            feedback: 'Incorrect. F_net equals m * a, not m * v.',
          },
        ],
      },
    },
    {
      id: 'projectile_peak',
      title: 'Vertical Toss Apex',
      shortLabel: 'Projectile Apex',
      tier: 2,
      columnLabel: 'Target Topics',
      x: 725,
      y: 365,
      description:
        'Identifies that instantaneous rest at the top of a vertical toss leaves gravitational acceleration unchanged at -9.8 m/s^2.',
      prerequisites: ['vel_vs_acc', 'net_force'],
      sandboxType: 'motion-graph',
      motionMode: 'apex',
      transferCheck: {
        prompt: 'At the peak of a vertical ball toss (upward = +), how does gravitational force compare to mid-ascent?',
        options: [
          {
            id: 'a',
            label: 'Unchanged downward, producing a = -9.8 m/s^2',
            isCorrect: true,
            feedback: 'Correct. Gravity acts steadily throughout ascent, apex, and descent.',
          },
          {
            id: 'b',
            label: 'Temporarily zero because the ball stops moving',
            isCorrect: false,
            feedback: 'Incorrect. Zero velocity never turns off gravity.',
          },
          {
            id: 'c',
            label: 'Points upward right before reversing',
            isCorrect: false,
            feedback: 'Incorrect. Weight always points downward toward Earth.',
          },
        ],
      },
    },
  ],
  questions: [
    {
      id: 'phy_q1',
      targetNodeId: 'projectile_peak',
      context: 'Vertical Free Fall',
      prompt:
        'A ball is thrown straight upward (upward = +). At the exact peak of its flight, what are its velocity (v) and acceleration (a)?',
      options: [
        { id: 'a', label: 'v = 0 m/s, a = -9.8 m/s^2' },
        {
          id: 'b',
          label: 'v = 0 m/s, a = 0 m/s^2',
          misconception: 'Zero Velocity = Zero Acceleration',
          triggersRootNodeId: 'vel_vs_acc',
          diagnosis: 'Collapsed velocity and acceleration together at the instant of turning around.',
        },
        {
          id: 'c',
          label: 'v = 0 m/s, a = +9.8 m/s^2',
          misconception: 'Inverted Gravity Sign',
          triggersRootNodeId: 'vector_signs',
          diagnosis: 'Assigned upward positive sign to downward gravitational acceleration.',
        },
      ],
      correctOptionId: 'a',
      reasoningOptions: [
        {
          id: 'r1',
          label: 'Velocity momentarily passes through zero while reversing direction, yet gravity pulls steadily downward.',
          isValid: true,
        },
        {
          id: 'r2',
          label: 'When an object stops for an instant, zero velocity forces acceleration and net force to zero as well.',
          isValid: false,
          misconception: 'Zero Velocity = Zero Acceleration',
          triggersRootNodeId: 'vel_vs_acc',
          diagnosis: 'Conflated instantaneous rest (v = 0) with zero rate of change (a = 0).',
        },
      ],
    },
    {
      id: 'phy_q2',
      targetNodeId: 'kinematics_1d',
      context: 'Sign Conventions',
      prompt:
        'A cart rolls to the right (+x) and slows down steadily until stopping. What is the sign of its acceleration?',
      options: [
        { id: 'a', label: 'Negative (-a)' },
        {
          id: 'b',
          label: 'Positive (+a), because it still moves right',
          misconception: 'Negative Acceleration = Backward Motion',
          triggersRootNodeId: 'vector_signs',
          diagnosis: 'Assumed acceleration sign must match travel direction instead of velocity change.',
        },
        {
          id: 'c',
          label: 'Zero, since speed decreases evenly',
          misconception: 'Steady Change Read as Zero Rate',
          triggersRootNodeId: 'slope_rate',
          diagnosis: 'Confused constant rate of slowing down with zero acceleration.',
        },
      ],
      correctOptionId: 'a',
      reasoningOptions: [
        {
          id: 'r1',
          label: 'Acceleration opposes velocity whenever speed decreases, giving a < 0 while moving in +x.',
          isValid: true,
        },
        {
          id: 'r2',
          label: 'Negative acceleration only happens once an object begins moving backward.',
          isValid: false,
          misconception: 'Negative Acceleration = Backward Motion',
          triggersRootNodeId: 'vector_signs',
          diagnosis: 'Treated acceleration sign as identical to direction of position or velocity.',
        },
      ],
    },
    {
      id: 'phy_q3',
      targetNodeId: 'newton_second',
      context: 'Force & Motion',
      prompt:
        'A puck glides across ice at a constant velocity of +5 m/s in a straight line. What is the net horizontal force on it?',
      options: [
        { id: 'a', label: '0 N' },
        {
          id: 'b',
          label: 'A constant forward force matching its motion',
          misconception: 'Heavier Falls Faster / Force Impetus Myth',
          triggersRootNodeId: 'net_force',
          diagnosis: 'Assumed sustained velocity requires an ongoing net force rather than equilibrium.',
        },
        {
          id: 'c',
          label: 'A small negative force keeping speed steady',
          misconception: 'Equilibrium Sign Confusion',
          triggersRootNodeId: 'free_body',
          diagnosis: 'Applied an unbalanced opposing force to describe constant-velocity motion.',
        },
      ],
      correctOptionId: 'a',
      reasoningOptions: [
        {
          id: 'r1',
          label: 'Constant velocity means a = 0; by F_net = ma, horizontal forces sum to exactly 0 N.',
          isValid: true,
        },
        {
          id: 'r2',
          label: 'Any sustained motion requires a continuous forward push to stop the object from halting.',
          isValid: false,
          misconception: 'Heavier Falls Faster / Force Impetus Myth',
          triggersRootNodeId: 'net_force',
          diagnosis: 'Conflated inertia (constant velocity) with force-driven motion.',
        },
      ],
    },
    {
      id: 'phy_q4',
      targetNodeId: 'vel_vs_acc',
      context: 'Position-Time Graphs',
      prompt:
        'On a position-time graph, Track A is a straight line with slope 4 m/s and Track B has slope 1 m/s. Which moves faster?',
      options: [
        { id: 'a', label: 'Track A, because steeper slope equals greater velocity' },
        {
          id: 'b',
          label: 'Track B, because lower slope lasts longer',
          misconception: 'Slope-Duration Reversal',
          triggersRootNodeId: 'slope_rate',
          diagnosis: 'Inverted slope magnitude when reading rate of change from a graph.',
        },
        {
          id: 'c',
          label: 'Both move at equal speed since both lines are straight',
          misconception: 'Linearity Equals Equal Rate Myth',
          triggersRootNodeId: 'slope_rate',
          diagnosis: 'Treated straightness (constant speed) as implying identical speed.',
        },
      ],
      correctOptionId: 'a',
      reasoningOptions: [
        {
          id: 'r1',
          label: 'Velocity equals the derivative dx/dt, so the steeper line covers more meters per second.',
          isValid: true,
        },
        {
          id: 'r2',
          label: 'Straight lines always denote steady standard motion with the same rate.',
          isValid: false,
          misconception: 'Slope-Rate Confusion',
          triggersRootNodeId: 'slope_rate',
          diagnosis: 'Ignored slope magnitude as the quantitative measure of velocity.',
        },
      ],
    },
  ],
};
