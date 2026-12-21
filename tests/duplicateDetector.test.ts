import { describe, expect, it } from "vitest";
import {
  detectBankDuplicates,
  detectTrackBankDuplicates,
} from "../src/shared/duplicateDetector.ts";
import type { ExamQuestion } from "../src/shared/trackSchema.ts";
import { TRACKS } from "../src/tracks/registry.ts";
import { terraform004Track } from "../src/tracks/terraform-004/index.ts";

function cloneQuestion(
  base: ExamQuestion,
  overrides: Partial<ExamQuestion>,
): ExamQuestion {
  return {
    ...structuredClone(base),
    ...overrides,
  };
}

describe("Deterministic anti-duplicate bank detector", () => {
  it("approves all 60 verified questions in the live terraform-004 bank with zero collisions", () => {
    expect(terraform004Track.questions).toHaveLength(60);
    expect(detectBankDuplicates(terraform004Track.questions)).toEqual([]);
    expect(detectTrackBankDuplicates(TRACKS)).toEqual([]);
  });

  it("rejects exact normalized prompt duplicates across examSets", () => {
    const base = terraform004Track.questions[0];
    expect(base).toBeDefined();
    if (!base) {
      return;
    }

    const duplicate = cloneQuestion(base, {
      id: "TF004-D1-099",
      examSet: 2,
      prompt: {
        en: `  ${base.prompt.en.toUpperCase()}  `,
        es: base.prompt.es,
      },
      verifiedFact: {
        en: "Completely unrelated fact about a different feature.",
        es: "Hecho completamente distinto sobre otra funcionalidad.",
      },
    });

    const violations = detectBankDuplicates([base, duplicate]);
    expect(
      violations.some((v) => v.rule === "exact-prompt-duplicate" && v.locale === "en"),
    ).toBe(true);
    expect(
      violations.some((v) => v.rule === "exact-prompt-duplicate" && v.locale === "es"),
    ).toBe(true);
  });

  it("rejects paraphrased near-duplicate prompts reaching Jaccard >= 0.60", () => {
    const base = terraform004Track.questions[0];
    expect(base).toBeDefined();
    if (!base) {
      return;
    }

    const q1 = cloneQuestion(base, {
      id: "TF004-D3-091",
      examSet: 1,
      domainId: "core-workflow",
      prompt: {
        en: "Which command initializes a Terraform working directory, downloads provider plugins, and configures the remote backend?",
        es: "¿Qué comando inicializa un directorio de trabajo de Terraform, descarga plugins de provider y configura el backend remoto?",
      },
      verifiedFact: {
        en: "Fact alpha about working directory initialization.",
        es: "Hecho alfa sobre inicialización.",
      },
    });

    const q2 = cloneQuestion(base, {
      id: "TF004-D3-092",
      examSet: 2,
      domainId: "core-workflow",
      prompt: {
        en: "Which command initializes a Terraform working directory, downloads provider plugins, and configures the backend?",
        es: "¿Qué comando inicializa un directorio de trabajo de Terraform, descarga plugins de provider y configura el backend?",
      },
      verifiedFact: {
        en: "Fact beta completely distinct wording for testing prompt detector.",
        es: "Hecho beta completamente distinto.",
      },
    });

    const violations = detectBankDuplicates([q1, q2]);
    const nearEn = violations.find(
      (v) => v.rule === "near-duplicate-prompt" && v.locale === "en",
    );
    const nearEs = violations.find(
      (v) => v.rule === "near-duplicate-prompt" && v.locale === "es",
    );

    expect(nearEn).toBeDefined();
    expect(nearEn?.score).toBeGreaterThanOrEqual(0.6);
    expect(nearEn?.questionIds).toEqual(["TF004-D3-091", "TF004-D3-092"]);
    expect(nearEs).toBeDefined();
    expect(nearEs?.score).toBeGreaterThanOrEqual(0.6);
  });

  it("rejects duplicate concepts (verifiedFact.en Jaccard >= 0.70) within the same domain", () => {
    const base = terraform004Track.questions[0];
    expect(base).toBeDefined();
    if (!base) {
      return;
    }

    const q1 = cloneQuestion(base, {
      id: "TF004-D6-091",
      examSet: 1,
      domainId: "state-management",
      prompt: {
        en: "How does Terraform prevent concurrent writes to remote state during applies?",
        es: "¿Cómo evita Terraform escrituras concurrentes al state remoto durante applies?",
      },
      verifiedFact: {
        en: "Terraform automatically acquires a remote state lock before running any operation that writes state to prevent corruption.",
        es: "Terraform adquiere un state lock remoto automáticamente.",
      },
    });

    const q2 = cloneQuestion(base, {
      id: "TF004-D6-092",
      examSet: 2,
      domainId: "state-management",
      prompt: {
        en: "Two CI jobs start simultaneously against S3; what safety mechanism stops corruption?",
        es: "Dos jobs de CI inician a la vez contra S3; ¿qué mecanismo evita corrupción?",
      },
      verifiedFact: {
        en: "Terraform automatically acquires a remote state lock before running any operation that writes state to prevent state corruption.",
        es: "Terraform adquiere bloqueo remoto antes de escribir state.",
      },
    });

    const violations = detectBankDuplicates([q1, q2]);
    const factDup = violations.find((v) => v.rule === "duplicate-domain-fact");
    expect(factDup).toBeDefined();
    expect(factDup?.score).toBeGreaterThanOrEqual(0.7);
    expect(factDup?.questionIds).toEqual(["TF004-D6-091", "TF004-D6-092"]);
  });
});
