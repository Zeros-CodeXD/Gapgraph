import React from 'react';
import type {
  ConceptNode,
  DiagnosticSummary,
  KnowledgeGraph,
  NodeStatus,
} from '../engine/types';
import {
  IconAlertTriangle,
  IconArrowRight,
  IconCheck,
  IconLock,
  IconSliders,
  IconXCircle,
} from './Icons';

interface PrerequisiteGraphProps {
  graph: KnowledgeGraph;
  summary: DiagnosticSummary;
  selectedNodeId: string;
  onSelectNode: (nodeId: string) => void;
  onOpenRepairLab: (nodeId: string) => void;
}

const NODE_W = 190;
const NODE_H = 74;

const STATUS_STYLE: Record<
  NodeStatus,
  { stroke: string; fill: string; badgeText: string; badgeBg: string; label: string }
> = {
  mastered: {
    stroke: '#15803d',
    fill: '#eefaf2',
    badgeText: 'text-mastered',
    badgeBg: 'bg-mastered-bg border-mastered/30',
    label: 'MASTERED',
  },
  fragile: {
    stroke: '#b45309',
    fill: '#fef7e6',
    badgeText: 'text-fragile',
    badgeBg: 'bg-fragile-bg border-fragile/30',
    label: 'FRAGILE',
  },
  root_gap: {
    stroke: '#b91c1c',
    fill: '#fef2f2',
    badgeText: 'text-gap',
    badgeBg: 'bg-gap-bg border-gap/35',
    label: 'ROOT GAP',
  },
  blocked: {
    stroke: '#64748b',
    fill: '#f1f5f9',
    badgeText: 'text-blocked',
    badgeBg: 'bg-blocked-bg border-blocked/30',
    label: 'BLOCKED',
  },
  untested: {
    stroke: '#94a3b8',
    fill: '#ffffff',
    badgeText: 'text-muted',
    badgeBg: 'bg-card border-line',
    label: 'UNTESTED',
  },
};

function renderStatusIcon(status: NodeStatus) {
  switch (status) {
    case 'mastered':
      return <IconCheck className="w-3.5 h-3.5" />;
    case 'fragile':
      return <IconAlertTriangle className="w-3.5 h-3.5" />;
    case 'root_gap':
      return <IconXCircle className="w-3.5 h-3.5" />;
    case 'blocked':
      return <IconLock className="w-3.5 h-3.5" />;
    default:
      return null;
  }
}

