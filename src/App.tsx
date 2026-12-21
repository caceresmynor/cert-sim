import { BookOpen, ClipboardCheck, Layers, Timer } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CoverageView } from "./components/CoverageView.tsx";
import { ExamBanner } from "./components/ExamBanner.tsx";
import { ExamModeView } from "./components/ExamModeView.tsx";
import { ExamResultsView } from "./components/ExamResultsView.tsx";
import { SimulatorView } from "./components/SimulatorView.tsx";
import { SuiteFooter } from "./components/SuiteFooter.tsx";
import { SuiteHeader, type ApiHealthState } from "./components/SuiteHeader.tsx";
import {
  buildPracticeQuestionOrder,
  computeExamReport,
  createExamSession,
  getAvailableExamSets,
  type ExamReport,
  type ExamSession,
  type ExamSetSelection,
  type PracticeOrderMode,
} from "./engine/examEngine.ts";
import { useI18n } from "./i18n/I18nContext.tsx";
import type { ExamQuestion } from "./shared/trackSchema.ts";
import { getDefaultTrack, getTrackById, TRACKS } from "./tracks/registry.ts";
import {
  clearExamSession,
  loadExamSession,
  saveExamSession,
  type PersistedExamSession,
} from "./utils/examStorage.ts";

type ActiveTab = "simulator" | "coverage";
type SimulatorMode = "practice" | "exam";

interface HealthPayload {
  readonly status?: unknown;
}

