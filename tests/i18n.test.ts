import { describe, expect, it } from "vitest";
import {
  isLocale,
  pickLocalizedText,
  resolveLocaleFromNavigator,
} from "../src/i18n/index.ts";
import { MESSAGES } from "../src/i18n/messages.ts";

describe("Bilingual ES / EN i18n contract", () => {
  it("enforces exact key parity and non-empty strings across ES and EN", () => {
    const esKeys = Object.keys(MESSAGES.es).sort();
    const enKeys = Object.keys(MESSAGES.en).sort();
    expect(esKeys).toEqual(enKeys);

    for (const [key, value] of Object.entries(MESSAGES.es)) {
      expect(value.trim().length, `ES key '${key}' must be non-empty`).toBeGreaterThan(0);
    }
    for (const [key, value] of Object.entries(MESSAGES.en)) {
      expect(value.trim().length, `EN key '${key}' must be non-empty`).toBeGreaterThan(0);
    }
  });

  it("detects locale from navigator.language deterministically", () => {
    expect(resolveLocaleFromNavigator("es")).toBe("es");
    expect(resolveLocaleFromNavigator("es-GT")).toBe("es");
    expect(resolveLocaleFromNavigator("ES-MX")).toBe("es");
    expect(resolveLocaleFromNavigator("en-US")).toBe("en");
    expect(resolveLocaleFromNavigator("fr-FR")).toBe("en");
    expect(resolveLocaleFromNavigator(undefined)).toBe("en");
  });

  it("validates locale guard and localized text helper", () => {
    expect(isLocale("es")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("pt")).toBe(false);
    expect(isLocale(null)).toBe(false);

    const sample = { en: "Official source", es: "Fuente oficial" };
    expect(pickLocalizedText(sample, "en")).toBe("Official source");
    expect(pickLocalizedText(sample, "es")).toBe("Fuente oficial");
  });
});