export const PrerequisiteGraph: React.FC<PrerequisiteGraphProps> = ({
  graph,
  summary,
  selectedNodeId,
  onSelectNode,
  onOpenRepairLab,
}) => {
  const byId = new Map<string, ConceptNode>(graph.nodes.map((n) => [n.id, n]));
  const activeNode = byId.get(selectedNodeId) ?? graph.nodes[0];
  const activeEval = summary.nodeEvaluations[activeNode.id];

  const highlightedIds = new Set<string>([
    activeNode.id,
    ...activeEval.upstreamIds,
    ...activeEval.downstreamIds,
  ]);

  const edges: Array<{ from: ConceptNode; to: ConceptNode; key: string }> = [];
  for (const target of graph.nodes) {
    for (const prereqId of target.prerequisites) {
      const source = byId.get(prereqId);
      if (source) {
        edges.push({ from: source, to: target, key: `${source.id}->${target.id}` });
      }
    }
  }

  const needsRepair =
    activeEval.status === 'root_gap' ||
    activeEval.status === 'fragile' ||
    activeEval.status === 'blocked';

  return (
    <section className="space-y-4">
      {/* Compact Metric Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-card border border-line rounded-lg px-4 py-3">
          <p className="text-[11px] font-mono uppercase tracking-wider text-muted">
            Traditional Grade
          </p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-0.5">
            {summary.traditionalScore}%
          </p>
        </div>
        <div className="bg-card border border-line rounded-lg px-4 py-3">
          <p className="text-[11px] font-mono uppercase tracking-wider text-muted">
            True Mastery
          </p>
          <p
            className={`font-mono tabular-nums text-2xl font-semibold mt-0.5 ${
              summary.trueMastery >= 75
                ? 'text-mastered'
                : summary.trueMastery >= 50
                  ? 'text-fragile'
                  : 'text-gap'
            }`}
          >
            {summary.trueMastery}%
          </p>
        </div>
        <div className="bg-card border border-line rounded-lg px-4 py-3">
          <p className="text-[11px] font-mono uppercase tracking-wider text-muted">
            Illusion Gap
          </p>
          <p
            className={`font-mono tabular-nums text-2xl font-semibold mt-0.5 ${
              summary.illusionGap > 0 ? 'text-gap' : 'text-mastered'
            }`}
          >
            {summary.illusionGap > 0 ? `-${summary.illusionGap}%` : '0%'}
          </p>
        </div>
        <div className="bg-card border border-line rounded-lg px-4 py-3">
          <p className="text-[11px] font-mono uppercase tracking-wider text-muted">
            Active Root Gaps
          </p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-0.5">
            {summary.rootGapCount}
            {summary.repairedCount > 0 && (
              <span className="text-xs font-normal text-mastered ml-2">
                ({summary.repairedCount} repaired)
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Main Split-Pane: SVG DAG + Side Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* DAG Canvas */}
        <div className="xl:col-span-8 bg-card border border-line rounded-lg p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 px-1">
            <div>
              <h2 className="font-serif text-lg text-ink">
                Prerequisite Dependency Graph
              </h2>
              <p className="text-xs text-muted">
                Click or press Enter on any node to trace upstream prerequisites and downstream impact.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-mastered" /> Mastered
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-fragile" /> Fragile
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-gap" /> Root Gap
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blocked" /> Blocked
              </span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 860 440"
              className="w-full h-auto min-w-[640px] select-none"
              role="img"
              aria-label={`${graph.title} prerequisite dependency graph`}
            >
              <defs>
                <marker
                  id="arrow-default"
                  viewBox="0 0 10 10"
                  refX="8.5"
                  refY="5"
                  markerWidth="6.5"
                  markerHeight="6.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#94a3b8" />
                </marker>
                <marker
                  id="arrow-active"
                  viewBox="0 0 10 10"
                  refX="8.5"
                  refY="5"
                  markerWidth="6.5"
                  markerHeight="6.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#14181f" />
                </marker>
                <marker
                  id="arrow-gap"
                  viewBox="0 0 10 10"
                  refX="8.5"
                  refY="5"
                  markerWidth="6.5"
                  markerHeight="6.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#b91c1c" />
                </marker>
              </defs>

              {/* Subtle vertical tier guide bands */}
              <rect x="20" y="16" width="230" height="408" rx="6" fill="#fafaf8" stroke="#eceff3" />
              <rect x="315" y="16" width="230" height="408" rx="6" fill="#fafaf8" stroke="#eceff3" />
              <rect x="610" y="16" width="230" height="408" rx="6" fill="#fafaf8" stroke="#eceff3" />

              {/* Tier column labels */}
              <text
                x="135"
                y="40"
                textAnchor="middle"
                fontSize="11"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fill="#525d6e"
                letterSpacing="1"
              >
                TIER 0 · FOUNDATIONS
              </text>
              <text
                x="430"
                y="40"
                textAnchor="middle"
                fontSize="11"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fill="#525d6e"
                letterSpacing="1"
              >
                TIER 1 · CORE MECHANICS
              </text>
              <text
                x="725"
                y="40"
                textAnchor="middle"
                fontSize="11"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fill="#525d6e"
                letterSpacing="1"
              >
                TIER 2 · TARGET TOPICS
              </text>

              {/* Directed Bézier Edges */}
              {edges.map(({ from, to, key }) => {
                const x1 = from.x + NODE_W / 2;
                const y1 = from.y;
                const x2 = to.x - NODE_W / 2;
                const y2 = to.y;
                const dx = Math.max(48, (x2 - x1) * 0.5);
                const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

                const fromEval = summary.nodeEvaluations[from.id];
                const isGapEdge = fromEval.status === 'root_gap';
                const inPath =
                  highlightedIds.has(from.id) &&
                  highlightedIds.has(to.id) &&
                  (from.id === activeNode.id ||
                    to.id === activeNode.id ||
                    (activeEval.upstreamIds.includes(from.id) &&
                      (activeEval.upstreamIds.includes(to.id) || to.id === activeNode.id)) ||
                    (activeEval.downstreamIds.includes(to.id) &&
                      (activeEval.downstreamIds.includes(from.id) || from.id === activeNode.id)));

                const strokeColor = isGapEdge
                  ? '#b91c1c'
                  : inPath
                    ? '#14181f'
                    : '#cbd5e1';
                const markerEnd = isGapEdge
                  ? 'url(#arrow-gap)'
                  : inPath
                    ? 'url(#arrow-active)'
                    : 'url(#arrow-default)';

                return (
                  <path
                    key={key}
                    d={d}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={inPath || isGapEdge ? 2 : 1.4}
                    strokeDasharray={isGapEdge ? '5 3' : undefined}
                    opacity={inPath || isGapEdge ? 0.95 : 0.45}
                    markerEnd={markerEnd}
                    className="transition-opacity duration-200"
                  />
                );
              })}

              {/* Nodes */}
              {graph.nodes.map((node) => {
                const ev = summary.nodeEvaluations[node.id];
                const style = STATUS_STYLE[ev.status];
                const isSelected = node.id === activeNode.id;
                const isDimmed = !highlightedIds.has(node.id);
                const statusText = ev.wasRepaired ? 'REPAIRED' : style.label;

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x - NODE_W / 2}, ${node.y - NODE_H / 2})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${node.title}, status ${statusText}`}
                    onClick={() => onSelectNode(node.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectNode(node.id);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                    style={{ opacity: isDimmed ? 0.36 : 1 }}
                  >
                    {/* Subtle pulse ring for active root gaps */}
                    {ev.status === 'root_gap' && (
                      <rect
                        x="-4"
                        y="-4"
                        width={NODE_W + 8}
                        height={NODE_H + 8}
                        rx="10"
                        fill="none"
                        stroke="#b91c1c"
                        strokeWidth="1.5"
                        opacity="0.45"
                        className="animate-pulse"
                      />
                    )}
                    {/* Selection outline */}
                    {isSelected && (
                      <rect
                        x="-3"
                        y="-3"
                        width={NODE_W + 6}
                        height={NODE_H + 6}
                        rx="9"
                        fill="none"
                        stroke="#14181f"
                        strokeWidth="2"
                      />
                    )}
                    <rect
                      x="0"
                      y="0"
                      width={NODE_W}
                      height={NODE_H}
                      rx="6"
                      fill={style.fill}
                      stroke={style.stroke}
                      strokeWidth={isSelected ? 2 : 1.4}
                    />
                    {/* Status dot */}
                    <circle cx="16" cy="21" r="4.5" fill={style.stroke} />
                    <text
                      x="27"
                      y="24.5"
                      fontSize="10"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      fontWeight="600"
                      fill={style.stroke}
                      letterSpacing="0.5"
                    >
                      {statusText}
                    </text>
                    {/* Node short label */}
                    <text
                      x="14"
                      y="49"
                      fontSize="13"
                      fontFamily="system-ui, -apple-system, sans-serif"
                      fontWeight="600"
                      fill="#14181f"
                    >
                      {node.shortLabel}
                    </text>
                    {/* Subtle sandbox indicator */}
                    <text
                      x="14"
                      y="64"
                      fontSize="9.5"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      fill="#525d6e"
                    >
                      {ev.misconceptions.some((m) => !m.resolved && m.maskedByCorrectAnswer)
                        ? 'Masked gap detected'
                        : ev.blockedBy.length > 0 && ev.status !== 'mastered'
                          ? `${ev.blockedBy.length} upstream gap${ev.blockedBy.length > 1 ? 's' : ''}`
                          : `Tier ${node.tier} · Click to inspect`}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Side Inspector Panel */}
        <aside className="xl:col-span-4 bg-card border border-line rounded-lg p-5 space-y-5">
          <div className="space-y-2 border-b border-line pb-4">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono font-semibold border ${
                  STATUS_STYLE[activeEval.status].badgeBg
                } ${STATUS_STYLE[activeEval.status].badgeText}`}
              >
                {renderStatusIcon(activeEval.status)}
                {activeEval.wasRepaired ? 'MASTERED · REPAIRED' : STATUS_STYLE[activeEval.status].label}
              </span>
              <span className="text-[11px] font-mono text-muted uppercase">
                Tier {activeNode.tier} · {activeNode.columnLabel}
              </span>
            </div>
            <h3 className="font-serif text-xl text-ink leading-snug">
              {activeNode.title}
            </h3>
            <p className="text-sm text-muted leading-relaxed">{activeNode.description}</p>
          </div>

          {/* Plain-English Diagnosis */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-mono uppercase tracking-wider text-muted">
              Diagnostic Reading
            </p>
            <p className="text-sm text-ink leading-relaxed bg-paper border border-line rounded-md p-3">
              {activeEval.diagnosis}
            </p>
          </div>

          {/* Detected Misconceptions */}
          {activeEval.misconceptions.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-wider text-muted">
                Detected Misconceptions
              </p>
              <div className="space-y-2">
                {activeEval.misconceptions.map((misc, i) => (
                  <div
                    key={`${misc.questionId}-${i}`}
                    className={`rounded-md border p-3 space-y-1.5 ${
                      misc.resolved
                        ? 'bg-mastered-bg border-mastered/30'
                        : 'bg-gap-bg border-gap/30'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span
                        className={`text-xs font-semibold ${
                          misc.resolved ? 'text-mastered' : 'text-gap'
                        }`}
                      >
                        {misc.misconception}
                      </span>
                      {misc.resolved ? (
                        <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-card border border-mastered/30 text-mastered">
                          Resolved
                        </span>
                      ) : misc.maskedByCorrectAnswer ? (
                        <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-fragile-bg border border-fragile/35 text-fragile">
                          Masked by a correct answer
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-ink leading-relaxed">{misc.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upstream & Downstream Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-3 pt-1">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-muted mb-1.5">
                Upstream Prerequisites ({activeNode.prerequisites.length})
              </p>
              {activeNode.prerequisites.length === 0 ? (
                <p className="text-xs text-muted italic">Foundational node (no prerequisites).</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {activeNode.prerequisites.map((id) => {
                    const prereq = byId.get(id);
                    const pEval = summary.nodeEvaluations[id];
                    if (!prereq) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSelectNode(id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs border transition-colors hover:border-ink ${
                          STATUS_STYLE[pEval.status].badgeBg
                        } ${STATUS_STYLE[pEval.status].badgeText}`}
                      >
                        <span className="truncate">{prereq.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-muted mb-1.5">
                Downstream Dependents ({activeEval.downstreamIds.length})
              </p>
              {activeEval.downstreamIds.length === 0 ? (
                <p className="text-xs text-muted italic">Target topic (terminal node).</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {activeEval.downstreamIds.map((id) => {
                    const dep = byId.get(id);
                    const dEval = summary.nodeEvaluations[id];
                    if (!dep) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSelectNode(id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs border transition-colors hover:border-ink ${
                          STATUS_STYLE[dEval.status].badgeBg
                        } ${STATUS_STYLE[dEval.status].badgeText}`}
                      >
                        <span className="truncate">{dep.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Primary Action: Open Visual Repair Lab */}
          <div className="pt-2 border-t border-line">
            <button
              type="button"
              onClick={() => onOpenRepairLab(activeNode.id)}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium transition-colors ${
                needsRepair
                  ? 'bg-ink text-white hover:bg-ink/90'
                  : 'bg-paper text-ink border border-line hover:border-ink'
              }`}
            >
              <IconSliders className="w-4 h-4" />
              {needsRepair ? 'Open Visual Repair Lab' : 'Open Interactive Lab'}
              <IconArrowRight className="w-4 h-4" />
            </button>
            <p className="text-[11px] text-muted text-center mt-2">
              {needsRepair
                ? 'Manipulate the concept directly, then pass a fresh transfer check to repair.'
                : 'Explore the interactive model and verify retention anytime.'}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
};
