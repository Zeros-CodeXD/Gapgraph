import type {
  CalibrationLabel,
  DagValidationResult,
  DetectedMisconception,
  DiagnosticSummary,
  KnowledgeGraph,
  NodeEvaluation,
  NodeStatus,
  PrescriptionItem,
  QuestionEvaluation,
  StudentResponse,
} from './types';

function clampConfidence(value: number): number {
  if (!Number.isFinite(value)) return 0.5;
  return Math.min(1, Math.max(0, value));
}

export function validateDag(graph: KnowledgeGraph): DagValidationResult {
  const errors: string[] = [];
  const nodeMap = new Map<string, number>();

  for (const node of graph.nodes) {
    if (nodeMap.has(node.id)) {
      errors.push(`Duplicate node ID: ${node.id}`);
    } else {
      nodeMap.set(node.id, 0);
    }
  }

  const byId = new Map(graph.nodes.map((n) => [n.id, n]));

  for (const node of graph.nodes) {
    for (const prereqId of node.prerequisites) {
      if (!byId.has(prereqId)) {
        errors.push(`Dangling prerequisite "${prereqId}" referenced by node "${node.id}"`);
      }
      if (prereqId === node.id) {
        errors.push(`Self-cycle detected on node "${node.id}"`);
      }
    }
  }

  // DFS cycle detection and topological ordering
  const state = new Map<string, 0 | 1 | 2>(); // 0=unvisited, 1=visiting, 2=visited
  const topo: string[] = [];
  let hasCycle = false;

  function dfs(nodeId: string, stack: string[]) {
    const current = state.get(nodeId) ?? 0;
    if (current === 1) {
      hasCycle = true;
      const cycleStart = stack.indexOf(nodeId);
      const cyclePath = [...stack.slice(cycleStart), nodeId].join(' -> ');
      errors.push(`Cycle detected: ${cyclePath}`);
      return;
    }
    if (current === 2) return;

    state.set(nodeId, 1);
    const node = byId.get(nodeId);
    if (node) {
      for (const prereqId of node.prerequisites) {
        if (byId.has(prereqId)) {
          dfs(prereqId, [...stack, nodeId]);
        }
      }
    }
    state.set(nodeId, 2);
    topo.push(nodeId);
  }

  // Visit deterministically by tier then definition order
  const orderedNodes = [...graph.nodes].sort((a, b) => a.tier - b.tier);
  for (const node of orderedNodes) {
    if ((state.get(node.id) ?? 0) === 0) {
      dfs(node.id, []);
    }
  }

  // Verify question references
  const questionIds = new Set<string>();
  for (const q of graph.questions) {
    if (questionIds.has(q.id)) {
      errors.push(`Duplicate question ID: ${q.id}`);
    }
    questionIds.add(q.id);

    if (!byId.has(q.targetNodeId)) {
      errors.push(`Question "${q.id}" targets unknown node "${q.targetNodeId}"`);
    }
    if (!q.options.some((o) => o.id === q.correctOptionId)) {
      errors.push(`Question "${q.id}" correctOptionId "${q.correctOptionId}" not found in options`);
    }
    for (const opt of q.options) {
      if (opt.triggersRootNodeId && !byId.has(opt.triggersRootNodeId)) {
        errors.push(
          `Question "${q.id}" option "${opt.id}" references unknown root node "${opt.triggersRootNodeId}"`,
        );
      }
    }
    for (const reason of q.reasoningOptions) {
      if (reason.triggersRootNodeId && !byId.has(reason.triggersRootNodeId)) {
        errors.push(
          `Question "${q.id}" reasoning "${reason.id}" references unknown root node "${reason.triggersRootNodeId}"`,
        );
      }
    }
  }

  return {
    valid: errors.length === 0 && !hasCycle,
    errors,
    topologicalOrder: hasCycle ? [] : topo,
  };
}

export function getUpstreamIds(graph: KnowledgeGraph, nodeId: string): string[] {
  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const visited = new Set<string>();

  function walk(id: string) {
    const node = byId.get(id);
    if (!node) return;
    for (const prereq of node.prerequisites) {
      if (!visited.has(prereq)) {
        visited.add(prereq);
        walk(prereq);
      }
    }
  }

  walk(nodeId);
  return Array.from(visited);
}

