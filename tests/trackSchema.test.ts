import { describe, expect, it } from "vitest";
import {
  certificationTrackSchema,
  collectTrackDocUrls,
  validateTrackBank,
  type CertificationTrack,
} from "../src/shared/trackSchema.ts";
import { TRACKS } from "../src/tracks/registry.ts";
import { terraform004Track } from "../src/tracks/terraform-004/index.ts";

function cloneTrack(track: CertificationTrack): CertificationTrack {
  return structuredClone(track);
}

describe("Multi-track anti-hallucination schema contract", () => {
  it("validates the registered track bank with 100% domain coverage", () => {
    const report = validateTrackBank(TRACKS);
    expect(report.ok).toBe(true);
    expect(report.errors).toEqual([]);
    expect(report.trackSummaries).toHaveLength(1);
    expect(report.trackSummaries[0]).toMatchObject({
      trackId: "terraform-004",
      domainCount: 8,
      coveredDomains: 8,
      questionCount: 60,
    });
  });

  it("verifies terraform-004 integrity: 8 domains, 60 free questions in examSet 1, mixed types", () => {
    expect(terraform004Track.id).toBe("terraform-004");
    expect(terraform004Track.examCode).toBe("TA-004");
    expect(terraform004Track.versionTag).toBe("Terraform 1.12");
    expect(terraform004Track.officialExamLanguage).toBe("en");
    expect(terraform004Track.domains).toHaveLength(8);
    expect(terraform004Track.questions).toHaveLength(60);

    const expectedCounts: Record<string, number> = {
      "iac-concepts": 7,
      "terraform-fundamentals": 7,
      "core-workflow": 8,
      "terraform-configuration": 8,
      "terraform-modules": 7,
      "state-management": 8,
      "maintain-infrastructure": 7,
      "hcp-terraform": 8,
    };

    for (const domain of terraform004Track.domains) {
      const domainQuestions = terraform004Track.questions.filter(
        (q) => q.domainId === domain.id,
      );
      expect(domainQuestions).toHaveLength(expectedCounts[domain.id] ?? 0);
    }

    for (const question of terraform004Track.questions) {
      expect(question.accessTier).toBe("free");
      expect(question.examSet).toBe(1);
    }

    const types = new Set(terraform004Track.questions.map((q) => q.type));
    expect(types.has("single-choice")).toBe(true);
    expect(types.has("multiple-select")).toBe(true);
    expect(types.has("true-false")).toBe(true);

    const uniqueUrls = collectTrackDocUrls(terraform004Track);
    expect(uniqueUrls.length).toBeGreaterThanOrEqual(40);
    for (const url of uniqueUrls) {
      expect(
        terraform004Track.allowedDocPrefixes.some((prefix) => url.startsWith(prefix)),
      ).toBe(true);
    }
  });

  it("rejects question officialDocUrl outside allowedDocPrefixes", () => {
    const mutated = cloneTrack(terraform004Track);
    const firstQuestion = mutated.questions[0];
    expect(firstQuestion).toBeDefined();
    if (!firstQuestion) {
      return;
    }
    firstQuestion.officialDocUrl = "https://example.com/terraform/fake-page";

    const parsed = certificationTrackSchema.safeParse(mutated);
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(
        parsed.error.issues.some((issue) =>
          issue.message.includes("outside allowedDocPrefixes"),
        ),
      ).toBe(true);
    }
  });

  it("rejects domain objective officialDocUrl outside allowedDocPrefixes", () => {
    const mutated = cloneTrack(terraform004Track);
    const firstObjective = mutated.domains[0]?.objectives[0];
    expect(firstObjective).toBeDefined();
    if (!firstObjective) {
      return;
    }
    firstObjective.officialDocUrl = "https://blog.unofficial.dev/iac";

    const parsed = certificationTrackSchema.safeParse(mutated);
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(
        parsed.error.issues.some((issue) =>
          issue.message.includes("outside allowedDocPrefixes"),
        ),
      ).toBe(true);
    }
  });

  it("rejects question with an invalid or mismatched objectiveId", () => {
    const mutated = cloneTrack(terraform004Track);
    const firstQuestion = mutated.questions[0];
    expect(firstQuestion).toBeDefined();
    if (!firstQuestion) {
      return;
    }
    firstQuestion.objectiveId = "8d";

    const parsed = certificationTrackSchema.safeParse(mutated);
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(
        parsed.error.issues.some((issue) =>
          issue.message.includes("does not belong to domain"),
        ),
      ).toBe(true);
    }
  });

  it("rejects missing or whitespace-only ES/EN translations", () => {
    const mutated = cloneTrack(terraform004Track);
    const firstQuestion = mutated.questions[0];
    expect(firstQuestion).toBeDefined();
    if (!firstQuestion) {
      return;
    }
    firstQuestion.prompt.es = "   ";

    const parsed = certificationTrackSchema.safeParse(mutated);
    expect(parsed.success).toBe(false);
  });

  it("rejects duplicate question IDs", () => {
    const mutated = cloneTrack(terraform004Track);
    const firstQuestion = mutated.questions[0];
    const secondQuestion = mutated.questions[1];
    expect(firstQuestion).toBeDefined();
    expect(secondQuestion).toBeDefined();
    if (!firstQuestion || !secondQuestion) {
      return;
    }
    secondQuestion.id = firstQuestion.id;

    const parsed = certificationTrackSchema.safeParse(mutated);
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(
        parsed.error.issues.some((issue) =>
          issue.message.includes("Duplicate question ID"),
        ),
      ).toBe(true);
    }
  });

  it("rejects multiple-select questions with fewer than 2 correct options", () => {
    const mutated = cloneTrack(terraform004Track);
    const multiQuestion = mutated.questions.find((q) => q.type === "multiple-select");
    expect(multiQuestion).toBeDefined();
    if (!multiQuestion) {
      return;
    }
    const onlyOne = multiQuestion.correctOptionIds[0];
    if (!onlyOne) {
      return;
    }
    multiQuestion.correctOptionIds = [onlyOne];

    const parsed = certificationTrackSchema.safeParse(mutated);
    expect(parsed.success).toBe(false);
  });

  it("flags uncovered domains in validateTrackBank", () => {
    const mutated = cloneTrack(terraform004Track);
    mutated.questions = mutated.questions.filter((q) => q.domainId !== "hcp-terraform");

    const report = validateTrackBank([mutated]);
    expect(report.ok).toBe(false);
    expect(
      report.errors.some((error) => error.includes("hcp-terraform")),
    ).toBe(true);
  });
});
