import React, { useEffect, useState } from 'react';
import type { KnowledgeGraph, StudentResponse } from '../engine/types';
import { IconArrowLeft, IconArrowRight, IconCheck } from './Icons';

interface DiagnosticQuizProps {
  graph: KnowledgeGraph;
  responses: StudentResponse[];
  onSaveResponse: (response: StudentResponse) => void;
  onResetDiagnostic: () => void;
  onOpenGraph: () => void;
}

function getConfidenceLabel(confidence: number): string {
  if (confidence <= 0.3) return 'Guessing';
  if (confidence <= 0.5) return 'Unsure';
  if (confidence <= 0.7) return 'Moderately Sure';
  if (confidence <= 0.85) return 'Confident';
  return 'Certain';
}

export const DiagnosticQuiz: React.FC<DiagnosticQuizProps> = ({
  graph,
  responses,
  onSaveResponse,
  onResetDiagnostic,
  onOpenGraph,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const question = graph.questions[currentIndex] ?? graph.questions[0];

  const existing = responses.find((r) => r.questionId === question.id);
  const [selectedOptionId, setSelectedOptionId] = useState<string>(existing?.selectedOptionId ?? '');
  const [selectedReasoningId, setSelectedReasoningId] = useState<string>(
    existing?.selectedReasoningId ?? '',
  );
  const [confidence, setConfidence] = useState<number>(existing?.confidence ?? 0.65);

  // Sync draft state when changing question or graph or loading a demo persona
  useEffect(() => {
    const match = responses.find((r) => r.questionId === question.id);
    setSelectedOptionId(match?.selectedOptionId ?? '');
    setSelectedReasoningId(match?.selectedReasoningId ?? '');
    setConfidence(match?.confidence ?? 0.65);
  }, [question.id, graph.id, responses]);

  // Reset question index when switching graphs
  useEffect(() => {
    setCurrentIndex(0);
  }, [graph.id]);

  const canProceed = Boolean(selectedOptionId && selectedReasoningId);
  const answeredCount = responses.filter((r) =>
    graph.questions.some((q) => q.id === r.questionId),
  ).length;
  const allCompleted = answeredCount === graph.questions.length;
  const isLast = currentIndex === graph.questions.length - 1;

  const commitCurrent = (
    optId = selectedOptionId,
    reasonId = selectedReasoningId,
    conf = confidence,
  ) => {
    if (!optId || !reasonId) return;
    onSaveResponse({
      questionId: question.id,
      selectedOptionId: optId,
      selectedReasoningId: reasonId,
      confidence: conf,
    });
  };

  const handleSelectOption = (optId: string) => {
    setSelectedOptionId(optId);
    if (selectedReasoningId) {
      commitCurrent(optId, selectedReasoningId, confidence);
    }
  };

  const handleSelectReasoning = (reasonId: string) => {
    setSelectedReasoningId(reasonId);
    if (selectedOptionId) {
      commitCurrent(selectedOptionId, reasonId, confidence);
    }
  };

  const handleConfidenceChange = (value: number) => {
    setConfidence(value);
    if (selectedOptionId && selectedReasoningId) {
      commitCurrent(selectedOptionId, selectedReasoningId, value);
    }
  };

  const handleNext = () => {
    if (!canProceed) return;
    commitCurrent();
    if (isLast) {
      onOpenGraph();
    } else {
      setCurrentIndex((prev) => Math.min(graph.questions.length - 1, prev + 1));
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'BUTTON' ||
          target.tagName === 'A')
      ) {
        if (target.tagName !== 'INPUT' || e.key !== 'Enter') return;
      }

      if (e.key === '1' || e.key === '2' || e.key === '3') {
        const idx = Number(e.key) - 1;
        const opt = question.options[idx];
        if (opt) {
          setSelectedOptionId(opt.id);
          if (selectedReasoningId) {
            onSaveResponse({
              questionId: question.id,
              selectedOptionId: opt.id,
              selectedReasoningId,
              confidence,
            });
          }
        }
      } else if (e.key === 'Enter' && selectedOptionId && selectedReasoningId) {
        e.preventDefault();
        onSaveResponse({
          questionId: question.id,
          selectedOptionId,
          selectedReasoningId,
          confidence,
        });
        if (isLast) {
          onOpenGraph();
        } else {
          setCurrentIndex((prev) => Math.min(graph.questions.length - 1, prev + 1));
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    question,
    selectedOptionId,
    selectedReasoningId,
    confidence,
    isLast,
    onSaveResponse,
    onOpenGraph,
  ]);

  const progressPct = Math.round((answeredCount / graph.questions.length) * 100);

  return (
    <section className="space-y-6">
      {/* Header & Progress */}
      <div className="bg-card border border-line rounded-lg p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-muted">
              Two-Tier Diagnostic · {graph.title}
            </p>
            <h2 className="font-serif text-xl sm:text-2xl text-ink mt-1">
              Answer, justify, and rate certainty
            </h2>
            <p className="text-sm text-muted mt-1 max-w-2xl">
              Grading only the final answer hides fragile guesses and memorized shortcuts.
              Every item pairs a numeric or conceptual choice with its underlying principle and your confidence rating.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenGraph}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-line rounded-md bg-paper hover:bg-blocked-bg text-ink transition-colors"
            >
              Inspect Graph Now
              <IconArrowRight className="w-3.5 h-3.5" />
            </button>
            {answeredCount > 0 && (
              <button
                type="button"
                onClick={onResetDiagnostic}
                className="px-3 py-2 text-xs font-medium border border-line rounded-md bg-card hover:bg-paper text-muted hover:text-ink transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Question stepper & progress bar */}
        <div className="mt-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-muted">
            <span className="font-mono tabular-nums">
              {answeredCount} of {graph.questions.length} items recorded ({progressPct}%)
            </span>
            <span className="hidden sm:inline font-mono">
              Keys: 1-3 select answer · Enter advances
            </span>
          </div>
          <div className="w-full h-1.5 bg-blocked-bg rounded-full overflow-hidden">
            <div
              className="h-full bg-ink transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {graph.questions.map((q, idx) => {
              const isDone = responses.some((r) => r.questionId === q.id);
              const isActive = idx === currentIndex;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono border transition-colors ${
                    isActive
                      ? 'bg-ink text-white border-ink'
                      : isDone
                        ? 'bg-mastered-bg text-mastered border-mastered/30 hover:border-mastered'
                        : 'bg-paper text-muted border-line hover:text-ink'
                  }`}
                >
                  {isDone && !isActive && <IconCheck className="w-3 h-3" />}
                  Item {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main 3-step Question Card */}
      <article className="bg-card border border-line rounded-lg divide-y divide-line">
        {/* Prompt */}
        <div className="p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-mono text-muted uppercase tracking-wider">
            <span>Item {currentIndex + 1} of {graph.questions.length}</span>
            {question.context && (
              <>
                <span aria-hidden="true">/</span>
                <span>{question.context}</span>
              </>
            )}
          </div>
          <h3 className="font-serif text-lg sm:text-xl text-ink mt-2 leading-snug">
            {question.prompt}
          </h3>
        </div>

        {/* Step 1: Final Answer */}
        <div className="p-5 sm:p-6 space-y-3">
          <p className="text-xs font-mono uppercase tracking-wider text-muted">
            Step 1 — Select Final Answer
          </p>
          <div className="grid grid-cols-1 gap-2.5">
            {question.options.map((opt, idx) => {
              const selected = selectedOptionId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectOption(opt.id)}
                  className={`w-full text-left px-4 py-3 rounded-md border transition-colors flex items-start gap-3 ${
                    selected
                      ? 'border-ink bg-paper ring-1 ring-ink'
                      : 'border-line bg-card hover:bg-paper'
                  }`}
                >
                  <span
                    className={`mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded text-xs font-mono shrink-0 border ${
                      selected
                        ? 'bg-ink text-white border-ink'
                        : 'bg-paper text-muted border-line'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="text-sm sm:text-[15px] font-mono text-ink leading-snug">
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Reasoning Check */}
        <div className="p-5 sm:p-6 space-y-3">
          <p className="text-xs font-mono uppercase tracking-wider text-muted">
            Step 2 — Select Why That Step Works
          </p>
          <div className="grid grid-cols-1 gap-2.5">
            {question.reasoningOptions.map((reason, idx) => {
              const selected = selectedReasoningId === reason.id;
              return (
                <button
                  key={reason.id}
                  type="button"
                  onClick={() => handleSelectReasoning(reason.id)}
                  className={`w-full text-left px-4 py-3.5 rounded-md border transition-colors flex items-start gap-3 ${
                    selected
                      ? 'border-ink bg-paper ring-1 ring-ink'
                      : 'border-line bg-card hover:bg-paper'
                  }`}
                >
                  <span
                    className={`mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-mono shrink-0 border ${
                      selected
                        ? 'bg-ink text-white border-ink'
                        : 'bg-paper text-muted border-line'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-sm text-ink leading-relaxed">{reason.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Confidence Calibration */}
        <div className="p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor={`confidence-${question.id}`}
              className="text-xs font-mono uppercase tracking-wider text-muted"
            >
              Step 3 — Rate Your Confidence
            </label>
            <span className="font-mono tabular-nums text-sm font-medium text-ink">
              {Math.round(confidence * 100)}% · {getConfidenceLabel(confidence)}
            </span>
          </div>
          <input
            id={`confidence-${question.id}`}
            type="range"
            min={0.2}
            max={1}
            step={0.05}
            value={confidence}
            onChange={(e) => handleConfidenceChange(Number(e.target.value))}
            className="studio-slider w-full"
          />
          <div className="flex justify-between text-[11px] font-mono text-muted">
            <span>20% Guessing</span>
            <span>60% Threshold</span>
            <span>100% Certain</span>
          </div>
        </div>

        {/* Navigation Footer */}
        <div className="p-5 sm:p-6 bg-paper/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-b-lg">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium border border-line rounded-md bg-card text-ink hover:bg-paper disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <IconArrowLeft className="w-4 h-4" />
            Previous
          </button>

          <div className="flex items-center gap-2.5">
            {allCompleted && !isLast && (
              <button
                type="button"
                onClick={onOpenGraph}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium border border-line rounded-md bg-card text-ink hover:bg-paper transition-colors"
              >
                View Graph
              </button>
            )}
            <button
              type="button"
              disabled={!canProceed}
              onClick={handleNext}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2 text-sm font-medium rounded-md bg-ink text-white hover:bg-ink/90 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
            >
              {isLast ? 'Inspect Prerequisite Graph' : 'Save & Next Item'}
              <IconArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </article>
    </section>
  );
};