export function getDownstreamIds(graph: KnowledgeGraph, nodeId: string): string[] {
  const dependents = new Map<string, string[]>();
  for (const node of graph.nodes) {
    for (const prereq of node.prerequisites) {
      const list = dependents.get(prereq) ?? [];
      list.push(node.id);
      dependents.set(prereq, list);
    }
  }

  const visited = new Set<string>();
  function walk(id: string) {
    for (const next of dependents.get(id) ?? []) {
      if (!visited.has(next)) {
        visited.add(next);
        walk(next);
      }
    }
  }

  walk(nodeId);
  return Array.from(visited);
}

export function evaluateDiagnostic(
  graph: KnowledgeGraph,
  responses: StudentResponse[],
  repairedNodeIds: string[] = [],
): DiagnosticSummary {
  const validation = validateDag(graph);
  const topologicalOrder =
    validation.topologicalOrder.length === graph.nodes.length
      ? validation.topologicalOrder
      : graph.nodes.map((n) => n.id);

  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const repairedSet = new Set(repairedNodeIds.filter((id) => byId.has(id)));
  const responseByQ = new Map<string, StudentResponse>();
  for (const resp of responses) {
    responseByQ.set(resp.questionId, resp);
  }

  // Initialize node evaluations
  const nodeEvaluations: Record<string, NodeEvaluation> = {};
  for (const node of graph.nodes) {
    nodeEvaluations[node.id] = {
      nodeId: node.id,
      status: repairedSet.has(node.id) ? 'mastered' : 'untested',
      wasRepaired: repairedSet.has(node.id),
      illusionDetected: false,
      lowConfidence: false,
      diagnosis: repairedSet.has(node.id)
        ? 'Verified through visual sandbox and transfer check.'
        : 'Not yet tested in the active diagnostic.',
      misconceptions: [],
      blockedBy: [],
      upstreamIds: getUpstreamIds(graph, node.id),
      downstreamIds: getDownstreamIds(graph, node.id),
    };
  }

  const questionEvaluations: QuestionEvaluation[] = [];
  let traditionalCorrect = 0;
  let trueMasteredCount = 0;
  let brierSum = 0;
  let signedErrorSum = 0;

  for (const q of graph.questions) {
    const r = responseByQ.get(q.id);
    if (!r) continue;

    const confidence = clampConfidence(r.confidence);
    const selectedOpt = q.options.find((o) => o.id === r.selectedOptionId);
    const selectedReason = q.reasoningOptions.find((o) => o.id === r.selectedReasoningId);
    if (!selectedOpt || !selectedReason) continue;

    const isAnswerCorrect = selectedOpt.id === q.correctOptionId;
    const isReasoningValid = selectedReason.isValid;
    const isConfident = confidence >= 0.6;
    const conceptualSuccess = isAnswerCorrect && isReasoningValid;

    const triggeredRootNodeIds: string[] = [];

    if (!isAnswerCorrect && selectedOpt.triggersRootNodeId) {
      const rootId = selectedOpt.triggersRootNodeId;
      triggeredRootNodeIds.push(rootId);
      const misc: DetectedMisconception = {
        misconception: selectedOpt.misconception ?? 'Procedural error',
        detail: selectedOpt.diagnosis ?? selectedOpt.label,
        questionId: q.id,
        sourceNodeId: q.targetNodeId,
        maskedByCorrectAnswer: false,
        resolved: repairedSet.has(rootId),
      };
      nodeEvaluations[rootId].misconceptions.push(misc);
    }

    if (!isReasoningValid && selectedReason.triggersRootNodeId) {
      const rootId = selectedReason.triggersRootNodeId;
      if (!triggeredRootNodeIds.includes(rootId)) {
        triggeredRootNodeIds.push(rootId);
      }
      const alreadySame = nodeEvaluations[rootId].misconceptions.some(
        (m) => m.questionId === q.id && m.misconception === selectedReason.misconception,
      );
      if (!alreadySame) {
        const misc: DetectedMisconception = {
          misconception: selectedReason.misconception ?? 'Flawed reasoning',
          detail: selectedReason.diagnosis ?? selectedReason.label,
          questionId: q.id,
          sourceNodeId: q.targetNodeId,
          maskedByCorrectAnswer: isAnswerCorrect,
          resolved: repairedSet.has(rootId),
        };
        nodeEvaluations[rootId].misconceptions.push(misc);
      }
    }

    const allTriggeredRepaired =
      triggeredRootNodeIds.length > 0 &&
      triggeredRootNodeIds.every((id) => repairedSet.has(id));

    const targetRepaired = repairedSet.has(q.targetNodeId);
    const isHealed = targetRepaired || (allTriggeredRepaired && isAnswerCorrect);
    const isTrulyMastered = (conceptualSuccess && isConfident) || isHealed;

    if (isAnswerCorrect) traditionalCorrect += 1;
    if (isTrulyMastered) trueMasteredCount += 1;

    // Brier score reflects original metacognitive calibration before post-hoc repair
    const outcome = conceptualSuccess ? 1 : 0;
    const error = confidence - outcome;
    brierSum += error * error;
    signedErrorSum += error;

    questionEvaluations.push({
      questionId: q.id,
      targetNodeId: q.targetNodeId,
      isAnswerCorrect,
      isReasoningValid,
      isConfident,
      isTrulyMastered,
      isHealed,
      confidence,
      triggeredRootNodeIds,
    });

    // Apply target node status (if not already overridden by a direct repair or active root gap on itself)
    const targetEval = nodeEvaluations[q.targetNodeId];
    if (targetRepaired) {
      targetEval.status = 'mastered';
      targetEval.wasRepaired = true;
      targetEval.diagnosis = 'Verified through visual sandbox and transfer check.';
    } else if (isHealed) {
      targetEval.status = 'mastered';
      targetEval.wasRepaired = true;
      targetEval.diagnosis =
        'Correct target answer restored after repairing the underlying prerequisite gap.';
    } else if (conceptualSuccess && isConfident) {
      if (targetEval.status !== 'root_gap') {
        targetEval.status = 'mastered';
        targetEval.diagnosis =
          'Correct answer backed by valid causal reasoning and calibrated confidence.';
      }
    } else if (isAnswerCorrect && !isReasoningValid) {
      targetEval.status = 'fragile';
      targetEval.illusionDetected = true;
      targetEval.diagnosis =
        'Illusion of competence: correct final answer masked a flawed underlying principle.';
    } else if (isAnswerCorrect && !isConfident) {
      targetEval.status = 'fragile';
      targetEval.lowConfidence = true;
      targetEval.diagnosis =
        'Fragile mastery: answer and reasoning were valid, but confidence fell below 60%.';
    } else {
      // Incorrect answer
      if (allTriggeredRepaired) {
        targetEval.status = 'fragile';
        targetEval.diagnosis =
          'Prerequisite repaired. Complete the transfer check on this target concept to confirm transfer.';
      } else {
        targetEval.status = 'blocked';
        const rootNames = triggeredRootNodeIds
          .filter((id) => !repairedSet.has(id))
          .map((id) => byId.get(id)?.title ?? id);
        targetEval.diagnosis =
          rootNames.length > 0
            ? `Incorrect response traced back to prerequisite gap: ${rootNames.join(', ')}.`
            : 'Incorrect response detected; review prerequisite foundations.';
      }
    }
  }

  // Flag active root_gap nodes from unresolved misconceptions
  const activeRootGapIds: string[] = [];
  for (const node of graph.nodes) {
    const evalItem = nodeEvaluations[node.id];
    const hasUnresolved = evalItem.misconceptions.some((m) => !m.resolved);
    if (hasUnresolved && !repairedSet.has(node.id)) {
      evalItem.status = 'root_gap';
      activeRootGapIds.push(node.id);
      const maskedCount = evalItem.misconceptions.filter(
        (m) => !m.resolved && m.maskedByCorrectAnswer,
      ).length;
      const topMisc = evalItem.misconceptions.find((m) => !m.resolved);
      evalItem.diagnosis =
        maskedCount > 0
          ? `Root prerequisite gap (${topMisc?.misconception ?? 'misconception'}) — masked by a correct answer downstream.`
          : `Root prerequisite gap detected: ${topMisc?.misconception ?? 'conceptual misconception'}.`;
    } else if (evalItem.misconceptions.length > 0 && repairedSet.has(node.id)) {
      evalItem.status = 'mastered';
      evalItem.wasRepaired = true;
      evalItem.diagnosis =
        'Root gap repaired via interactive visual sandbox and verified transfer check.';
    }
  }

  // Forward downstream propagation from active root gaps
  for (const rootId of activeRootGapIds) {
    const rootNode = byId.get(rootId);
    const downstreamIds = getDownstreamIds(graph, rootId);
    for (const downId of downstreamIds) {
      const downEval = nodeEvaluations[downId];
      if (!downEval.blockedBy.includes(rootId)) {
        downEval.blockedBy.push(rootId);
      }
      if (downId === rootId || repairedSet.has(downId) || downEval.status === 'root_gap') {
        continue;
      }
      if (downEval.status === 'mastered') {
        downEval.status = 'fragile';
        downEval.diagnosis = `Downgraded to fragile because upstream prerequisite "${rootNode?.title ?? rootId}" has an active gap.`;
      } else if (downEval.status === 'untested') {
        downEval.status = 'blocked';
        downEval.diagnosis = `Blocked downstream until prerequisite "${rootNode?.title ?? rootId}" is repaired.`;
      }
    }
  }

  const answeredCount = questionEvaluations.length;
  const traditionalScore =
    answeredCount === 0 ? 0 : Math.round((traditionalCorrect / answeredCount) * 100);
  const trueMastery =
    answeredCount === 0 ? 0 : Math.round((trueMasteredCount / answeredCount) * 100);
  const illusionGap = Math.max(0, traditionalScore - trueMastery);

  const brierScore =
    answeredCount === 0 ? 0 : Number((brierSum / answeredCount).toFixed(3));
  const meanConfidenceError =
    answeredCount === 0 ? 0 : Number((signedErrorSum / answeredCount).toFixed(3));

  let calibrationLabel: CalibrationLabel = 'Not Yet Assessed';
  if (answeredCount > 0) {
    if (brierScore <= 0.18) {
      calibrationLabel = 'Well Calibrated';
    } else if (meanConfidenceError >= 0.1) {
      calibrationLabel = 'Overconfident (Illusion Risk)';
    } else if (meanConfidenceError <= -0.1) {
      calibrationLabel = 'Underconfident (Low Trust)';
    } else {
      calibrationLabel = 'Overconfident (Illusion Risk)';
    }
  }

  // Counts
  let rootGapCount = 0;
  let fragileCount = 0;
  let blockedCount = 0;
  let masteredCount = 0;
  let repairedCount = 0;
  for (const node of graph.nodes) {
    const st: NodeStatus = nodeEvaluations[node.id].status;
    if (st === 'root_gap') rootGapCount += 1;
    else if (st === 'fragile') fragileCount += 1;
    else if (st === 'blocked') blockedCount += 1;
    else if (st === 'mastered') masteredCount += 1;
    if (nodeEvaluations[node.id].wasRepaired) repairedCount += 1;
  }

  // Topologically ordered study prescription
  const prescription: PrescriptionItem[] = [];
  const tierSort = (ids: string[], targetStatus: NodeStatus) =>
    ids.filter((id) => nodeEvaluations[id].status === targetStatus);

  for (const id of tierSort(topologicalOrder, 'root_gap')) {
    const node = byId.get(id)!;
    prescription.push({
      nodeId: id,
      title: node.title,
      tier: node.tier,
      status: 'root_gap',
      priority: 'Fix First (Root Gap)',
      reason: nodeEvaluations[id].diagnosis,
    });
  }
  for (const id of tierSort(topologicalOrder, 'fragile')) {
    const node = byId.get(id)!;
    prescription.push({
      nodeId: id,
      title: node.title,
      tier: node.tier,
      status: 'fragile',
      priority: 'Verify Understanding',
      reason: nodeEvaluations[id].diagnosis,
    });
  }
  for (const id of tierSort(topologicalOrder, 'blocked')) {
    const node = byId.get(id)!;
    prescription.push({
      nodeId: id,
      title: node.title,
      tier: node.tier,
      status: 'blocked',
      priority: 'Unblocks After Prerequisite',
      reason: nodeEvaluations[id].diagnosis,
    });
  }

  return {
    graphId: graph.id,
    totalQuestions: graph.questions.length,
    answeredCount,
    traditionalCorrect,
    trueMasteredCount,
    traditionalScore,
    trueMastery,
    illusionGap,
    brierScore,
    meanConfidenceError,
    calibrationLabel,
    rootGapCount,
    fragileCount,
    blockedCount,
    masteredCount,
    repairedCount,
    nodeEvaluations,
    questionEvaluations,
    prescription,
    topologicalOrder,
  };
}
