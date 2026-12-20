import { ClipboardCheck, Layers, Sparkles } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CoverageView } from "./components/CoverageView.tsx";
import { ExamBanner } from "./components/ExamBanner.tsx";
import { SimulatorView } from "./components/SimulatorView.tsx";
import { SuiteFooter } from "./components/SuiteFooter.tsx";
import { SuiteHeader, type ApiHealthState } from "./components/SuiteHeader.tsx";
import { useI18n } from "./i18n/I18nContext.tsx";
import type { ExamQuestion } from "./shared/trackSchema.ts";
import { getDefaultTrack, getTrackById, TRACKS } from "./tracks/registry.ts";

type ActiveTab = "simulator" | "coverage";

interface HealthPayload {
  readonly status?: unknown;
}

export function App() {
  const { messages } = useI18n();
  const [apiStatus, setApiStatus] = useState<ApiHealthState>("checking");
  const [activeTrackId, setActiveTrackId] = useState<string>(() => getDefaultTrack().id);
  const [activeTab, setActiveTab] = useState<ActiveTab>("simulator");
  const [activeDomainId, setActiveDomainId] = useState<string>("all");
  const [currentQuestionId, setCurrentQuestionId] = useState<string>(
    () => getDefaultTrack().questions[0]?.id ?? "",
  );
  const [draftSelections, setDraftSelections] = useState<
    Record<string, readonly string[]>
  >({});
  const [submittedAnswers, setSubmittedAnswers] = useState<
    Record<string, readonly string[]>
  >({});
  const [officialLangOverrides, setOfficialLangOverrides] = useState<
    Record<string, boolean>
  >({});

  const activeTrack = useMemo(
    () => getTrackById(activeTrackId) ?? getDefaultTrack(),
    [activeTrackId],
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

  const handleSelectTrack = useCallback((trackId: string) => {
    const nextTrack = getTrackById(trackId);
    if (!nextTrack) {
      return;
    }
    setActiveTrackId(nextTrack.id);
    setActiveDomainId("all");
    setCurrentQuestionId(nextTrack.questions[0]?.id ?? "");
  }, []);

  const handleDomainChange = useCallback(
    (domainId: string) => {
      setActiveDomainId(domainId);
      const matching =
        domainId === "all"
          ? activeTrack.questions
          : activeTrack.questions.filter((q) => q.domainId === domainId);
      if (matching[0]) {
        setCurrentQuestionId(matching[0].id);
      }
    },
    [activeTrack.questions],
  );

  const handleToggleOption = useCallback(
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

  const handleSubmitAnswer = useCallback(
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

  const handleClearAnswer = useCallback((questionId: string) => {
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

  const handleResetSession = useCallback(() => {
    setDraftSelections({});
    setSubmittedAnswers({});
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SuiteHeader apiStatus={apiStatus} />

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-5 px-3 py-5 sm:px-6 sm:py-7">
        <ExamBanner
          tracks={TRACKS}
          activeTrack={activeTrack}
          onSelectTrack={handleSelectTrack}
        />

        {/* Two clean mobile-friendly primary tabs */}
        <div
          role="tablist"
          aria-label="Workspace views"
          className="no-print inline-flex w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 sm:w-auto"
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

        {activeTab === "simulator" ? (
          <SimulatorView
            track={activeTrack}
            activeDomainId={activeDomainId}
            onDomainChange={handleDomainChange}
            currentQuestionId={currentQuestionId}
            onSelectQuestion={setCurrentQuestionId}
            draftSelections={draftSelections}
            submittedAnswers={submittedAnswers}
            officialLangOverrides={officialLangOverrides}
            onToggleOption={handleToggleOption}
            onSubmitAnswer={handleSubmitAnswer}
            onClearAnswer={handleClearAnswer}
            onToggleQuestionOfficialLang={handleToggleQuestionOfficialLang}
            onResetSession={handleResetSession}
          />
        ) : (
          <CoverageView track={activeTrack} />
        )}

        {/* Subtle Phase 2 note */}
        <aside className="no-print flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-3.5 text-xs text-[var(--text-secondary)]">
          <Sparkles
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-warn)]"
            aria-hidden="true"
          />
          <div>
            <span className="font-mono font-semibold text-[var(--text-primary)]">
              {messages.phase2BannerTitle}:
            </span>{" "}
            {messages.phase2BannerBody}
          </div>
        </aside>
      </main>

      <SuiteFooter />
    </div>
  );
}
export default App;
