import React, { useState } from 'react';
import { copyTextSafe } from '../engine/shareCodec';
import type { DiagnosticSummary, KnowledgeGraph } from '../engine/types';
import { IconArrowRight, IconCheck, IconCopy } from './Icons';

interface CalibrationPanelProps {
  graph: KnowledgeGraph;
  summary: DiagnosticSummary;
  onJumpToRepair: (nodeId: string) => void;
}

function buildMarkdownReport(graph: KnowledgeGraph, summary: DiagnosticSummary): string {
  const lines: string[] = [
    `# GapGraph Diagnostic Report — ${graph.title}`,
    '',
    `- **Traditional Grade (final answers only):** ${summary.traditionalScore}% (${summary.traditionalCorrect}/${summary.answeredCount})`,
    `- **True Conceptual Mastery:** ${summary.trueMastery}% (${summary.trueMasteredCount}/${summary.answeredCount})`,
    `- **Hidden Illusion Gap:** ${summary.illusionGap}%`,
    `- **Metacognitive Brier Score:** ${summary.brierScore.toFixed(3)} (${summary.calibrationLabel})`,
    `- **Active Root Prerequisite Gaps:** ${summary.rootGapCount}`,
    `- **Repaired Nodes:** ${summary.repairedCount}`,
    '',
    '## Topological Study Prescription',
    '',
  ];

  if (summary.prescription.length === 0) {
    lines.push('All evaluated concepts are verified with no active prerequisite gaps.');
  } else {
    summary.prescription.forEach((item, index) => {
      lines.push(
        `${index + 1}. **${item.title}** (${item.priority}) — ${item.reason}`,
      );
    });
  }

  return lines.join('\n');
}

