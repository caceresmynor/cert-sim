import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Languages,
  Pause,
  Play,
  Shuffle,
  Timer,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  computeExamProgress,
  formatTimer,
  type AvailableExamOption,
  type ExamSession,
  type ExamSetSelection,
} from "../engine/examEngine.ts";
import { formatQuestionCount } from "../i18n/index.ts";
import { useI18n } from "../i18n/I18nContext.tsx";
import type {
  CertificationTrack,
  ExamQuestion,
  Locale,
  QuestionType,
} from "../shared/trackSchema.ts";
import type { PersistedExamSession } from "../utils/examStorage.ts";
import { InlineCodeText } from "./InlineCodeText.tsx";

type MapFilter = "all" | "flagged" | "unanswered";

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"] as const;

interface ExamModeViewProps {
  readonly track: CertificationTrack;
  readonly availableExamSets: readonly AvailableExamOption[];
  readonly selectedExamSet: ExamSetSelection;
  readonly onSelectExamSet: (examSet: ExamSetSelection) => void;
  readonly session: ExamSession | null;
  readonly savedSession: PersistedExamSession | null;
  readonly onResumeSavedExam: () => void;
  readonly onDiscardSavedExam: () => void;
  readonly shuffleEnabled: boolean;
  readonly onToggleShuffle: () => void;
  readonly onStartExam: () => void;
  readonly currentQuestionId: string;
  readonly onSelectQuestion: (questionId: string) => void;
  readonly answers: Readonly<Record<string, readonly string[]>>;
  readonly flags: Readonly<Record<string, boolean>>;
  readonly remainingSeconds: number;
  readonly isPaused: boolean;
  readonly officialLangOverrides: Readonly<Record<string, boolean>>;
  readonly onToggleOption: (question: ExamQuestion, optionId: string) => void;
  readonly onToggleFlag: (questionId: string) => void;
  readonly onTogglePause: () => void;
  readonly onToggleQuestionOfficialLang: (questionId: string) => void;
  readonly onFinishExam: () => void;
}

