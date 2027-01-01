import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ExternalLink,
  Flag,
  Languages,
  RotateCcw,
  Target,
  XCircle,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import {
  computeReviewStatusCounts,
  filterExamReviewResults,
  formatTimer,
  type ExamReport,
  type ReviewStatusFilter,
} from "../engine/examEngine.ts";
import { formatQuestionCount } from "../i18n/index.ts";
import { useI18n } from "../i18n/I18nContext.tsx";
import type { CertificationTrack, Locale } from "../shared/trackSchema.ts";
import { InlineCodeText } from "./InlineCodeText.tsx";

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"] as const;

interface ExamResultsViewProps {
  readonly track: CertificationTrack;
  readonly report: ExamReport;
  readonly officialLangOverrides: Readonly<Record<string, boolean>>;
  readonly onToggleQuestionOfficialLang: (questionId: string) => void;
  readonly onPracticeMissed: (missedQuestionIds: readonly string[]) => void;
  readonly onNewAttempt: () => void;
}

export function ExamResultsView({
  track,
  report,
  officialLangOverrides,
  onToggleQuestionOfficialLang,
  onPracticeMissed,
  onNewAttempt,
}: ExamResultsViewProps) {
  const { locale, messages } = useI18n();
  const [reviewFilter, setReviewFilter] = useState<ReviewStatusFilter>("all");
  const [selectedDomainId, setSelectedDomainId] = useState<string>("all");
  const reviewSectionRef = useRef<HTMLElement | null>(null);

  const filterCounts = useMemo(
    () => computeReviewStatusCounts(report.questionResults, selectedDomainId),
    [report.questionResults, selectedDomainId],
  );

  const filteredResults = useMemo(
    () =>
      filterExamReviewResults(
        report.questionResults,
        reviewFilter,
        selectedDomainId,
      ),
    [report.questionResults, reviewFilter, selectedDomainId],
  );

  const handleDomainRowClick = (domainId: string) => {
    setSelectedDomainId(domainId);
    reviewSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleClearFilters = () => {
    setReviewFilter("all");
    setSelectedDomainId("all");
  };

  const domainQuestionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of report.questionResults) {
      counts.set(
        item.question.domainId,
        (counts.get(item.question.domainId) ?? 0) + 1,
      );
    }
    return counts;
  }, [report.questionResults]);

  const showOfficialLangButton = locale !== track.officialExamLanguage;

  return (
    <div className="space-y-5">
      {/* Verdict Card */}
      <section className="print-surface rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <span
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${
                report.passed
                  ? "border-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]"
                  : "border-[var(--accent-danger)]/50 bg-[var(--accent-danger)]/15 text-[var(--accent-danger)]"
              }`}
            >
              {report.passed ? (
                <Award className="h-6 w-6" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-6 w-6" aria-hidden="true" />
              )}
            </span>

            <div>
              <span
                id="exam-verdict-badge"
                className={`inline-block rounded-md border px-2.5 py-0.5 font-mono text-xs font-bold tracking-wider ${
                  report.passed
                    ? "print-badge-pass border-[var(--accent-primary)]/60 bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]"
                    : "print-badge-fail border-[var(--accent-danger)]/60 bg-[var(--accent-danger)]/15 text-[var(--accent-danger)]"
                }`}
              >
                {report.passed ? messages.examVerdictPass : messages.examVerdictFail}
              </span>
              <p className="mt-1 font-mono text-xs text-[var(--text-secondary)]">
                {messages.examPassingMinLabel}: ≥ {report.passingScorePercent}%
              </p>
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            {report.incorrectQuestionIds.length > 0 && (
              <button
                type="button"
                id="practice-missed-button"
                onClick={() => onPracticeMissed(report.incorrectQuestionIds)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-[#04130d] transition-colors hover:bg-[var(--accent-hover)]"
              >
                <Target className="h-3.5 w-3.5" aria-hidden="true" />
                {messages.examActionPracticeMissed} ({report.incorrectQuestionIds.length})
              </button>
            )}

            <button
              type="button"
              id="new-attempt-button"
              onClick={onNewAttempt}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {messages.examActionNewAttempt}
            </button>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-4">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {messages.examScoreLabel}
            </dt>
            <dd
              className={`mt-1 font-mono text-xl font-bold ${
                report.passed
                  ? "text-[var(--accent-primary)]"
                  : "text-[var(--accent-danger)]"
              }`}
            >
              {report.scorePercent}%
            </dd>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {messages.examCorrectRatioLabel}
            </dt>
            <dd className="mt-1 font-mono text-xl font-bold text-[var(--text-primary)]">
              {report.correctCount}/{report.totalQuestions}
            </dd>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {messages.examTimeUsedLabel}
            </dt>
            <dd className="mt-1 font-mono text-xl font-bold text-[var(--text-primary)]">
              {formatTimer(report.elapsedSeconds)}
            </dd>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {messages.examAvgPerQuestionLabel}
            </dt>
            <dd className="mt-1 font-mono text-xl font-bold text-[var(--text-primary)]">
              {report.avgSecondsPerQuestion}
              {messages.examSecondsUnit}
            </dd>
          </div>
        </dl>
      </section>

      {/* 8-Domain Diagnostic Breakdown */}
      <section className="print-surface rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h3 className="print-text-primary text-sm font-semibold text-[var(--text-primary)] sm:text-base">
            {messages.examDomainBreakdownHeading}
          </h3>
          <p className="no-print text-[11px] text-[var(--text-muted)]">
            {messages.examDomainBreakdownHint}
          </p>
        </div>

        <div className="mt-4 space-y-2">
          {report.domainBreakdown.map((item) => {
            const domain = track.domains.find((d) => d.id === item.domainId);
            const domainName = domain ? domain.name[locale] : item.domainId;
            const isSelected = selectedDomainId === item.domainId;

            return (
              <button
                key={item.domainId}
                type="button"
                onClick={() => handleDomainRowClick(item.domainId)}
                aria-pressed={isSelected}
                className={`block w-full space-y-1.5 rounded-lg border p-2.5 text-left transition-colors ${
                  isSelected
                    ? "border-[var(--accent-info)]/60 bg-[var(--accent-info)]/5"
                    : "border-transparent hover:border-[var(--border-hover)] hover:bg-[var(--bg-elevated)]/60"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="min-w-0 font-medium text-[var(--text-primary)]">
                    <span className="mr-1.5 font-mono text-[var(--accent-info)]">
                      {item.code}.
                    </span>
                    <span>{domainName}</span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 font-mono">
                    <span className="text-[var(--text-secondary)]">
                      {item.correct}/{item.total} ({item.percent}%)
                    </span>
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                        item.needsReview
                          ? "print-badge-warn border-[var(--accent-warn)]/50 bg-[var(--accent-warn)]/15 text-[var(--accent-warn)]"
                          : "print-badge-pass border-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]"
                      }`}
                    >
                      {item.needsReview
                        ? messages.examDomainFocusBadge
                        : messages.examDomainPassBadge}
                    </span>
                  </div>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                  <div
                    className={`h-full rounded-full transition-all ${
                      item.needsReview
                        ? "bg-[var(--accent-warn)]"
                        : "bg-[var(--accent-primary)]"
                    }`}
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Detailed Question Review */}
      <section ref={reviewSectionRef} className="scroll-mt-16 space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-baseline gap-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] sm:text-base">
              {messages.examReviewHeading}
            </h3>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              ({filteredResults.length}/{report.questionResults.length})
            </span>
          </div>

          <div className="no-print flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: `${messages.examReviewFilterAll} (${filterCounts.all})` },
                {
                  id: "incorrect",
                  label: `${messages.examReviewFilterIncorrect} (${filterCounts.incorrect})`,
                },
                {
                  id: "flagged",
                  label: `${messages.examReviewFilterFlagged} (${filterCounts.flagged})`,
                },
                {
                  id: "correct",
                  label: `${messages.examReviewFilterCorrect} (${filterCounts.correct})`,
                },
              ] as const
            ).map((filterItem) => (
              <button
                key={filterItem.id}
                type="button"
                onClick={() => setReviewFilter(filterItem.id)}
                aria-pressed={reviewFilter === filterItem.id}
                className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                  reviewFilter === filterItem.id
                    ? "border-[var(--accent-info)]/60 bg-[var(--accent-info)]/15 text-[var(--accent-info)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                }`}
              >
                {filterItem.label}
              </button>
            ))}
          </div>
        </div>

        <div className="no-print flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex min-w-0 flex-1 items-center gap-2 text-xs text-[var(--text-secondary)] sm:max-w-md">
            <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {messages.domainFilterLabel}
            </span>
            <select
              id="exam-review-domain-filter"
              value={selectedDomainId}
              onChange={(event) => setSelectedDomainId(event.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-info)] focus:outline-none"
            >
              <option value="all">
                {messages.domainFilterAll} ·{" "}
                {formatQuestionCount(report.questionResults.length, locale)}
              </option>
              {track.domains.map((domain) => {
                const count = domainQuestionCounts.get(domain.id) ?? 0;
                return (
                  <option key={domain.id} value={domain.id}>
                    {domain.code}. {domain.name[locale]} ·{" "}
                    {formatQuestionCount(count, locale)}
                  </option>
                );
              })}
            </select>
          </label>

          {(reviewFilter !== "all" || selectedDomainId !== "all") && (
            <button
              type="button"
              id="exam-review-clear-filters"
              onClick={handleClearFilters}
              className="self-start rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)] sm:self-auto"
            >
              {messages.examReviewClearFilters}
            </button>
          )}
        </div>

        {filteredResults.length === 0 ? (
          <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-center">
            <p className="font-mono text-xs text-[var(--text-muted)]">
              {messages.examReviewEmpty}
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="no-print inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
            >
              {messages.examReviewClearFilters}
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredResults.map(({ entry, index }) => {
              const { question, grade, selectedOptionIds, isFlagged } = entry;
              const domain = track.domains.find((d) => d.id === question.domainId);

              const isViewingOfficialLang =
                showOfficialLangButton && Boolean(officialLangOverrides[question.id]);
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

              return (
                <article
                  key={question.id}
                  className="print-surface print-avoid-break rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                      <span className="font-semibold text-[var(--text-primary)]">
                        #{index + 1}
                      </span>
                      <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]">
                        {question.id}
                      </span>
                      <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--accent-info)]">
                        {messages.domainBadgePrefix} {domain?.code ?? "?"} ·{" "}
                        {question.objectiveId}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold ${
                          grade.isCorrect
                            ? "border-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]"
                            : "border-[var(--accent-danger)]/50 bg-[var(--accent-danger)]/15 text-[var(--accent-danger)]"
                        }`}
                      >
                        {grade.isCorrect ? (
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-3 w-3" aria-hidden="true" />
                        )}
                        {grade.isCorrect
                          ? messages.resultCorrect
                          : messages.resultIncorrect}
                      </span>
                      {isFlagged && (
                        <span className="inline-flex items-center gap-1 rounded border border-[var(--accent-warn)]/50 bg-[var(--accent-warn)]/15 px-2 py-0.5 text-[11px] text-[var(--accent-warn)]">
                          <Flag className="h-3 w-3" aria-hidden="true" />
                          {messages.examReviewFlaggedBadge}
                        </span>
                      )}
                    </div>

                    <div className="no-print flex items-center gap-2">
                      {showOfficialLangButton && (
                        <button
                          type="button"
                          onClick={() => onToggleQuestionOfficialLang(question.id)}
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

                      <a
                        href={question.officialDocUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-xs text-[var(--accent-info)] transition-colors hover:border-[var(--accent-info)]/60"
                      >
                        {messages.officialSourceLink}
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  <div className="mt-3.5 space-y-3.5">
                    <p className="print-text-primary text-sm font-medium leading-relaxed text-[var(--text-primary)]">
                      <InlineCodeText text={question.prompt[questionLocale]} />
                    </p>

                    {question.codeSnippet && (
                      <div className="print-code-box overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                        <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
                          <code>{question.codeSnippet}</code>
                        </pre>
                      </div>
                    )}

                    {/* Your answer vs Correct answer options breakdown */}
                    <div className="space-y-2">
                      {selectedOptionIds.length === 0 && (
                        <p className="font-mono text-xs text-[var(--accent-danger)]">
                          {messages.examReviewYourAnswer}: {messages.examReviewNoAnswer}
                        </p>
                      )}

                      {question.options.map((option, optIdx) => {
                        const isSelected = selectedOptionIds.includes(option.id);
                        const isCorrect = question.correctOptionIds.includes(option.id);
                        const letter = OPTION_LETTERS[optIdx] ?? String(optIdx + 1);

                        let rowClass =
                          "border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 text-[var(--text-secondary)]";
                        if (isCorrect) {
                          rowClass =
                            "border-[var(--accent-primary)]/60 bg-[var(--accent-primary)]/10 text-[var(--text-primary)]";
                        } else if (isSelected) {
                          rowClass =
                            "border-[var(--accent-danger)]/60 bg-[var(--accent-danger)]/10 text-[var(--text-primary)]";
                        }

                        return (
                          <div
                            key={option.id}
                            className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 text-xs leading-relaxed ${rowClass}`}
                          >
                            <span className="mt-0.5 font-mono font-semibold">
                              {letter}.
                            </span>
                            <span className="min-w-0 flex-1">
                              <InlineCodeText text={option.text[questionLocale]} />
                            </span>
                            <div className="flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase">
                              {isSelected && (
                                <span className="rounded border border-current/40 px-1.5 py-0.5">
                                  {messages.examReviewYourAnswer}
                                </span>
                              )}
                              {isCorrect && (
                                <span className="rounded border border-[var(--accent-primary)]/60 bg-[var(--accent-primary)]/15 px-1.5 py-0.5 text-[var(--accent-primary)]">
                                  {messages.examReviewCorrectAnswer}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="space-y-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-xs leading-relaxed">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                          {messages.explanationLabel}
                        </p>
                        <p className="mt-1 text-[var(--text-primary)]">
                          <InlineCodeText text={question.explanation[questionLocale]} />
                        </p>
                      </div>

                      <div className="border-t border-[var(--border-subtle)] pt-2.5">
                        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-primary)]">
                          {messages.verifiedFactLabel} · {question.officialDocTitle}
                        </p>
                        <p className="mt-1 text-[var(--text-secondary)]">
                          <InlineCodeText text={question.verifiedFact[questionLocale]} />
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