export const CalibrationPanel: React.FC<CalibrationPanelProps> = ({
  graph,
  summary,
  onJumpToRepair,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyMarkdown = async () => {
    const md = buildMarkdownReport(graph, summary);
    const ok = await copyTextSafe(md);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const brierPos = Math.min(100, Math.max(0, summary.brierScore * 100));
  const markerX = Math.max(4, Math.min(596, brierPos * 6));
  const brierColor =
    summary.calibrationLabel === 'Well Calibrated'
      ? '#15803d'
      : summary.calibrationLabel === 'Underconfident (Low Trust)'
        ? '#b45309'
        : '#b91c1c';

  return (
    <section className="space-y-6">
      {/* Side-by-Side Comparison */}
      <div className="bg-card border border-line rounded-lg p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-muted">
              Calibration Report · {graph.title}
            </p>
            <h2 className="font-serif text-xl sm:text-2xl text-ink mt-1">
              Traditional grade vs. verified conceptual mastery
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-line bg-paper hover:bg-blocked-bg text-xs font-medium text-ink transition-colors shrink-0"
          >
            {copied ? <IconCheck className="w-3.5 h-3.5 text-mastered" /> : <IconCopy className="w-3.5 h-3.5" />}
            {copied ? 'Copied Markdown' : 'Export Markdown Report'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border border-line bg-paper rounded-md p-4 space-y-2">
            <p className="text-xs font-mono uppercase tracking-wider text-muted">
              Traditional Grade
            </p>
            <p className="font-mono tabular-nums text-4xl font-semibold text-ink">
              {summary.traditionalScore}%
            </p>
            <p className="text-xs text-muted">
              {summary.traditionalCorrect} of {summary.answeredCount} final answers matched the key.
            </p>
          </div>

          <div className="border border-line bg-paper rounded-md p-4 space-y-2">
            <p className="text-xs font-mono uppercase tracking-wider text-muted">
              True Conceptual Mastery
            </p>
            <p
              className={`font-mono tabular-nums text-4xl font-semibold ${
                summary.trueMastery >= 75
                  ? 'text-mastered'
                  : summary.trueMastery >= 50
                    ? 'text-fragile'
                    : 'text-gap'
              }`}
            >
              {summary.trueMastery}%
            </p>
            <p className="text-xs text-muted">
              Requires valid reasoning + confidence ≥ 60%, or verified visual repair.
            </p>
          </div>

          <div
            className={`border rounded-md p-4 space-y-2 ${
              summary.illusionGap > 0
                ? 'border-gap/35 bg-gap-bg'
                : 'border-mastered/35 bg-mastered-bg'
            }`}
          >
            <p className="text-xs font-mono uppercase tracking-wider text-muted">
              Hidden Illusion Gap
            </p>
            <p
              className={`font-mono tabular-nums text-4xl font-semibold ${
                summary.illusionGap > 0 ? 'text-gap' : 'text-mastered'
              }`}
            >
              {summary.illusionGap}%
            </p>
            <p className="text-xs text-ink">
              {summary.illusionGap > 0
                ? 'Percentage points overstated by a final-answer-only score.'
                : 'No gap between reported grade and verified conceptual depth.'}
            </p>
          </div>
        </div>

        {/* Comparison Bar */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs font-mono text-muted">
            <span>Score Accuracy vs. Verified Understanding</span>
            <span className="tabular-nums">
              {summary.trueMastery}% verified / {summary.traditionalScore}% surface
            </span>
          </div>
          <div className="relative h-5 rounded bg-blocked-bg overflow-hidden border border-line">
            <div
              className="absolute inset-y-0 left-0 bg-slate-300 transition-all duration-300"
              style={{ width: `${summary.traditionalScore}%` }}
            />
            <div
              className="absolute inset-y-0 left-0 bg-mastered transition-all duration-300"
              style={{ width: `${summary.trueMastery}%` }}
            />
          </div>
          <div className="flex flex-wrap gap-4 text-[11px] font-mono text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-mastered" /> True Mastery
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-slate-300" /> Masked / Fragile Credit
            </span>
          </div>
        </div>
      </div>

      {/* Metacognitive Calibration Meter (Brier Score) */}
      <div className="bg-card border border-line rounded-lg p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-muted">
              Metacognitive Calibration (Brier Score)
            </p>
            <h3 className="font-serif text-lg text-ink mt-0.5">
              {summary.calibrationLabel}
            </h3>
          </div>
          <div className="font-mono tabular-nums text-right">
            <span className="text-2xl font-semibold text-ink">
              {summary.brierScore.toFixed(3)}
            </span>
            <span className="block text-[11px] text-muted">
              Signed bias: {summary.meanConfidenceError >= 0 ? '+' : ''}
              {summary.meanConfidenceError.toFixed(3)}
            </span>
          </div>
        </div>

        {/* SVG Calibration Bar */}
        <svg viewBox="0 0 600 58" className="w-full h-auto" role="img" aria-label={`Brier score ${summary.brierScore}`}>
          <rect x="0" y="14" width="108" height="14" rx="2" fill="#eefaf2" stroke="#15803d" strokeWidth="0.7" />
          <rect x="110" y="14" width="160" height="14" rx="2" fill="#fef7e6" stroke="#b45309" strokeWidth="0.7" />
          <rect x="272" y="14" width="328" height="14" rx="2" fill="#fef2f2" stroke="#b91c1c" strokeWidth="0.7" />
          <line x1={markerX} y1="6" x2={markerX} y2="34" stroke={brierColor} strokeWidth="3" />
          <circle cx={markerX} cy="21" r="4" fill={brierColor} />
          <text x="0" y="51" fontSize="12" fontFamily="ui-monospace, monospace" fill="#15803d">
            0.00 Well Calibrated
          </text>
          <text x="165" y="51" fontSize="12" fontFamily="ui-monospace, monospace" fill="#b45309">
            0.18 Threshold
          </text>
          <text x="340" y="51" fontSize="12" fontFamily="ui-monospace, monospace" fill="#b91c1c">
            0.45+ Severe Error
          </text>
          <text x="600" y="51" textAnchor="end" fontSize="12" fontFamily="ui-monospace, monospace" fill="#525d6e">
            1.00 Max
          </text>
        </svg>

        <p className="text-sm text-muted leading-relaxed">
          Computed as <span className="font-mono text-ink">mean((confidence - outcome)^2)</span> against initial conceptual validity (right answer and valid reasoning). Lower values indicate accurate self-monitoring; high positive signed bias signals overconfidence where learners feel certain despite flawed reasoning.
        </p>
      </div>

      {/* Topological Study Prescription */}
      <div className="bg-card border border-line rounded-lg p-5 sm:p-6 space-y-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-muted">
            Actionable Study Prescription · Ordered Topologically
          </p>
          <h3 className="font-serif text-lg text-ink mt-0.5">
            Repair foundational gaps before retrying downstream topics
          </h3>
        </div>

        {summary.answeredCount === 0 ? (
          <p className="text-sm text-muted bg-paper border border-line rounded-md p-4">
            Complete the diagnostic quiz or load a demo persona from the top bar to generate a prioritized study prescription.
          </p>
        ) : summary.prescription.length === 0 ? (
          <div className="bg-mastered-bg border border-mastered/30 rounded-md p-4 text-sm text-mastered flex items-center gap-2">
            <IconCheck className="w-4 h-4 shrink-0" />
            All diagnosed concepts are verified with zero unresolved root gaps.
          </div>
        ) : (
          <ol className="divide-y divide-line border border-line rounded-md overflow-hidden">
            {summary.prescription.map((item, idx) => (
              <li
                key={item.nodeId}
                className="p-4 bg-card hover:bg-paper transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-muted tabular-nums">
                      {idx + 1}.
                    </span>
                    <span className="font-medium text-sm text-ink">{item.title}</span>
                    <span
                      className={`text-[10.5px] font-mono uppercase px-2 py-0.5 rounded border ${
                        item.status === 'root_gap'
                          ? 'bg-gap-bg text-gap border-gap/30'
                          : item.status === 'fragile'
                            ? 'bg-fragile-bg text-fragile border-fragile/30'
                            : 'bg-blocked-bg text-blocked border-blocked/30'
                      }`}
                    >
                      {item.priority}
                    </span>
                  </div>
                  <p className="text-xs text-muted leading-relaxed pl-5">{item.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onJumpToRepair(item.nodeId)}
                  className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border border-line bg-card hover:border-ink text-ink shrink-0 transition-colors"
                >
                  Open Repair Lab
                  <IconArrowRight className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>

      {/* Methodology & Evidence Footer */}
      <footer className="bg-paper border border-line rounded-lg p-5 text-xs text-muted space-y-2 leading-relaxed">
        <p className="font-mono uppercase tracking-wider text-ink text-[11px]">
          Methodology &amp; Evidence
        </p>
        <p>
          GapGraph operationalizes three established frameworks from learning science:
          <strong className="text-ink"> Knowledge Space Theory</strong> (Doignon &amp; Falmagne, 1999) for prerequisite DAG traversal and downstream implication;
          <strong className="text-ink"> Illusion of Competence</strong> (Koriat &amp; Bjork, 2005) for distinguishing high-confidence procedural guesses from verified causal understanding; and
          <strong className="text-ink"> Mastery Learning</strong> (Bloom, 1968) for requiring remediation and fresh transfer verification before advancing.
        </p>
        <p>
          All knowledge graphs are pure declarative TypeScript/JSON schemas containing nodes, prerequisite edges, diagnostic items, and transfer checks—extensible to chemistry, calculus, programming, or statistics without altering the diagnostic engine.
        </p>
      </footer>
    </section>
  );
};
