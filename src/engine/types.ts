export type SubjectId = 'algebra' | 'physics';

export type NodeStatus =
  | 'mastered'
  | 'fragile'
  | 'root_gap'
  | 'blocked'
  | 'untested';

export type SandboxType =
  | 'area-model'
  | 'number-line-flip'
  | 'factor-cancel'
  | 'motion-graph';

export type MotionMode = 'apex' | 'braking' | 'equilibrium' | 'slope';

export interface TransferCheck {
  prompt: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
}

export interface ConceptNode {
  id: string;
  title: string;
  shortLabel: string;
  tier: 0 | 1 | 2;
  columnLabel: string;
  x: number;
  y: number;
  description: string;
  prerequisites: string[];
  sandboxType: SandboxType;
  motionMode?: MotionMode;
  transferCheck: TransferCheck;
}

export interface AnswerOption {
  id: string;
  label: string;
  misconception?: string;
  triggersRootNodeId?: string;
  diagnosis?: string;
}

export interface ReasoningOption {
  id: string;
  label: string;
  isValid: boolean;
  misconception?: string;
  triggersRootNodeId?: string;
  diagnosis?: string;
}

export interface DiagnosticQuestion {
  id: string;
  targetNodeId: string;
  prompt: string;
  context?: string;
  options: AnswerOption[];
  correctOptionId: string;
  reasoningOptions: ReasoningOption[];
}

export interface KnowledgeGraph {
  id: SubjectId;
  title: string;
  subtitle: string;
  nodes: ConceptNode[];
  questions: DiagnosticQuestion[];
}

export interface StudentResponse {
  questionId: string;
  selectedOptionId: string;
  selectedReasoningId: string;
  confidence: number; // 0.2 to 1.0
}

export interface DetectedMisconception {
  misconception: string;
  detail: string;
  questionId: string;
  sourceNodeId: string;
  maskedByCorrectAnswer: boolean;
  resolved: boolean;
}

export interface NodeEvaluation {
  nodeId: string;
  status: NodeStatus;
  wasRepaired: boolean;
  illusionDetected: boolean;
  lowConfidence: boolean;
  diagnosis: string;
  misconceptions: DetectedMisconception[];
  blockedBy: string[];
  upstreamIds: string[];
  downstreamIds: string[];
}

export type CalibrationLabel =
  | 'Well Calibrated'
  | 'Overconfident (Illusion Risk)'
  | 'Underconfident (Low Trust)'
  | 'Not Yet Assessed';

export interface QuestionEvaluation {
  questionId: string;
  targetNodeId: string;
  isAnswerCorrect: boolean;
  isReasoningValid: boolean;
  isConfident: boolean;
  isTrulyMastered: boolean;
  isHealed: boolean;
  confidence: number;
  triggeredRootNodeIds: string[];
}

export interface PrescriptionItem {
  nodeId: string;
  title: string;
  tier: 0 | 1 | 2;
  status: NodeStatus;
  priority: 'Fix First (Root Gap)' | 'Verify Understanding' | 'Unblocks After Prerequisite';
  reason: string;
}

export interface DiagnosticSummary {
  graphId: SubjectId;
  totalQuestions: number;
  answeredCount: number;
  traditionalCorrect: number;
  trueMasteredCount: number;
  traditionalScore: number;
  trueMastery: number;
  illusionGap: number;
  brierScore: number;
  meanConfidenceError: number;
  calibrationLabel: CalibrationLabel;
  rootGapCount: number;
  fragileCount: number;
  blockedCount: number;
  masteredCount: number;
  repairedCount: number;
  nodeEvaluations: Record<string, NodeEvaluation>;
  questionEvaluations: QuestionEvaluation[];
  prescription: PrescriptionItem[];
  topologicalOrder: string[];
}

export interface DagValidationResult {
  valid: boolean;
  errors: string[];
  topologicalOrder: string[];
}

export interface SharedSessionState {
  v: 1;
  subjectId: SubjectId;
  responses: StudentResponse[];
  repairedNodeIds: string[];
}

export interface DemoPersona {
  id: string;
  label: string;
  description: string;
  subjectId: SubjectId;
  responses: StudentResponse[];
  repairedNodeIds: string[];
}
