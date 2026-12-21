import { ExternalLink, Headphones } from "lucide-react";
import { useMemo } from "react";
import { useI18n } from "../i18n/I18nContext.tsx";
import type { CertificationTrack } from "../shared/trackSchema.ts";
import {
  buildAudioDownloadUrl,
  buildExamAudioDownloadUrl,
} from "../utils/audioLinks.ts";

interface CoverageViewProps {
  readonly track: CertificationTrack;
}

interface SourceLink {
  readonly url: string;
  readonly title: string;
}

export function CoverageView({ track }: CoverageViewProps) {
  const { locale, messages } = useI18n();

  const fullPackAudioUrl = useMemo(
    () => buildExamAudioDownloadUrl(track, locale, 1),
    [track, locale],
  );

  const rows = useMemo(() => {
    return track.domains.map((domain) => {
      const domainQuestions = track.questions.filter(
        (question) => question.domainId === domain.id,
      );
      const sourceMap = new Map<string, SourceLink>();

      for (const question of domainQuestions) {
        if (!sourceMap.has(question.officialDocUrl)) {
          sourceMap.set(question.officialDocUrl, {
            url: question.officialDocUrl,
            title: question.officialDocTitle,
          });
        }
      }
      for (const objective of domain.objectives) {
        if (!sourceMap.has(objective.officialDocUrl)) {
          sourceMap.set(objective.officialDocUrl, {
            url: objective.officialDocUrl,
            title: objective.officialDocTitle,
          });
        }
      }

      return {
        domain,
        questionCount: domainQuestions.length,
        sources: Array.from(sourceMap.values()),
        audioUrl: buildAudioDownloadUrl(track, locale, domain.code),
      };
    });
  }, [track, locale]);

  return (
    <section className="print-surface overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] p-4 sm:flex-row sm:items-start sm:justify-between sm:px-5">
        <div>
          <h2 className="print-text-primary text-base font-semibold text-[var(--text-primary)]">
            {messages.coverageHeading}
          </h2>
          <p className="print-text-muted mt-1 text-xs text-[var(--text-secondary)]">
            {messages.coverageSubtitle}
          </p>
        </div>

        {fullPackAudioUrl && (
          <a
            id="coverage-audio-full-pack-link"
            href={fullPackAudioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="no-print inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 font-mono text-xs text-[var(--accent-info)] transition-colors hover:border-[var(--accent-info)]/60"
          >
            <Headphones className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {messages.audioCoverageExamPackPrefix} 1 ({locale.toUpperCase()})
            </span>
          </a>
        )}
      </div>

      {fullPackAudioUrl && (
        <div className="no-print flex items-start gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-4 py-2.5 text-[11px] text-[var(--text-secondary)] sm:px-5">
          <Headphones
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-info)]"
            aria-hidden="true"
          />
          <span>{messages.audioCoverageNote}</span>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              <th className="px-4 py-3">{messages.coverageColDomain}</th>
              <th className="px-4 py-3">{messages.coverageColObjectives}</th>
              <th className="px-4 py-3 text-right">{messages.coverageColQuestions}</th>
              {fullPackAudioUrl && (
                <th className="no-print px-4 py-3">{messages.audioCoverageColAudio}</th>
              )}
              <th className="px-4 py-3">{messages.coverageColSources}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {rows.map(({ domain, questionCount, sources, audioUrl }) => (
              <tr
                key={domain.id}
                className="align-top transition-colors hover:bg-[var(--bg-elevated)]/60"
              >
                <td className="px-4 py-3.5 font-medium text-[var(--text-primary)]">
                  <span className="mr-1.5 font-mono text-[var(--accent-primary)]">
                    {domain.code}.
                  </span>
                  {domain.name[locale]}
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex flex-wrap gap-1">
                    {domain.objectives.map((objective) => (
                      <span
                        key={objective.id}
                        title={objective.title[locale]}
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                      >
                        {objective.id}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3.5 text-right font-mono font-semibold text-[var(--accent-primary)]">
                  {questionCount}
                </td>
                {fullPackAudioUrl && (
                  <td className="no-print px-4 py-3.5 whitespace-nowrap">
                    {audioUrl ? (
                      <a
                        href={audioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono text-[11px] text-[var(--accent-info)] transition-colors hover:border-[var(--accent-info)]/60"
                      >
                        <Headphones className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{messages.audioCoverageDomainLink}</span>
                      </a>
                    ) : null}
                  </td>
                )}
                <td className="px-4 py-3.5">
                  <ul className="space-y-1">
                    {sources.map((source) => (
                      <li key={source.url}>
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-[var(--accent-info)] hover:underline"
                        >
                          <span>{source.title}</span>
                          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono text-xs">
              <td
                colSpan={2}
                className="px-4 py-3 font-semibold text-[var(--text-secondary)]"
              >
                {messages.coverageTotalLabel}
              </td>
              <td className="px-4 py-3 text-right font-semibold text-[var(--accent-primary)]">
                {track.questions.length}
              </td>
              {fullPackAudioUrl && <td className="no-print px-4 py-3" />}
              <td className="px-4 py-3 text-[var(--text-muted)]">
                {track.domains.length} / {track.domains.length}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