export function App() {
  const { messages } = useI18n();
  const [apiStatus, setApiStatus] = useState<ApiHealthState>("checking");
  const [activeTrackId, setActiveTrackId] = useState<string>(
    () => getDefaultTrack().id,
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>("simulator");
  const [simulatorMode, setSimulatorMode] = useState<SimulatorMode>("practice");

  // Practice mode state (defaults to randomized Fisher-Yates order)
  const [activeDomainId, setActiveDomainId] = useState<string>("all");
  const [practiceOrderMode, setPracticeOrderMode] =
    useState<PracticeOrderMode>("random");
  const [practiceQuestionOrder, setPracticeQuestionOrder] = useState<
    readonly string[]
  >(() => buildPracticeQuestionOrder(getDefaultTrack().questions, "random"));
  const [currentQuestionId, setCurrentQuestionId] = useState<string>(
    () => practiceQuestionOrder[0] ?? getDefaultTrack().questions[0]?.id ?? "",
  );
  const [practiceSubsetIds, setPracticeSubsetIds] = useState<readonly string[]>(
    [],
  );
  const [draftSelections, setDraftSelections] = useState<
    Record<string, readonly string[]>
  >({});
  const [submittedAnswers, setSubmittedAnswers] = useState<
    Record<string, readonly string[]>
  >({});

  // Shared per-question official language toggle state (survives ES/EN and mode continuity)
  const [officialLangOverrides, setOfficialLangOverrides] = useState<
    Record<string, boolean>
  >({});

  // Timed Exam mode state
  const [selectedExamSet, setSelectedExamSet] = useState<ExamSetSelection>(
    () => getAvailableExamSets(getDefaultTrack())[0]?.id ?? 1,
  );
  const [examShuffleEnabled, setExamShuffleEnabled] = useState<boolean>(true);
  const [examSession, setExamSession] = useState<ExamSession | null>(null);
  const [examCurrentQuestionId, setExamCurrentQuestionId] = useState<string>("");
  const [examAnswers, setExamAnswers] = useState<
    Record<string, readonly string[]>
  >({});
  const [examFlags, setExamFlags] = useState<Record<string, boolean>>({});
  const [examRemainingSeconds, setExamRemainingSeconds] = useState<number>(0);
  const [examIsPaused, setExamIsPaused] = useState<boolean>(false);
  const [examReport, setExamReport] = useState<ExamReport | null>(null);
  const [savedExamSession, setSavedExamSession] =
    useState<PersistedExamSession | null>(() => loadExamSession(getDefaultTrack()));

  const activeTrack = useMemo(
    () => getTrackById(activeTrackId) ?? getDefaultTrack(),
    [activeTrackId],
  );

  const availableExamSets = useMemo(
    () => getAvailableExamSets(activeTrack),
    [activeTrack],
  );

  useEffect(() => {
    let cancelled = false;
    const checkHealth = async () => {
      try {
        const response = await fetch("/api/health", {
          headers: { Accept: "application/json" },
        });
        if (!response.ok) {
          if (!cancelled) {
            setApiStatus("offline");
          }
          return;
        }
        const payload = (await response.json()) as HealthPayload;
        if (!cancelled) {
          setApiStatus(payload.status === "ok" ? "ok" : "offline");
        }
      } catch {
        if (!cancelled) {
          setApiStatus("offline");
        }
      }
    };

    void checkHealth();
    return () => {
      cancelled = true;
    };
  }, []);

  // Auto-save active exam progress defensively to localStorage (Zero-PII)
  useEffect(() => {
    if (!examSession || examReport !== null || examRemainingSeconds <= 0) {
      return;
    }

    const currentIndex = Math.max(
      0,
      examSession.questions.findIndex((q) => q.id === examCurrentQuestionId),
    );

    const normalizedAnswers: Record<string, string[]> = {};
    for (const [qId, selected] of Object.entries(examAnswers)) {
      normalizedAnswers[qId] = [...selected];
    }

    saveExamSession({
      version: 1,
      trackId: examSession.trackId,
      examSet: examSession.examSet,
      questionOrder: examSession.questions.map((q) => q.id),
      currentIndex,
      answers: normalizedAnswers,
      flags: { ...examFlags },
      remainingSeconds: examRemainingSeconds,
      durationSeconds: examSession.durationSeconds,
      isPaused: examIsPaused,
      shuffled: examSession.shuffled,
      savedAt: Date.now(),
    });
  }, [
    examSession,
    examReport,
    examCurrentQuestionId,
    examAnswers,
    examFlags,
    examRemainingSeconds,
    examIsPaused,
  ]);

  const finalizeExam = useCallback(
    (remainingOverride?: number) => {
      if (!examSession) {
        return;
      }
      const remaining = remainingOverride ?? examRemainingSeconds;
      const elapsedSeconds = Math.max(0, examSession.durationSeconds - remaining);
      const report = computeExamReport(
        activeTrack,
        examSession.questions,
        examAnswers,
        examFlags,
        elapsedSeconds,
      );
      clearExamSession(activeTrack.id);
      setSavedExamSession(null);
      setExamReport(report);
      setExamIsPaused(false);
    },
    [
      examSession,
      examRemainingSeconds,
      activeTrack,
      examAnswers,
      examFlags,
    ],
  );

  // Live 1-second exam countdown (unaffected by locale switches or per-question language toggles)
  useEffect(() => {
    if (!examSession || examIsPaused || examReport !== null) {
      return;
    }

    const timerId = window.setInterval(() => {
      setExamRemainingSeconds((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(timerId);
    };
  }, [examSession, examIsPaused, examReport]);

  // Auto-submit when countdown reaches 00:00
  useEffect(() => {
    if (
      examSession &&
      examReport === null &&
      examRemainingSeconds === 0
    ) {
      finalizeExam(0);
    }
  }, [examSession, examReport, examRemainingSeconds, finalizeExam]);

  const handleSelectTrack = useCallback((trackId: string) => {
    const nextTrack = getTrackById(trackId);
    if (!nextTrack) {
      return;
    }
    const nextOrder = buildPracticeQuestionOrder(
      nextTrack.questions,
      practiceOrderMode,
    );
    setActiveTrackId(nextTrack.id);
    setActiveDomainId("all");
    setPracticeSubsetIds([]);
    setPracticeQuestionOrder(nextOrder);
    setCurrentQuestionId(nextOrder[0] ?? nextTrack.questions[0]?.id ?? "");
    setSelectedExamSet(getAvailableExamSets(nextTrack)[0]?.id ?? 1);
    setExamSession(null);
    setExamReport(null);
    setExamAnswers({});
    setExamFlags({});
    setExamIsPaused(false);
    setSavedExamSession(loadExamSession(nextTrack));
  }, [practiceOrderMode]);

  const handleDomainChange = useCallback(
    (domainId: string) => {
      setActiveDomainId(domainId);
      const pool =
        practiceSubsetIds.length > 0
          ? activeTrack.questions.filter((q) => practiceSubsetIds.includes(q.id))
          : activeTrack.questions;
      const matching =
        domainId === "all"
          ? pool
          : pool.filter((q) => q.domainId === domainId);
      const nextOrder = buildPracticeQuestionOrder(matching, practiceOrderMode);
      setPracticeQuestionOrder(nextOrder);
      if (nextOrder[0]) {
        setCurrentQuestionId(nextOrder[0]);
      }
    },
    [activeTrack.questions, practiceSubsetIds, practiceOrderMode],
  );

  const handleTogglePracticeOrderMode = useCallback(() => {
    const nextMode: PracticeOrderMode =
      practiceOrderMode === "random" ? "sequential" : "random";
    setPracticeOrderMode(nextMode);
    const pool =
      practiceSubsetIds.length > 0
        ? activeTrack.questions.filter((q) => practiceSubsetIds.includes(q.id))
        : activeTrack.questions;
    const matching =
      activeDomainId === "all"
        ? pool
        : pool.filter((q) => q.domainId === activeDomainId);
    const nextOrder = buildPracticeQuestionOrder(matching, nextMode);
    setPracticeQuestionOrder(nextOrder);
    if (nextOrder[0]) {
      setCurrentQuestionId(nextOrder[0]);
    }
  }, [
    practiceOrderMode,
    practiceSubsetIds,
    activeTrack.questions,
    activeDomainId,
  ]);

  const handleReshufflePractice = useCallback(() => {
    setPracticeOrderMode("random");
    const pool =
      practiceSubsetIds.length > 0
        ? activeTrack.questions.filter((q) => practiceSubsetIds.includes(q.id))
        : activeTrack.questions;
    const matching =
      activeDomainId === "all"
        ? pool
        : pool.filter((q) => q.domainId === activeDomainId);
    const nextOrder = buildPracticeQuestionOrder(matching, "random");
    setPracticeQuestionOrder(nextOrder);
    if (nextOrder[0]) {
      setCurrentQuestionId(nextOrder[0]);
    }
  }, [practiceSubsetIds, activeTrack.questions, activeDomainId]);

  const handleTogglePracticeOption = useCallback(
    (question: ExamQuestion, optionId: string) => {
      setDraftSelections((prev) => {
        const current = prev[question.id] ?? [];
        if (question.type === "multiple-select") {
          const exists = current.includes(optionId);
          const next = exists
            ? current.filter((id) => id !== optionId)
            : [...current, optionId];
          return { ...prev, [question.id]: next };
        }
        return { ...prev, [question.id]: [optionId] };
      });
    },
    [],
  );

  const handleSubmitPracticeAnswer = useCallback(
    (question: ExamQuestion) => {
      const selected = draftSelections[question.id] ?? [];
      if (selected.length === 0) {
        return;
      }
      setSubmittedAnswers((prev) => ({
        ...prev,
        [question.id]: [...selected],
      }));
    },
    [draftSelections],
  );

  const handleClearPracticeAnswer = useCallback((questionId: string) => {
    setSubmittedAnswers((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
    setDraftSelections((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  }, []);

  const handleToggleQuestionOfficialLang = useCallback((questionId: string) => {
    setOfficialLangOverrides((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  }, []);

  const handleResetPracticeSession = useCallback(() => {
    setDraftSelections({});
    setSubmittedAnswers({});
  }, []);

  const handleClearPracticeSubset = useCallback(() => {
    setPracticeSubsetIds([]);
    setActiveDomainId("all");
    const nextOrder = buildPracticeQuestionOrder(
      activeTrack.questions,
      practiceOrderMode,
    );
    setPracticeQuestionOrder(nextOrder);
    if (nextOrder[0]) {
      setCurrentQuestionId(nextOrder[0]);
    }
  }, [activeTrack.questions, practiceOrderMode]);

  // Exam mode handlers
  const handleStartExam = useCallback(() => {
    clearExamSession(activeTrack.id);
    setSavedExamSession(null);
    const nextSession = createExamSession(activeTrack, {
      examSet: selectedExamSet,
      shuffle: examShuffleEnabled,
    });
    setExamSession(nextSession);
    setExamCurrentQuestionId(nextSession.questions[0]?.id ?? "");
    setExamAnswers({});
    setExamFlags({});
    setExamRemainingSeconds(nextSession.durationSeconds);
    setExamIsPaused(false);
    setExamReport(null);
  }, [activeTrack, selectedExamSet, examShuffleEnabled]);

  const handleResumeSavedExam = useCallback(() => {
    if (!savedExamSession) {
      return;
    }
    const questionsById = new Map(activeTrack.questions.map((q) => [q.id, q]));
    const restoredQuestions = savedExamSession.questionOrder
      .map((id) => questionsById.get(id))
      .filter((q): q is ExamQuestion => q !== undefined);

    if (restoredQuestions.length !== savedExamSession.questionOrder.length) {
      clearExamSession(activeTrack.id);
      setSavedExamSession(null);
      return;
    }

    const restoredSession: ExamSession = {
      trackId: activeTrack.id,
      examSet: savedExamSession.examSet,
      questions: restoredQuestions,
      durationSeconds: savedExamSession.durationSeconds,
      passingScorePercent: activeTrack.passingScorePercent,
      shuffled: savedExamSession.shuffled,
    };

    const currentQ =
      restoredQuestions[savedExamSession.currentIndex] ?? restoredQuestions[0];

    setSelectedExamSet(savedExamSession.examSet);
    setExamSession(restoredSession);
    setExamCurrentQuestionId(currentQ?.id ?? "");
    setExamAnswers(savedExamSession.answers);
    setExamFlags(savedExamSession.flags);
    setExamRemainingSeconds(savedExamSession.remainingSeconds);
    setExamIsPaused(savedExamSession.isPaused);
    setExamReport(null);
    setSavedExamSession(null);
  }, [activeTrack, savedExamSession]);

  const handleDiscardSavedExam = useCallback(() => {
    clearExamSession(activeTrack.id);
    setSavedExamSession(null);
  }, [activeTrack.id]);

  const handleToggleExamOption = useCallback(
    (question: ExamQuestion, optionId: string) => {
      setExamAnswers((prev) => {
        const current = prev[question.id] ?? [];
        if (question.type === "multiple-select") {
          const exists = current.includes(optionId);
          const next = exists
            ? current.filter((id) => id !== optionId)
            : [...current, optionId];
          return { ...prev, [question.id]: next };
        }
        return { ...prev, [question.id]: [optionId] };
      });
    },
    [],
  );

  const handleToggleExamFlag = useCallback((questionId: string) => {
    setExamFlags((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  }, []);

  const handleToggleExamPause = useCallback(() => {
    setExamIsPaused((prev) => !prev);
  }, []);

  const handleNewExamAttempt = useCallback(() => {
    clearExamSession(activeTrack.id);
    setSavedExamSession(null);
    setExamSession(null);
    setExamReport(null);
    setExamAnswers({});
    setExamFlags({});
    setExamIsPaused(false);
  }, [activeTrack.id]);

  const handlePracticeMissed = useCallback(
    (missedQuestionIds: readonly string[]) => {
      if (missedQuestionIds.length === 0) {
        return;
      }
      const missedPool = activeTrack.questions.filter((q) =>
        missedQuestionIds.includes(q.id),
      );
      const nextOrder = buildPracticeQuestionOrder(
        missedPool,
        practiceOrderMode,
      );
      setPracticeSubsetIds([...missedQuestionIds]);
      setActiveDomainId("all");
      setDraftSelections({});
      setSubmittedAnswers({});
      setPracticeQuestionOrder(nextOrder);
      if (nextOrder[0]) {
        setCurrentQuestionId(nextOrder[0]);
      }
      setSimulatorMode("practice");
      setActiveTab("simulator");
    },
    [activeTrack.questions, practiceOrderMode],
  );

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SuiteHeader apiStatus={apiStatus} />

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-5 px-3 py-5 sm:px-6 sm:py-7">
        <ExamBanner
          tracks={TRACKS}
          activeTrack={activeTrack}
          onSelectTrack={handleSelectTrack}
        />

        {/* Primary Tabs + Mode Switcher */}
        <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Workspace views"
            className="inline-flex w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 sm:w-auto"
          >
            <button
              type="button"
              id="tab-simulator"
              role="tab"
              aria-selected={activeTab === "simulator"}
              onClick={() => setActiveTab("simulator")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:flex-initial sm:text-sm ${
                activeTab === "simulator"
                  ? "bg-[var(--accent-primary)] text-[#04130d]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              {messages.tabSimulator}
            </button>
            <button
              type="button"
              id="tab-coverage"
              role="tab"
              aria-selected={activeTab === "coverage"}
              onClick={() => setActiveTab("coverage")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:flex-initial sm:text-sm ${
                activeTab === "coverage"
                  ? "bg-[var(--accent-primary)] text-[#04130d]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              {messages.tabCoverage}
            </button>
          </div>

          {activeTab === "simulator" && (
            <div
              role="group"
              aria-label={messages.modeSelectorLabel}
              className="inline-flex w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 sm:w-auto"
            >
              <button
                type="button"
                id="mode-practice-button"
                aria-pressed={simulatorMode === "practice"}
                onClick={() => setSimulatorMode("practice")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors sm:flex-initial ${
                  simulatorMode === "practice"
                    ? "bg-[var(--bg-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--border-hover)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                {messages.modePractice}
              </button>
              <button
                type="button"
                id="mode-exam-button"
                aria-pressed={simulatorMode === "exam"}
                onClick={() => setSimulatorMode("exam")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors sm:flex-initial ${
                  simulatorMode === "exam"
                    ? "bg-[var(--bg-elevated)] text-[var(--accent-info)] ring-1 ring-[var(--accent-info)]/50"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                {messages.modeExam}
              </button>
            </div>
          )}
        </div>

        {activeTab === "coverage" ? (
          <CoverageView track={activeTrack} />
        ) : simulatorMode === "practice" ? (
          <SimulatorView
            track={activeTrack}
            activeDomainId={activeDomainId}
            onDomainChange={handleDomainChange}
            practiceOrderMode={practiceOrderMode}
            orderedQuestionIds={practiceQuestionOrder}
            onTogglePracticeOrderMode={handleTogglePracticeOrderMode}
            onReshufflePractice={handleReshufflePractice}
            currentQuestionId={currentQuestionId}
            onSelectQuestion={setCurrentQuestionId}
            draftSelections={draftSelections}
            submittedAnswers={submittedAnswers}
            officialLangOverrides={officialLangOverrides}
            subsetQuestionIds={practiceSubsetIds}
            onClearSubset={handleClearPracticeSubset}
            onToggleOption={handleTogglePracticeOption}
            onSubmitAnswer={handleSubmitPracticeAnswer}
            onClearAnswer={handleClearPracticeAnswer}
            onToggleQuestionOfficialLang={handleToggleQuestionOfficialLang}
            onResetSession={handleResetPracticeSession}
          />
        ) : examReport ? (
          <ExamResultsView
            track={activeTrack}
            report={examReport}
            officialLangOverrides={officialLangOverrides}
            onToggleQuestionOfficialLang={handleToggleQuestionOfficialLang}
            onPracticeMissed={handlePracticeMissed}
            onNewAttempt={handleNewExamAttempt}
          />
        ) : (
          <ExamModeView
            track={activeTrack}
            availableExamSets={availableExamSets}
            selectedExamSet={selectedExamSet}
            onSelectExamSet={setSelectedExamSet}
            session={examSession}
            savedSession={savedExamSession}
            onResumeSavedExam={handleResumeSavedExam}
            onDiscardSavedExam={handleDiscardSavedExam}
            shuffleEnabled={examShuffleEnabled}
            onToggleShuffle={() => setExamShuffleEnabled((prev) => !prev)}
            onStartExam={handleStartExam}
            currentQuestionId={examCurrentQuestionId}
            onSelectQuestion={setExamCurrentQuestionId}
            answers={examAnswers}
            flags={examFlags}
            remainingSeconds={examRemainingSeconds}
            isPaused={examIsPaused}
            officialLangOverrides={officialLangOverrides}
            onToggleOption={handleToggleExamOption}
            onToggleFlag={handleToggleExamFlag}
            onTogglePause={handleToggleExamPause}
            onToggleQuestionOfficialLang={handleToggleQuestionOfficialLang}
            onFinishExam={() => finalizeExam()}
          />
        )}
      </main>

      <SuiteFooter />
    </div>
  );
}
export default App;
