import { ShieldCheck } from "lucide-react";
import { useI18n } from "../i18n/I18nContext.tsx";
import type { Locale } from "../shared/trackSchema.ts";

export type ApiHealthState = "checking" | "ok" | "offline";

interface SuiteHeaderProps {
  readonly apiStatus: ApiHealthState;
}

export function SuiteHeader({ apiStatus }: SuiteHeaderProps) {
  const { locale, messages, setLocale } = useI18n();

  const statusText =
    apiStatus === "ok"
      ? messages.apiStatusOk
      : apiStatus === "checking"
        ? messages.apiStatusChecking
        : messages.apiStatusOffline;

  const statusDotClass =
    apiStatus === "ok"
      ? "bg-[var(--accent-primary)]"
      : apiStatus === "checking"
        ? "bg-[var(--accent-warn)]"
        : "bg-[var(--accent-danger)]";

  const statusTextClass =
    apiStatus === "ok"
      ? "text-[var(--accent-primary)]"
      : apiStatus === "checking"
        ? "text-[var(--accent-warn)]"
        : "text-[var(--accent-danger)]";

  const handleLocaleChange = (next: Locale) => {
    if (next !== locale) {
      setLocale(next);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--accent-primary)]"
            aria-hidden="true"
          >
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="flex min-w-0 items-baseline gap-1.5">
            <span className="truncate text-sm font-semibold tracking-tight text-[var(--text-primary)] sm:text-base">
              cert-sim
            </span>
            <span className="shrink-0 font-mono text-[11px] text-[var(--text-muted)] sm:text-xs">
              {messages.appVersion}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <div
            role="group"
            aria-label={messages.languageToggleLabel}
            className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 font-mono text-[11px]"
          >
            <button
              type="button"
              id="lang-toggle-es"
              onClick={() => handleLocaleChange("es")}
              aria-pressed={locale === "es"}
              className={`rounded px-2 py-0.5 font-semibold transition-colors ${
                locale === "es"
                  ? "bg-[var(--accent-primary)] text-[#04130d]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              ES
            </button>
            <span
              className="select-none px-0.5 text-[var(--border-hover)]"
              aria-hidden="true"
            >
              |
            </span>
            <button
              type="button"
              id="lang-toggle-en"
              onClick={() => handleLocaleChange("en")}
              aria-pressed={locale === "en"}
              className={`rounded px-2 py-0.5 font-semibold transition-colors ${
                locale === "en"
                  ? "bg-[var(--accent-primary)] text-[#04130d]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              EN
            </button>
          </div>

          <span
            id="api-health-badge"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 font-mono text-[11px]"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${statusDotClass}`}
              aria-hidden="true"
            />
            <span className={statusTextClass}>{statusText}</span>
          </span>
        </div>
      </div>
    </header>
  );
}
