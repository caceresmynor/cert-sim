import { Award, Clock, Globe, ShieldCheck } from "lucide-react";
import { useI18n } from "../i18n/I18nContext.tsx";
import type { CertificationTrack } from "../shared/trackSchema.ts";

interface ExamBannerProps {
  readonly tracks: readonly CertificationTrack[];
  readonly activeTrack: CertificationTrack;
  readonly onSelectTrack: (trackId: string) => void;
}

export function ExamBanner({
  tracks,
  activeTrack,
  onSelectTrack,
}: ExamBannerProps) {
  const { locale, messages } = useI18n();
  const officialLangLabel = activeTrack.officialExamLanguage.toUpperCase();

  return (
    <section
      aria-label={activeTrack.title[locale]}
      className="print-surface rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-xs text-[var(--accent-info)]">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              {activeTrack.examCode}
            </span>
            <span className="inline-flex items-center rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-xs text-[var(--text-secondary)]">
              {activeTrack.versionTag}
            </span>
            <span className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-xs text-[var(--text-secondary)]">
              <Globe className="h-3 w-3 text-[var(--accent-primary)]" aria-hidden="true" />
              {messages.bannerOfficialExamLang}: {officialLangLabel}
            </span>
          </div>

          <h1 className="print-text-primary text-lg font-semibold tracking-tight text-[var(--text-primary)] sm:text-xl">
            {activeTrack.title[locale]}
          </h1>
          <p className="print-text-muted text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
            {activeTrack.subtitle[locale]}
          </p>
        </div>

        {tracks.length >= 2 && (
          <div className="no-print shrink-0">
            <label
              htmlFor="track-selector"
              className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]"
            >
              {messages.trackSelectorLabel}
            </label>
            <select
              id="track-selector"
              value={activeTrack.id}
              onChange={(event) => onSelectTrack(event.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:w-56"
            >
              {tracks.map((track) => (
                <option key={track.id} value={track.id}>
                  {track.title[locale]} ({track.versionTag})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[var(--border-subtle)] pt-3 font-mono text-xs text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1.5 text-[var(--accent-primary)]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {activeTrack.questions.length} {messages.bannerVerifiedQuestions}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
          {activeTrack.examDurationMinutes} {messages.bannerDurationMinutes} ·{" "}
          {activeTrack.passingScorePercent}% {messages.bannerPassingScore}
        </span>
      </div>
    </section>
  );
}
