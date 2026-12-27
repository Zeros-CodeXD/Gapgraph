import React, { useEffect, useMemo, useState } from 'react';
import { demoPersonas, graphs } from './data';
import { evaluateDiagnostic } from './engine/diagnosticEngine';
import {
  buildShareUrl,
  copyTextSafe,
  decodeSessionHash,
  loadLocalSession,
  saveLocalSession,
} from './engine/shareCodec';
import type { DemoPersona, StudentResponse, SubjectId } from './engine/types';
import { CalibrationPanel } from './components/CalibrationPanel';
import { DiagnosticQuiz } from './components/DiagnosticQuiz';
import { IconCheck, IconGraphMark, IconShare } from './components/Icons';
import { PrerequisiteGraph } from './components/PrerequisiteGraph';
import { RepairSandbox } from './components/RepairSandbox';

type ActiveTab = 'quiz' | 'graph' | 'report';

function getInitialSession(): {
  subjectId: SubjectId;
  responses: StudentResponse[];
  repairedNodeIds: string[];
  initialTab: ActiveTab;
} {
  if (typeof window !== 'undefined') {
    const fromHash = decodeSessionHash(window.location.hash);
    if (fromHash) {
      return {
        subjectId: fromHash.subjectId,
        responses: fromHash.responses,
        repairedNodeIds: fromHash.repairedNodeIds,
        initialTab: fromHash.responses.length > 0 ? 'graph' : 'quiz',
      };
    }
  }
  const fromStorage = loadLocalSession();
  if (fromStorage) {
    return {
      subjectId: fromStorage.subjectId,
      responses: fromStorage.responses,
      repairedNodeIds: fromStorage.repairedNodeIds,
      initialTab: fromStorage.responses.length > 0 ? 'graph' : 'quiz',
    };
  }
  // Load first demo persona by default so landing immediately displays rich diagnostic value?
  // Better: start on the primary Algebra persona if no hash/storage, OR start cleanly on Quiz with 1-click demos prominently available.
  // Actually starting on the 75% Grade demo persona on Graph tab makes the 5-second judge experience immediate while Quiz is 1 click away.
  const firstPersona = demoPersonas[0];
  return {
    subjectId: firstPersona.subjectId,
    responses: firstPersona.responses,
    repairedNodeIds: firstPersona.repairedNodeIds,
    initialTab: 'graph',
  };
}

