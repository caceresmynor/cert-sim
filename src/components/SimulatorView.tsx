import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Headphones,
  Languages,
  ListOrdered,
  RotateCcw,
  Shuffle,
  XCircle,
} from "lucide-react";
import { useMemo } from "react";
import type { PracticeOrderMode } from "../engine/examEngine.ts";
import { gradeQuestion, summarizeSession } from "../engine/grading.ts";
import {
  formatAllDomainsOption,
  formatDomainOption,
} from "../i18n/index.ts";
import { useI18n } from "../i18n/I18nContext.tsx";
import type {
  CertificationTrack,
  ExamQuestion,
  Locale,
  QuestionType,
} from "../shared/trackSchema.ts";
import {
  buildAudioDownloadUrl,
  buildExamAudioDownloadUrl,
} from "../utils/audioLinks.ts";
import { InlineCodeText } from "./InlineCodeText.tsx";

interface SimulatorViewProps {
  readonly track: CertificationTrack;
  readonly activeDomainId: string;
  readonly onDomainChange: (domainId: string) => void;
  readonly practiceOrderMode: PracticeOrderMode;
  readonly orderedQuestionIds: readonly string[];
  readonly onTogglePracticeOrderMode: () => void;
  readonly onReshufflePractice: () => void;
  readonly currentQuestionId: string;
  readonly onSelectQuestion: (questionId: string) => void;
  readonly draftSelections: Readonly<Record<string, readonly string[]>>;
  readonly submittedAnswers: Readonly<Record<string, readonly string[]>>;
  readonly officialLangOverrides: Readonly<Record<string, boolean>>;
  readonly subsetQuestionIds?: readonly string[];
  readonly onClearSubset?: () => void;
  readonly onToggleOption: (question: ExamQuestion, optionId: string) => void;
  readonly onSubmitAnswer: (question: ExamQuestion) => void;
  readonly onClearAnswer: (questionId: string) => void;
  readonly onToggleQuestionOfficialLang: (questionId: string) => void;
  readonly onResetSession: () => void;
}

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"] as const;

