import type { KnowledgeGraph, SubjectId } from '../engine/types';
import { algebraGraph } from './algebraGraph';
import { physicsGraph } from './physicsGraph';

export const graphs: Record<SubjectId, KnowledgeGraph> = {
  algebra: algebraGraph,
  physics: physicsGraph,
};

export { algebraGraph, physicsGraph };
export { demoPersonas } from './demoPersonas';
