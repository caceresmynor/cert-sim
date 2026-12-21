import type { Locale, LocalizedText } from "../shared/trackSchema.ts";
import { MESSAGES, type Messages } from "./messages.ts";

export const LOCALE_STORAGE_KEY = "cert-sim-lang";

export function isLocale(value: unknown): value is Locale {
  return value === "es" || value === "en";
}

export function resolveLocaleFromNavigator(language: string | undefined): Locale {
  if (!language) {
    return "en";
  }
  return language.toLowerCase().startsWith("es") ? "es" : "en";
}

export function detectInitialLocale(): Locale {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isLocale(stored)) {
        return stored;
      }
    }
  } catch {
    // Ignore storage access errors (private mode / restricted sandbox).
  }

  try {
    if (typeof navigator !== "undefined") {
      return resolveLocaleFromNavigator(navigator.language);
    }
  } catch {
    // Fallback to English if navigator is unavailable.
  }

  return "en";
}

export function persistLocale(locale: Locale): void {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    }
  } catch {
    // Ignore storage persistence errors gracefully.
  }
}

export function getMessages(locale: Locale): Messages {
  return MESSAGES[locale];
}

export function pickLocalizedText(text: LocalizedText, locale: Locale): string {
  return text[locale];
}

export function formatQuestionCount(count: number, locale: Locale): string {
  if (locale === "es") {
    return count === 1 ? "1 pregunta" : `${count} preguntas`;
  }
  return count === 1 ? "1 question" : `${count} questions`;
}

export function formatAllDomainsOption(
  allLabel: string,
  count: number,
  locale: Locale,
): string {
  return `${allLabel} · ${formatQuestionCount(count, locale)}`;
}

export function formatDomainOption(
  code: string,
  name: string,
  count: number,
  locale: Locale,
): string {
  return `${code}. ${name} · ${formatQuestionCount(count, locale)}`;
}