export function SimulatorView({
  track,
  activeDomainId,
  onDomainChange,
  practiceOrderMode,
  orderedQuestionIds,
  onTogglePracticeOrderMode,
  onReshufflePractice,
  currentQuestionId,
  onSelectQuestion,
  draftSelections,
  submittedAnswers,
  officialLangOverrides,
  subsetQuestionIds,
  onClearSubset,
  onToggleOption,
  onSubmitAnswer,
  onClearAnswer,
  onToggleQuestionOfficialLang,
  onResetSession,
}: SimulatorViewProps) {
  const { locale, messages } = useI18n();

  const poolQuestions = useMemo(() => {
    if (!subsetQuestionIds || subsetQuestionIds.length === 0) {
      return track.questions;
    }
    const subsetSet = new Set(subsetQuestionIds);
    return track.questions.filter((q) => subsetSet.has(q.id));
  }, [track.questions, subsetQuestionIds]);

  const filteredQuestions = useMemo(() => {
    const domainPool =
      activeDomainId === "all"
        ? poolQuestions
        : poolQuestions.filter((q) => q.domainId === activeDomainId);

    if (orderedQuestionIds.length === 0) {
      return domainPool;
    }

    const byId = new Map(domainPool.map((q) => [q.id, q]));
    const ordered: ExamQuestion[] = [];
    const seen = new Set<string>();

    for (const id of orderedQuestionIds) {
      const match = byId.get(id);
      if (match && !seen.has(id)) {
        ordered.push(match);
        seen.add(id);
      }
    }

    for (const question of domainPool) {
      if (!seen.has(question.id)) {
        ordered.push(question);
      }
    }

    return ordered;
  }, [poolQuestions, activeDomainId, orderedQuestionIds]);

  const currentIndex = useMemo(() => {
    const idx = filteredQuestions.findIndex((q) => q.id === currentQuestionId);
    return idx >= 0 ? idx : 0;
  }, [filteredQuestions, currentQuestionId]);

  const currentQuestion = filteredQuestions[currentIndex];

  const domainQuestionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const question of poolQuestions) {
      counts.set(question.domainId, (counts.get(question.domainId) ?? 0) + 1);
    }
    return counts;
  }, [poolQuestions]);

  const sessionSummary = useMemo(
    () => summarizeSession(poolQuestions, submittedAnswers),
    [poolQuestions, submittedAnswers],
  );

  const isSubsetActive = Boolean(subsetQuestionIds && subsetQuestionIds.length > 0);

  if (!currentQuestion) {
    return null;
  }

  const currentDomain = track.domains.find(
    (domain) => domain.id === currentQuestion.domainId,
  );

  const showOfficialLangButton = locale !== track.officialExamLanguage;
  const isViewingOfficialLang =
    showOfficialLangButton && Boolean(officialLangOverrides[currentQuestion.id]);
  const questionLocale: Locale = isViewingOfficialLang
    ? track.officialExamLanguage
    : locale;

  const submittedSelection = submittedAnswers[currentQuestion.id];
  const isSubmitted = Boolean(submittedSelection && submittedSelection.length > 0);
  const activeSelection = isSubmitted
    ? (submittedSelection ?? [])
    : (draftSelections[currentQuestion.id] ?? []);

  const gradeResult = isSubmitted
    ? gradeQuestion(currentQuestion, activeSelection)
    : null;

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

  const officialToggleLabel = isViewingOfficialLang
    ? locale === "es"
      ? messages.backToSpanish
      : messages.backToEnglish
    : track.officialExamLanguage === "en"
      ? messages.viewInOfficialEn
      : messages.viewInOfficialEs;

  const prevQuestion = filteredQuestions[currentIndex - 1];
  const nextQuestion = filteredQuestions[currentIndex + 1];

  return (
    <div className="space-y-4">
      {isSubsetActive && onClearSubset && (
        <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--accent-warn)]/40 bg-[var(--accent-warn)]/10 px-4 py-2.5 text-xs">
          <span className="font-medium text-[var(--accent-warn)]">
            {messages.practiceSubsetNoticePrefix} {poolQuestions.length}{" "}
            {messages.practiceSubsetNoticeSuffix}
          </span>
          <button
            type="button"
            id="clear-practice-subset-button"
            onClick={onClearSubset}
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)]"
          >
            {messages.practiceReturnFullBank}
          </button>
        </div>
      )}

      {/* Control strip: domain filter + order controls + audio drill + live score */}
      <div className="no-print flex flex-col gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
              <label
                htmlFor="domain-filter"
                className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]"
              >
                {messages.domainFilterLabel}
              </label>
              <select
                id="domain-filter"
                value={activeDomainId}
                onChange={(event) => onDomainChange(event.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:w-80"
              >
                <option value="all">
                  {formatAllDomainsOption(
                    messages.domainFilterAll,
                    poolQuestions.length,
                    locale,
                  )}
                </option>
                {track.domains
                  .filter((domain) => (domainQuestionCounts.get(domain.id) ?? 0) > 0)
                  .map((domain) => (
                    <option key={domain.id} value={domain.id}>
                      {formatDomainOption(
                        domain.code,
                        domain.name[locale],
                        domainQuestionCounts.get(domain.id) ?? 0,
                        locale,
                      )}
                    </option>
                  ))}
              </select>
            </div>

            {(() => {
              const selectedDomain =
                activeDomainId === "all"
                  ? undefined
                  : track.domains.find((domain) => domain.id === activeDomainId);
              const audioUrl = selectedDomain
                ? buildAudioDownloadUrl(track, locale, selectedDomain.code)
                : buildExamAudioDownloadUrl(track, locale, 1);
              if (!audioUrl) {
                return null;
              }
              const audioLabel = selectedDomain
                ? `${messages.audioDownloadDomainPrefix} ${selectedDomain.code} (${locale.toUpperCase()})`
                : `${messages.audioDownloadExamPrefix} 1 (${locale.toUpperCase()})`;
              return (
                <a
                  id="practice-audio-download-link"
                  href={audioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--accent-info)] transition-colors hover:border-[var(--accent-info)]/60"
                >
                  <Headphones className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{audioLabel}</span>
                </a>
              );
            })()}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 lg:justify-end">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                id="practice-order-toggle-button"
                aria-label={messages.practiceOrderToggleLabel}
                aria-pressed={practiceOrderMode === "random"}
                onClick={onTogglePracticeOrderMode}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors ${
                  practiceOrderMode === "random"
                    ? "border-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                }`}
              >
                {practiceOrderMode === "random" ? (
                  <>
                    <Shuffle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{messages.practiceOrderRandom}</span>
                  </>
                ) : (
                  <>
                    <ListOrdered className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{messages.practiceOrderSequential}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                id="practice-shuffle-button"
                onClick={onReshufflePractice}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
              >
                <Shuffle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{messages.practiceShuffleButton}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 font-mono text-xs">
                <span className="text-[var(--text-muted)]">{messages.liveScoreLabel}:</span>
                <span className="font-semibold text-[var(--accent-primary)]">
                  {sessionSummary.correctCount}/{sessionSummary.answeredCount}
                </span>
                <span className="text-[var(--text-secondary)]">
                  ({sessionSummary.accuracyPercent}%)
                </span>
              </div>

              {sessionSummary.answeredCount > 0 && (
                <button
                  type="button"
                  id="reset-session-button"
                  onClick={onResetSession}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  {messages.resetSessionButton}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Question Card */}
      <article className="print-surface rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="font-semibold text-[var(--text-primary)]">
              {messages.questionCounterPrefix} {currentIndex + 1} {messages.questionOf}{" "}
              {filteredQuestions.length}
            </span>
            <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]">
              {currentQuestion.id}
            </span>
            <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--accent-info)]">
              {messages.domainBadgePrefix} {currentDomain?.code ?? "?"} ·{" "}
              {messages.objectiveBadgePrefix} {currentQuestion.objectiveId}
            </span>
            <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]">
              {getTypeLabel(currentQuestion.type)}
            </span>
          </div>

          {showOfficialLangButton && (
            <button
              type="button"
              id="toggle-question-official-lang"
              onClick={() => onToggleQuestionOfficialLang(currentQuestion.id)}
              aria-pressed={isViewingOfficialLang}
              className={`no-print inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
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

        {isViewingOfficialLang && (
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-[var(--accent-info)]/30 bg-[var(--accent-info)]/10 px-2.5 py-1 font-mono text-[11px] text-[var(--accent-info)]">
            {messages.viewingOfficialBadge}: {track.officialExamLanguage.toUpperCase()}
          </div>
        )}

        <div className="mt-4 space-y-4">
          <div className="space-y-1.5">
            <p className="print-text-primary text-sm font-medium leading-relaxed text-[var(--text-primary)] sm:text-base">
              <InlineCodeText text={currentQuestion.prompt[questionLocale]} />
            </p>
            <p className="font-mono text-[11px] text-[var(--text-muted)]">
              {currentQuestion.type === "multiple-select"
                ? messages.selectMultipleHint
                : messages.selectOneHint}
            </p>
          </div>

          {currentQuestion.codeSnippet && (
            <div className="print-code-box overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
              <div className="border-b border-[var(--border-subtle)] px-3 py-1.5 font-mono text-[11px] text-[var(--text-muted)]">
                {messages.codeSnippetLabel}
              </div>
              <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-[var(--text-primary)] sm:text-[13px]">
                <code>{currentQuestion.codeSnippet}</code>
              </pre>
            </div>
          )}

          {/* Answer Options */}
          <div
            role={currentQuestion.type === "multiple-select" ? "group" : "radiogroup"}
            aria-label={currentQuestion.prompt[questionLocale]}
            className="space-y-2.5"
          >
            {currentQuestion.options.map((option, index) => {
              const isSelected = activeSelection.includes(option.id);
              const isCorrectOption = currentQuestion.correctOptionIds.includes(option.id);
              const letter = OPTION_LETTERS[index] ?? String(index + 1);

              let containerStyle =
                "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-hover)]";
              let badgeStyle =
                "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]";

              if (isSubmitted) {
                if (isCorrectOption) {
                  containerStyle =
                    "border-[var(--accent-primary)]/70 bg-[var(--accent-primary)]/10";
                  badgeStyle =
                    "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[#04130d]";
                } else if (isSelected) {
                  containerStyle =
                    "border-[var(--accent-danger)]/70 bg-[var(--accent-danger)]/10";
                  badgeStyle =
                    "border-[var(--accent-danger)] bg-[var(--accent-danger)] text-white";
                }
              } else if (isSelected) {
                containerStyle =
                  "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10";
                badgeStyle =
                  "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[#04130d]";
              }

              return (
                <button
                  key={option.id}
                  type="button"
                  id={`option-${currentQuestion.id}-${option.id}`}
                  disabled={isSubmitted}
                  aria-pressed={isSelected}
                  onClick={() => onToggleOption(currentQuestion, option.id)}
                  className={`flex w-full items-start gap-3 rounded-lg border px-3.5 py-3 text-left transition-colors disabled:cursor-default ${containerStyle}`}
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border font-mono text-xs font-semibold ${
                      currentQuestion.type === "multiple-select"
                        ? "rounded"
                        : "rounded-full"
                    } ${badgeStyle}`}
                  >
                    {letter}
                  </span>
                  <span className="min-w-0 flex-1 text-xs leading-relaxed text-[var(--text-primary)] sm:text-sm">
                    <InlineCodeText text={option.text[questionLocale]} />
                  </span>
                  {isSubmitted && isCorrectOption && (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                  )}
                  {isSubmitted && !isCorrectOption && isSelected && (
                    <XCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-danger)]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Action Bar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2.5 pt-2">
            <div className="flex items-center gap-2">
              {!isSubmitted ? (
                <button
                  type="button"
                  id="check-answer-button"
                  disabled={activeSelection.length === 0}
                  onClick={() => onSubmitAnswer(currentQuestion)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[#04130d] transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                >
                  {messages.checkAnswerButton}
                </button>
              ) : (
                <button
                  type="button"
                  id="retry-question-button"
                  onClick={() => onClearAnswer(currentQuestion.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] sm:text-sm"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  {messages.clearSelectionButton}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                id="prev-question-button"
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
                id="next-question-button"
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

          {/* Verified Feedback Box */}
          {gradeResult && (
            <section
              aria-live="polite"
              className={`print-avoid-break rounded-xl border p-4 ${
                gradeResult.isCorrect
                  ? "border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/5"
                  : "border-[var(--accent-danger)]/40 bg-[var(--accent-danger)]/5"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {gradeResult.isCorrect ? (
                    <CheckCircle2
                      className="h-4 w-4 text-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="h-4 w-4 text-[var(--accent-danger)]"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`text-sm font-semibold ${
                      gradeResult.isCorrect
                        ? "text-[var(--accent-primary)]"
                        : "text-[var(--accent-danger)]"
                    }`}
                  >
                    {gradeResult.isCorrect
                      ? messages.resultCorrect
                      : messages.resultIncorrect}
                  </span>
                </div>

                <a
                  href={currentQuestion.officialDocUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-xs text-[var(--accent-info)] transition-colors hover:border-[var(--accent-info)]/60"
                >
                  {messages.officialSourceLink}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-3 space-y-2.5 text-xs leading-relaxed sm:text-sm">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    {messages.explanationLabel}
                  </p>
                  <p className="mt-1 text-[var(--text-primary)]">
                    <InlineCodeText text={currentQuestion.explanation[questionLocale]} />
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-primary)]">
                    {messages.verifiedFactLabel} · {currentQuestion.officialDocTitle}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    <InlineCodeText text={currentQuestion.verifiedFact[questionLocale]} />
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>
      </article>

      {/* Compact Question Navigator */}
      <nav
        aria-label={messages.questionNavLabel}
        className="no-print rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
      >
        <div className="flex flex-wrap gap-1.5">
          {filteredQuestions.map((question, index) => {
            const submitted = submittedAnswers[question.id];
            const isCurrent = question.id === currentQuestion.id;
            const hasSubmitted = Boolean(submitted && submitted.length > 0);
            const passed =
              hasSubmitted && gradeQuestion(question, submitted ?? []).isCorrect;

            let pillClass =
              "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]";

            if (hasSubmitted && passed) {
              pillClass =
                "border-[var(--accent-primary)]/60 bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]";
            } else if (hasSubmitted && !passed) {
              pillClass =
                "border-[var(--accent-danger)]/60 bg-[var(--accent-danger)]/15 text-[var(--accent-danger)]";
            }

            if (isCurrent) {
              pillClass += " ring-2 ring-[var(--accent-info)]/70";
            }

            return (
              <button
                key={question.id}
                type="button"
                onClick={() => onSelectQuestion(question.id)}
                aria-current={isCurrent ? "step" : undefined}
                title={question.id}
                className={`h-8 min-w-8 rounded-md border px-2 font-mono text-xs font-medium transition-colors ${pillClass}`}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