export function ExamModeView({
  track,
  availableExamSets,
  selectedExamSet,
  onSelectExamSet,
  session,
  savedSession,
  onResumeSavedExam,
  onDiscardSavedExam,
  shuffleEnabled,
  onToggleShuffle,
  onStartExam,
  currentQuestionId,
  onSelectQuestion,
  answers,
  flags,
  remainingSeconds,
  isPaused,
  officialLangOverrides,
  onToggleOption,
  onToggleFlag,
  onTogglePause,
  onToggleQuestionOfficialLang,
  onFinishExam,
}: ExamModeViewProps) {
  const { locale, messages } = useI18n();
  const [mapFilter, setMapFilter] = useState<MapFilter>("all");
  const [showConfirmFinish, setShowConfirmFinish] = useState<boolean>(false);

  const sessionQuestions = session?.questions ?? [];
  const progress = useMemo(
    () => computeExamProgress(sessionQuestions, answers, flags),
    [sessionQuestions, answers, flags],
  );

  const currentIndex = useMemo(() => {
    const idx = sessionQuestions.findIndex((q) => q.id === currentQuestionId);
    return idx >= 0 ? idx : 0;
  }, [sessionQuestions, currentQuestionId]);

  const filteredMapEntries = useMemo(() => {
    return sessionQuestions
      .map((question, index) => ({ question, index }))
      .filter(({ question }) => {
        if (mapFilter === "flagged") {
          return Boolean(flags[question.id]);
        }
        if (mapFilter === "unanswered") {
          const selected = answers[question.id];
          return !selected || selected.length === 0;
        }
        return true;
      });
  }, [sessionQuestions, mapFilter, flags, answers]);

  const formatExamSetLabel = (examSet: ExamSetSelection): string => {
    if (examSet === "random") {
      return messages.examSetRandomLabel;
    }
    return `${messages.examSetNumberPrefix} ${examSet}`;
  };

  if (!session) {
    const savedAnsweredCount = savedSession
      ? Object.values(savedSession.answers).filter((ids) => ids.length > 0).length
      : 0;
    const activeExamOption =
      availableExamSets.find((item) => item.id === selectedExamSet) ??
      availableExamSets[0];
    const selectedQuestionCount =
      activeExamOption?.questionCount ?? track.questions.length;
    const isRandomExam = selectedExamSet === "random";

    return (
      <div className="space-y-4">
        {savedSession && (
          <section
            id="saved-exam-resume-card"
            className="rounded-xl border border-[var(--accent-info)]/50 bg-[var(--accent-info)]/10 p-4 sm:p-5"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  {messages.examResumeCardTitle} ({formatExamSetLabel(savedSession.examSet)})
                </h3>
                <p className="font-mono text-xs text-[var(--text-secondary)]">
                  {messages.examAnsweredCounter}: {savedAnsweredCount}/
                  {savedSession.questionOrder.length} · {messages.examTimerLabel}:{" "}
                  <span className="font-semibold text-[var(--accent-info)]">
                    {formatTimer(savedSession.remainingSeconds)}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  id="resume-saved-exam-button"
                  onClick={onResumeSavedExam}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-[#04130d] transition-colors hover:bg-[var(--accent-hover)]"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  {messages.examResumeSavedButton}
                </button>
                <button
                  type="button"
                  id="discard-saved-exam-button"
                  onClick={onDiscardSavedExam}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                >
                  {messages.examDiscardSavedButton}
                </button>
              </div>
            </div>
          </section>
        )}

        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <div className="max-w-2xl space-y-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 font-mono text-xs text-[var(--accent-info)]">
                <Timer className="h-4 w-4" aria-hidden="true" />
                <span>{track.examCode}</span>
              </div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)] sm:text-xl">
                {messages.examStartHeading}
              </h2>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                {messages.examStartSubtitle}
              </p>
            </div>

            {availableExamSets.length > 0 && (
              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  {messages.examSetSelectorLabel}
                </p>
                <div
                  role="radiogroup"
                  aria-label={messages.examSetSelectorLabel}
                  className="flex flex-wrap gap-2"
                >
                  {availableExamSets.map((option) => {
                    const isSelected = option.id === selectedExamSet;
                    return (
                      <button
                        key={String(option.id)}
                        type="button"
                        id={`exam-set-option-${String(option.id)}`}
                        aria-pressed={isSelected}
                        onClick={() => onSelectExamSet(option.id)}
                        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 font-mono text-xs transition-colors ${
                          isSelected
                            ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/15 font-semibold text-[var(--accent-primary)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <span>{formatExamSetLabel(option.id)}</span>
                        <span className="text-[11px] opacity-80">
                          · {formatQuestionCount(option.questionCount, locale)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  {messages.examRuleQuestionsLabel}
                </dt>
                <dd className="mt-1 font-mono text-base font-semibold text-[var(--text-primary)]">
                  {selectedQuestionCount}
                </dd>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  {messages.examRuleDurationLabel}
                </dt>
                <dd className="mt-1 font-mono text-base font-semibold text-[var(--text-primary)]">
                  {track.examDurationMinutes} {messages.bannerDurationMinutes}
                </dd>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  {messages.examRulePassingLabel}
                </dt>
                <dd className="mt-1 font-mono text-base font-semibold text-[var(--accent-primary)]">
                  ≥ {track.passingScorePercent}%
                </dd>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  {messages.examRuleFeedbackLabel}
                </dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-[var(--text-secondary)]">
                  {messages.examRuleFeedbackValue}
                </dd>
              </div>
            </dl>

            <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <label
                htmlFor="exam-shuffle-toggle"
                className="inline-flex cursor-pointer items-center gap-2.5 text-xs text-[var(--text-secondary)] sm:text-sm"
              >
                <input
                  id="exam-shuffle-toggle"
                  type="checkbox"
                  checked={isRandomExam ? true : shuffleEnabled}
                  disabled={isRandomExam}
                  onChange={onToggleShuffle}
                  className="h-4 w-4 rounded border-[var(--border-subtle)] bg-[var(--bg-elevated)] accent-[var(--accent-primary)] disabled:opacity-60"
                />
                <Shuffle className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                <span>{messages.examShuffleToggleLabel}</span>
              </label>

              <button
                type="button"
                id="start-exam-button"
                onClick={onStartExam}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-[#04130d] transition-colors hover:bg-[var(--accent-hover)] sm:text-sm"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                {messages.examStartButton}
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const currentQuestion = sessionQuestions[currentIndex];
  if (!currentQuestion) {
    return null;
  }

  const currentDomain = track.domains.find(
    (domain) => domain.id === currentQuestion.domainId,
  );
  const activeSelection = answers[currentQuestion.id] ?? [];
  const isFlagged = Boolean(flags[currentQuestion.id]);

  const showOfficialLangButton = locale !== track.officialExamLanguage;
  const isViewingOfficialLang =
    showOfficialLangButton && Boolean(officialLangOverrides[currentQuestion.id]);
  const questionLocale: Locale = isViewingOfficialLang
    ? track.officialExamLanguage
    : locale;

  const officialToggleLabel = isViewingOfficialLang
    ? locale === "es"
      ? messages.backToSpanish
      : messages.backToEnglish
    : track.officialExamLanguage === "en"
      ? messages.viewInOfficialEn
      : messages.viewInOfficialEs;

  const getTypeLabel = (type: QuestionType): string => {
    switch (type) {
      case "single-choice":
        return messages.typeSingleChoice;
      case "multiple-select":
        return messages.typeMultipleSelect;
      case "true-false":
        return messages.typeTrueFalse;
    }
  };

  const timerUrgencyClass =
    remainingSeconds < 180
      ? "border-[var(--accent-danger)]/50 bg-[var(--accent-danger)]/10 text-[var(--accent-danger)]"
      : remainingSeconds < 600
        ? "border-[var(--accent-warn)]/50 bg-[var(--accent-warn)]/10 text-[var(--accent-warn)]"
        : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]";

  const prevQuestion = sessionQuestions[currentIndex - 1];
  const nextQuestion = sessionQuestions[currentIndex + 1];

  const handleRequestFinish = () => {
    if (progress.unansweredCount > 0 || progress.flaggedCount > 0) {
      setShowConfirmFinish(true);
    } else {
      onFinishExam();
    }
  };

  return (
    <div className="space-y-4">
      {/* Live Exam Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:px-4">
        <div className="flex flex-wrap items-center gap-2">
          <div
            id="exam-timer-display"
            aria-label={messages.examTimerLabel}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold sm:text-sm ${timerUrgencyClass}`}
          >
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{formatTimer(remainingSeconds)}</span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-secondary)]">
            <span>{messages.examAnsweredCounter}</span>
            <span className="font-semibold text-[var(--accent-primary)]">
              {progress.answeredCount}/{progress.totalQuestions}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            id="exam-pause-button"
            onClick={onTogglePause}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
          >
            {isPaused ? (
              <>
                <Play className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                {messages.examResumeButton}
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                {messages.examPauseButton}
              </>
            )}
          </button>

          <button
            type="button"
            id="exam-finish-button"
            onClick={handleRequestFinish}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-semibold text-[#04130d] transition-colors hover:bg-[var(--accent-hover)]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {messages.examFinishButton}
          </button>
        </div>
      </div>

      {/* Inline Finish Confirmation Panel */}
      {showConfirmFinish && (
        <section
          role="alertdialog"
          aria-labelledby="exam-confirm-title"
          className="rounded-xl border border-[var(--accent-warn)]/50 bg-[var(--bg-surface)] p-4 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-warn)]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 space-y-3">
              <div>
                <h3
                  id="exam-confirm-title"
                  className="text-sm font-semibold text-[var(--text-primary)]"
                >
                  {messages.examConfirmTitle}
                </h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {messages.examConfirmBody}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 font-mono text-xs">
                <span className="rounded-md border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 px-2.5 py-1 text-[var(--accent-primary)]">
                  {messages.examConfirmAnswered}: {progress.answeredCount}
                </span>
                <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[var(--text-secondary)]">
                  {messages.examConfirmUnanswered}: {progress.unansweredCount}
                </span>
                <span className="rounded-md border border-[var(--accent-warn)]/40 bg-[var(--accent-warn)]/10 px-2.5 py-1 text-[var(--accent-warn)]">
                  {messages.examConfirmFlagged}: {progress.flaggedCount}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  id="exam-confirm-submit-button"
                  onClick={() => {
                    setShowConfirmFinish(false);
                    onFinishExam();
                  }}
                  className="rounded-lg bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-semibold text-[#04130d] transition-colors hover:bg-[var(--accent-hover)]"
                >
                  {messages.examConfirmSubmit}
                </button>
                <button
                  type="button"
                  id="exam-confirm-cancel-button"
                  onClick={() => setShowConfirmFinish(false)}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                >
                  {messages.examConfirmCancel}
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Paused Curtain OR Active Question Card */}
      {isPaused ? (
        <section
          aria-live="polite"
          className="flex flex-col items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-14 text-center"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--accent-warn)]">
            <Pause className="h-5 w-5" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-base font-semibold text-[var(--text-primary)]">
            {messages.examPausedTitle}
          </h3>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
            {messages.examPausedBody}
          </p>
          <button
            type="button"
            id="exam-curtain-resume-button"
            onClick={onTogglePause}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[#04130d] transition-colors hover:bg-[var(--accent-hover)] sm:text-sm"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            {messages.examResumeButton}
          </button>
        </section>
      ) : (
        <article className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span className="font-semibold text-[var(--text-primary)]">
                {messages.questionCounterPrefix} {currentIndex + 1} {messages.questionOf}{" "}
                {sessionQuestions.length}
              </span>
              <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--accent-info)]">
                {messages.domainBadgePrefix} {currentDomain?.code ?? "?"}
              </span>
              <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]">
                {getTypeLabel(currentQuestion.type)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                id="exam-flag-question-button"
                onClick={() => onToggleFlag(currentQuestion.id)}
                aria-pressed={isFlagged}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  isFlagged
                    ? "border-[var(--accent-warn)]/60 bg-[var(--accent-warn)]/15 text-[var(--accent-warn)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                {isFlagged ? messages.examFlaggedButton : messages.examFlagButton}
              </button>

              {showOfficialLangButton && (
                <button
                  type="button"
                  id="exam-toggle-official-lang"
                  onClick={() => onToggleQuestionOfficialLang(currentQuestion.id)}
                  aria-pressed={isViewingOfficialLang}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    isViewingOfficialLang
                      ? "border-[var(--accent-info)]/50 bg-[var(--accent-info)]/10 text-[var(--accent-info)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                  {officialToggleLabel}
                </button>
              )}
            </div>
          </div>

          {isViewingOfficialLang && (
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-[var(--accent-info)]/30 bg-[var(--accent-info)]/10 px-2.5 py-1 font-mono text-[11px] text-[var(--accent-info)]">
              {messages.viewingOfficialBadge}: {track.officialExamLanguage.toUpperCase()}
            </div>
          )}

          <div className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <p className="text-sm font-medium leading-relaxed text-[var(--text-primary)] sm:text-base">
                <InlineCodeText text={currentQuestion.prompt[questionLocale]} />
              </p>
              <p className="font-mono text-[11px] text-[var(--text-muted)]">
                {currentQuestion.type === "multiple-select"
                  ? messages.selectMultipleHint
                  : messages.selectOneHint}
              </p>
            </div>

            {currentQuestion.codeSnippet && (
              <div className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                <div className="border-b border-[var(--border-subtle)] px-3 py-1.5 font-mono text-[11px] text-[var(--text-muted)]">
                  {messages.codeSnippetLabel}
                </div>
                <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-[var(--text-primary)] sm:text-[13px]">
                  <code>{currentQuestion.codeSnippet}</code>
                </pre>
              </div>
            )}

            {/* Answer Options — No immediate feedback in Exam mode */}
            <div
              role={currentQuestion.type === "multiple-select" ? "group" : "radiogroup"}
              aria-label={currentQuestion.prompt[questionLocale]}
              className="space-y-2.5"
            >
              {currentQuestion.options.map((option, index) => {
                const isSelected = activeSelection.includes(option.id);
                const letter = OPTION_LETTERS[index] ?? String(index + 1);

                return (
                  <button
                    key={option.id}
                    type="button"
                    id={`exam-option-${currentQuestion.id}-${option.id}`}
                    aria-pressed={isSelected}
                    onClick={() => onToggleOption(currentQuestion, option.id)}
                    className={`flex w-full items-start gap-3 rounded-lg border px-3.5 py-3 text-left transition-colors ${
                      isSelected
                        ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                        : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-hover)]"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border font-mono text-xs font-semibold ${
                        currentQuestion.type === "multiple-select"
                          ? "rounded"
                          : "rounded-full"
                      } ${
                        isSelected
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[#04130d]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="min-w-0 flex-1 text-xs leading-relaxed text-[var(--text-primary)] sm:text-sm">
                      <InlineCodeText text={option.text[questionLocale]} />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Prev / Next Navigation */}
            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                type="button"
                id="exam-prev-question-button"
                disabled={!prevQuestion}
                onClick={() => {
                  if (prevQuestion) {
                    onSelectQuestion(prevQuestion.id);
                  }
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                {messages.prevQuestionButton}
              </button>

              <button
                type="button"
                id="exam-next-question-button"
                disabled={!nextQuestion}
                onClick={() => {
                  if (nextQuestion) {
                    onSelectQuestion(nextQuestion.id);
                  }
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {messages.nextQuestionButton}
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </article>
      )}

      {/* Interactive Numeric Status Map with Quick Filters */}
      <nav
        aria-label={messages.questionNavLabel}
        className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 sm:p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                {
                  id: "all",
                  label: `${messages.examFilterAll} (${progress.totalQuestions})`,
                },
                {
                  id: "flagged",
                  label: `${messages.examFilterFlagged} (${progress.flaggedCount})`,
                },
                {
                  id: "unanswered",
                  label: `${messages.examFilterUnanswered} (${progress.unansweredCount})`,
                },
              ] as const
            ).map((filterItem) => (
              <button
                key={filterItem.id}
                type="button"
                onClick={() => setMapFilter(filterItem.id)}
                aria-pressed={mapFilter === filterItem.id}
                className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                  mapFilter === filterItem.id
                    ? "border-[var(--accent-info)]/60 bg-[var(--accent-info)]/15 text-[var(--accent-info)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                }`}
              >
                {filterItem.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm ring-2 ring-[var(--accent-info)]" />
              {messages.examLegendCurrent}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm border border-[var(--accent-primary)]/60 bg-[var(--accent-primary)]/20" />
              {messages.examLegendAnswered}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm border border-[var(--accent-warn)]/70 bg-[var(--accent-warn)]/20" />
              {messages.examLegendFlagged}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)]" />
              {messages.examLegendPending}
            </span>
          </div>
        </div>

        {filteredMapEntries.length === 0 ? (
          <p className="font-mono text-xs text-[var(--text-muted)]">
            {messages.examFilterEmpty}
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {filteredMapEntries.map(({ question, index }) => {
              const isCurrent = question.id === currentQuestion.id;
              const isAnswered = (answers[question.id]?.length ?? 0) > 0;
              const isItemFlagged = Boolean(flags[question.id]);

              let pillClass =
                "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]";

              if (isItemFlagged) {
                pillClass =
                  "border-[var(--accent-warn)]/70 bg-[var(--accent-warn)]/15 text-[var(--accent-warn)]";
              } else if (isAnswered) {
                pillClass =
                  "border-[var(--accent-primary)]/60 bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]";
              }

              if (isCurrent) {
                pillClass += " ring-2 ring-[var(--accent-info)]";
              }

              return (
                <button
                  key={question.id}
                  type="button"
                  disabled={isPaused}
                  onClick={() => onSelectQuestion(question.id)}
                  aria-current={isCurrent ? "step" : undefined}
                  title={question.id}
                  className={`relative h-8 min-w-8 rounded-md border px-2 font-mono text-xs font-medium transition-colors disabled:opacity-50 ${pillClass}`}
                >
                  {index + 1}
                  {isItemFlagged && isAnswered && (
                    <span
                      className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </nav>
    </div>
  );
}
