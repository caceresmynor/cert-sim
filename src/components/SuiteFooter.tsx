import { ExternalLink } from "lucide-react";
import { SUITE_LINKS } from "../config/suiteLinks.ts";
import { useI18n } from "../i18n/I18nContext.tsx";

export function SuiteFooter() {
  const { messages } = useI18n();

  return (
    <footer className="mt-10 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
      <div className="mx-auto max-w-5xl space-y-3 px-3 py-6 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-xs text-[var(--text-secondary)]">
            cert-sim {messages.appVersion}
          </p>

          <nav
            aria-label={messages.footerSisterToolsLabel}
            className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-xs text-[var(--text-muted)]"
          >
            <a
              href={SUITE_LINKS.hub}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-[var(--text-primary)]"
            >
              {messages.footerHubLabel}
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <span className="text-[var(--border-hover)]" aria-hidden="true">
              ·
            </span>
            <span className="text-[var(--text-muted)]">
              {messages.footerSisterToolsLabel}:
            </span>
            <a
              href={SUITE_LINKS.headerLens}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-[var(--text-primary)]"
            >
              header-lens
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <a
              href={SUITE_LINKS.ciLens}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-[var(--text-primary)]"
            >
              ci-lens
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <span className="text-[var(--border-hover)]" aria-hidden="true">
              ·
            </span>
            <a
              href={SUITE_LINKS.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-[var(--text-primary)]"
            >
              {messages.footerRepoLabel}
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </nav>
        </div>

        <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
          {messages.footerDisclaimer}
        </p>
      </div>
    </footer>
  );
}