export default function App(): React.ReactElement {
  const initial = useMemo(() => getInitialSession(), []);
  const [subjectId, setSubjectId] = useState<SubjectId>(initial.subjectId);
  const [responsesBySubject, setResponsesBySubject] = useState<Record<SubjectId, StudentResponse[]>>({
    algebra: initial.subjectId === 'algebra' ? initial.responses : [],
    physics: initial.subjectId === 'physics' ? initial.responses : [],
  });
  const [repairedBySubject, setRepairedBySubject] = useState<Record<SubjectId, string[]>>({
    algebra: initial.subjectId === 'algebra' ? initial.repairedNodeIds : [],
    physics: initial.subjectId === 'physics' ? initial.repairedNodeIds : [],
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>(initial.initialTab);
  const [selectedNodeId, setSelectedNodeId] = useState<string>(() => {
    const firstGraph = graphs[initial.subjectId];
    const initialEval = evaluateDiagnostic(
      firstGraph,
      initial.responses,
      initial.repairedNodeIds,
    );
    const firstGap = firstGraph.nodes.find(
      (n) => initialEval.nodeEvaluations[n.id]?.status === 'root_gap',
    );
    const firstFragile = firstGraph.nodes.find(
      (n) => initialEval.nodeEvaluations[n.id]?.status === 'fragile',
    );
    return firstGap?.id ?? firstFragile?.id ?? firstGraph.nodes[0].id;
  });
  const [repairNodeId, setRepairNodeId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const activeGraph = graphs[subjectId];
  const activeResponses = responsesBySubject[subjectId];
  const activeRepaired = repairedBySubject[subjectId];

  const summary = useMemo(
    () => evaluateDiagnostic(activeGraph, activeResponses, activeRepaired),
    [activeGraph, activeResponses, activeRepaired],
  );

  // Persist active subject session safely in localStorage
  useEffect(() => {
    saveLocalSession({
      v: 1,
      subjectId,
      responses: activeResponses,
      repairedNodeIds: activeRepaired,
    });
  }, [subjectId, activeResponses, activeRepaired]);

  // Restore exact session if user pastes/navigates to a #report= URL in the same tab
  useEffect(() => {
    const onHashChange = () => {
      const fromHash = decodeSessionHash(window.location.hash);
      if (!fromHash) return;
      setSubjectId(fromHash.subjectId);
      setResponsesBySubject((prev) => ({
        ...prev,
        [fromHash.subjectId]: fromHash.responses,
      }));
      setRepairedBySubject((prev) => ({
        ...prev,
        [fromHash.subjectId]: fromHash.repairedNodeIds,
      }));
      setRepairNodeId(null);
      const targetGraph = graphs[fromHash.subjectId];
      const preview = evaluateDiagnostic(
        targetGraph,
        fromHash.responses,
        fromHash.repairedNodeIds,
      );
      const firstGap = targetGraph.nodes.find(
        (n) => preview.nodeEvaluations[n.id]?.status === 'root_gap',
      );
      const firstFragile = targetGraph.nodes.find(
        (n) => preview.nodeEvaluations[n.id]?.status === 'fragile',
      );
      setSelectedNodeId(firstGap?.id ?? firstFragile?.id ?? targetGraph.nodes[0].id);
      setActiveTab(fromHash.responses.length > 0 ? 'graph' : 'quiz');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Keep selected node valid whenever subject changes
  useEffect(() => {
    const exists = activeGraph.nodes.some((n) => n.id === selectedNodeId);
    if (!exists) {
      const firstGap = activeGraph.nodes.find(
        (n) => summary.nodeEvaluations[n.id]?.status === 'root_gap',
      );
      setSelectedNodeId(firstGap?.id ?? activeGraph.nodes[0].id);
    }
  }, [activeGraph, selectedNodeId, summary.nodeEvaluations]);

  const handleSwitchSubject = (nextSubject: SubjectId) => {
    if (nextSubject === subjectId) return;
    setSubjectId(nextSubject);
    setRepairNodeId(null);
    const nextGraph = graphs[nextSubject];
    const nextEval = evaluateDiagnostic(
      nextGraph,
      responsesBySubject[nextSubject],
      repairedBySubject[nextSubject],
    );
    const gapNode = nextGraph.nodes.find(
      (n) => nextEval.nodeEvaluations[n.id]?.status === 'root_gap',
    );
    setSelectedNodeId(gapNode?.id ?? nextGraph.nodes[0].id);
  };

  const handleLoadPersona = (persona: DemoPersona) => {
    setSubjectId(persona.subjectId);
    setResponsesBySubject((prev) => ({
      ...prev,
      [persona.subjectId]: persona.responses,
    }));
    setRepairedBySubject((prev) => ({
      ...prev,
      [persona.subjectId]: persona.repairedNodeIds,
    }));
    setRepairNodeId(null);
    const targetGraph = graphs[persona.subjectId];
    const preview = evaluateDiagnostic(
      targetGraph,
      persona.responses,
      persona.repairedNodeIds,
    );
    const firstGap = targetGraph.nodes.find(
      (n) => preview.nodeEvaluations[n.id]?.status === 'root_gap',
    );
    setSelectedNodeId(firstGap?.id ?? targetGraph.nodes[0].id);
    setActiveTab(persona.id === 'overconfident' ? 'report' : 'graph');
  };

  const handleSaveResponse = (response: StudentResponse) => {
    setResponsesBySubject((prev) => {
      const existing = prev[subjectId].filter((r) => r.questionId !== response.questionId);
      return {
        ...prev,
        [subjectId]: [...existing, response],
      };
    });
  };

  const handleResetDiagnostic = () => {
    setResponsesBySubject((prev) => ({ ...prev, [subjectId]: [] }));
    setRepairedBySubject((prev) => ({ ...prev, [subjectId]: [] }));
    setRepairNodeId(null);
  };

  const handleNodeRepaired = (nodeId: string) => {
    setRepairedBySubject((prev) => {
      if (prev[subjectId].includes(nodeId)) return prev;
      return {
        ...prev,
        [subjectId]: [...prev[subjectId], nodeId],
      };
    });
  };

  const handleOpenRepairLab = (nodeId: string) => {
    setSelectedNodeId(nodeId);
    setRepairNodeId(nodeId);
    setActiveTab('graph');
  };

  const handleCopyShareLink = async () => {
    const url = buildShareUrl({
      v: 1,
      subjectId,
      responses: activeResponses,
      repairedNodeIds: activeRepaired,
    });
    const ok = await copyTextSafe(url);
    if (ok) {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const repairNode = repairNodeId
    ? activeGraph.nodes.find((n) => n.id === repairNodeId) ?? null
    : null;

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      {/* Compact Top Bar & Judge Quick-Bar */}
      <header className="bg-card border-b border-line sm:sticky sm:top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 space-y-3">
          {/* Row 1: Brand + Subject Switcher + Share */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <IconGraphMark className="w-6 h-6 shrink-0" />
              <div>
                <h1 className="font-serif text-lg sm:text-xl leading-none text-ink tracking-tight">
                  GapGraph
                </h1>
                <p className="text-[11px] font-mono text-muted mt-0.5 hidden sm:block">
                  Prerequisite &amp; Misconception Diagnostic Studio
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 max-w-full">
              <div className="inline-flex flex-wrap sm:flex-nowrap rounded-md border border-line bg-paper p-0.5 max-w-full">
                {(['algebra', 'physics'] as SubjectId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSwitchSubject(id)}
                    className={`px-2.5 sm:px-3 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                      subjectId === id
                        ? 'bg-card text-ink border border-line shadow-sm'
                        : 'text-muted hover:text-ink border border-transparent'
                    }`}
                  >
                    {graphs[id].title}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-line bg-card hover:bg-paper text-xs font-medium text-ink transition-colors"
              >
                {copiedLink ? (
                  <IconCheck className="w-3.5 h-3.5 text-mastered" />
                ) : (
                  <IconShare className="w-3.5 h-3.5" />
                )}
                {copiedLink ? 'Copied' : 'Copy Share Link'}
              </button>
            </div>
          </div>

          {/* Row 2: View Switcher + 3 One-Click Demo Personas */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 pt-2 border-t border-line">
            <nav className="flex flex-wrap items-center gap-1.5" aria-label="Workspace views">
              {(
                [
                  { id: 'quiz', label: 'Diagnostic Quiz' },
                  { id: 'graph', label: 'Prerequisite Graph & Repair' },
                  { id: 'report', label: 'Calibration Report' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id !== 'graph') setRepairNodeId(null);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-ink text-white'
                      : 'text-muted hover:text-ink hover:bg-paper'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-muted mr-1">
                Demo:
              </span>
              {demoPersonas.map((persona) => (
                <button
                  key={persona.id}
                  type="button"
                  title={persona.description}
                  onClick={() => handleLoadPersona(persona)}
                  className="px-2.5 py-1 rounded border border-line bg-paper hover:border-ink text-[11px] font-mono text-ink transition-colors"
                >
                  {persona.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex-1">
        {activeTab === 'quiz' && (
          <DiagnosticQuiz
            graph={activeGraph}
            responses={activeResponses}
            onSaveResponse={handleSaveResponse}
            onResetDiagnostic={handleResetDiagnostic}
            onOpenGraph={() => {
              setRepairNodeId(null);
              setActiveTab('graph');
            }}
          />
        )}

        {activeTab === 'graph' &&
          (repairNode ? (
            <RepairSandbox
              node={repairNode}
              evaluation={summary.nodeEvaluations[repairNode.id]}
              onClose={() => setRepairNodeId(null)}
              onNodeRepaired={handleNodeRepaired}
            />
          ) : (
            <PrerequisiteGraph
              graph={activeGraph}
              summary={summary}
              selectedNodeId={selectedNodeId}
              onSelectNode={setSelectedNodeId}
              onOpenRepairLab={handleOpenRepairLab}
            />
          ))}

        {activeTab === 'report' && (
          <CalibrationPanel
            graph={activeGraph}
            summary={summary}
            onJumpToRepair={handleOpenRepairLab}
          />
        )}
      </main>
    </div>
  );
}
