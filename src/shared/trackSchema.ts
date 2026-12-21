import { z } from "zod";

export const LOCALES = ["es", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const QUESTION_TYPES = [
  "single-choice",
  "multiple-select",
  "true-false",
] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

export const ACCESS_TIERS = ["free", "pro"] as const;
export type AccessTier = (typeof ACCESS_TIERS)[number];

export const EXAM_SETS = [1, 2, 3] as const;
export type ExamSetNumber = (typeof EXAM_SETS)[number];

export const examSetSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
]);

const nonEmptyTrimmedString = z
  .string()
  .refine((value) => value.trim().length > 0, {
    message: "String must not be empty or whitespace-only.",
  });

const httpsUrlSchema = z
  .string()
  .url("Must be a valid URL.")
  .refine(
    (value) => {
      try {
        const parsed = new URL(value);
        return parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Official documentation URL must use HTTPS." },
  );

const httpsPrefixSchema = httpsUrlSchema.refine((value) => value.endsWith("/"), {
  message: "Allowed documentation URL prefix must end with '/'.",
});

export const localizedTextSchema = z
  .object({
    en: nonEmptyTrimmedString,
    es: nonEmptyTrimmedString,
  })
  .strict();

export type LocalizedText = z.infer<typeof localizedTextSchema>;

export const examObjectiveSchema = z
  .object({
    id: z
      .string()
      .regex(/^[0-9]+[a-z]$/, "Objective ID must follow format like '1a', '4h', '8c'."),
    title: localizedTextSchema,
    officialDocUrl: httpsUrlSchema,
    officialDocTitle: nonEmptyTrimmedString,
  })
  .strict();

export type ExamObjective = z.infer<typeof examObjectiveSchema>;

export const examDomainSchema = z
  .object({
    id: z
      .string()
      .regex(/^[a-z0-9-]+$/, "Domain ID must be lowercase alphanumeric with hyphens."),
    code: nonEmptyTrimmedString,
    name: localizedTextSchema,
    objectives: z.array(examObjectiveSchema).min(1),
  })
  .strict();

export type ExamDomain = z.infer<typeof examDomainSchema>;

export const questionOptionSchema = z
  .object({
    id: z
      .string()
      .regex(/^[a-z0-9-]+$/, "Option ID must be lowercase alphanumeric with hyphens."),
    text: localizedTextSchema,
  })
  .strict();

export type QuestionOption = z.infer<typeof questionOptionSchema>;

export const examQuestionSchema = z
  .object({
    id: z
      .string()
      .regex(
        /^[A-Z0-9]+-D[0-9]+-[0-9]{3}$/,
        "Question ID must follow format like 'TF004-D1-001'.",
      ),
    examSet: examSetSchema,
    domainId: nonEmptyTrimmedString,
    objectiveId: nonEmptyTrimmedString,
    type: z.enum(QUESTION_TYPES),
    accessTier: z.enum(ACCESS_TIERS),
    officialDocUrl: httpsUrlSchema,
    officialDocTitle: nonEmptyTrimmedString,
    verifiedFact: localizedTextSchema,
    prompt: localizedTextSchema,
    codeSnippet: nonEmptyTrimmedString.optional(),
    options: z.array(questionOptionSchema).min(2).max(6),
    correctOptionIds: z.array(nonEmptyTrimmedString).min(1),
    explanation: localizedTextSchema,
  })
  .strict()
  .superRefine((question, ctx) => {
    const optionIds = new Set<string>();
    for (let index = 0; index < question.options.length; index += 1) {
      const option = question.options[index];
      if (!option) {
        continue;
      }
      if (optionIds.has(option.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["options", index, "id"],
          message: `Duplicate option ID '${option.id}' in question '${question.id}'.`,
        });
      }
      optionIds.add(option.id);
    }

    const seenCorrect = new Set<string>();
    for (let index = 0; index < question.correctOptionIds.length; index += 1) {
      const correctId = question.correctOptionIds[index];
      if (!correctId) {
        continue;
      }
      if (!optionIds.has(correctId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["correctOptionIds", index],
          message: `Correct option ID '${correctId}' does not exist in options for '${question.id}'.`,
        });
      }
      if (seenCorrect.has(correctId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["correctOptionIds", index],
          message: `Duplicate correct option ID '${correctId}' in question '${question.id}'.`,
        });
      }
      seenCorrect.add(correctId);
    }

    if (question.type === "true-false" && question.options.length !== 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["options"],
        message: `Question '${question.id}' with type 'true-false' must have exactly 2 options.`,
      });
    }

    if (
      (question.type === "single-choice" || question.type === "true-false") &&
      question.correctOptionIds.length !== 1
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["correctOptionIds"],
        message: `Question '${question.id}' with type '${question.type}' must have exactly 1 correct option.`,
      });
    }

    if (question.type === "multiple-select" && question.correctOptionIds.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["correctOptionIds"],
        message: `Question '${question.id}' with type 'multiple-select' must have at least 2 correct options.`,
      });
    }
  });

export type ExamQuestion = z.infer<typeof examQuestionSchema>;

export function isAllowedDocUrl(url: string, allowedPrefixes: readonly string[]): boolean {
  return allowedPrefixes.some((prefix) => url.startsWith(prefix));
}

export const certificationTrackSchema = z
  .object({
    id: z
      .string()
      .regex(/^[a-z0-9-]+$/, "Track ID must be a lowercase slug (e.g. 'terraform-004')."),
    vendor: nonEmptyTrimmedString,
    examCode: nonEmptyTrimmedString,
    versionTag: nonEmptyTrimmedString,
    officialExamLanguage: z.enum(LOCALES),
    title: localizedTextSchema,
    subtitle: localizedTextSchema,
    examDurationMinutes: z.number().int().positive(),
    passingScorePercent: z.number().int().min(1).max(100),
    allowedDocPrefixes: z.array(httpsPrefixSchema).min(1),
    audioReleaseBaseUrl: httpsUrlSchema.optional(),
    domains: z.array(examDomainSchema).min(1),
    questions: z.array(examQuestionSchema).min(1),
  })
  .strict()
  .superRefine((track, ctx) => {
    const domainIds = new Set<string>();
    const objectivesByDomain = new Map<string, Set<string>>();
    const globalObjectiveIds = new Set<string>();

    for (let dIndex = 0; dIndex < track.domains.length; dIndex += 1) {
      const domain = track.domains[dIndex];
      if (!domain) {
        continue;
      }

      if (domainIds.has(domain.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["domains", dIndex, "id"],
          message: `Duplicate domain ID '${domain.id}' in track '${track.id}'.`,
        });
      }
      domainIds.add(domain.id);

      const objectiveSet = new Set<string>();
      for (let oIndex = 0; oIndex < domain.objectives.length; oIndex += 1) {
        const objective = domain.objectives[oIndex];
        if (!objective) {
          continue;
        }

        if (globalObjectiveIds.has(objective.id)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["domains", dIndex, "objectives", oIndex, "id"],
            message: `Duplicate objective ID '${objective.id}' in track '${track.id}'.`,
          });
        }
        globalObjectiveIds.add(objective.id);
        objectiveSet.add(objective.id);

        if (!isAllowedDocUrl(objective.officialDocUrl, track.allowedDocPrefixes)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["domains", dIndex, "objectives", oIndex, "officialDocUrl"],
            message: `Objective '${objective.id}' officialDocUrl '${objective.officialDocUrl}' is outside allowedDocPrefixes.`,
          });
        }
      }

      objectivesByDomain.set(domain.id, objectiveSet);
    }

    const questionIds = new Set<string>();
    for (let qIndex = 0; qIndex < track.questions.length; qIndex += 1) {
      const question = track.questions[qIndex];
      if (!question) {
        continue;
      }

      if (questionIds.has(question.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["questions", qIndex, "id"],
          message: `Duplicate question ID '${question.id}' in track '${track.id}'.`,
        });
      }
      questionIds.add(question.id);

      const domainObjectives = objectivesByDomain.get(question.domainId);
      if (!domainObjectives) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["questions", qIndex, "domainId"],
          message: `Question '${question.id}' references unknown domainId '${question.domainId}'.`,
        });
      } else if (!domainObjectives.has(question.objectiveId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["questions", qIndex, "objectiveId"],
          message: `Question '${question.id}' references objectiveId '${question.objectiveId}' which does not belong to domain '${question.domainId}'.`,
        });
      }

      if (!isAllowedDocUrl(question.officialDocUrl, track.allowedDocPrefixes)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["questions", qIndex, "officialDocUrl"],
          message: `Question '${question.id}' officialDocUrl '${question.officialDocUrl}' is outside allowedDocPrefixes.`,
        });
      }
    }
  });

export type CertificationTrack = z.infer<typeof certificationTrackSchema>;

export interface BankValidationReport {
  readonly ok: boolean;
  readonly errors: readonly string[];
  readonly trackSummaries: readonly {
    readonly trackId: string;
    readonly domainCount: number;
    readonly coveredDomains: number;
    readonly questionCount: number;
    readonly uniqueDocUrlCount: number;
  }[];
}

export function collectTrackDocUrls(track: CertificationTrack): readonly string[] {
  const urls = new Set<string>();
  for (const domain of track.domains) {
    for (const objective of domain.objectives) {
      urls.add(objective.officialDocUrl);
    }
  }
  for (const question of track.questions) {
    urls.add(question.officialDocUrl);
  }
  return Array.from(urls);
}

export function validateTrackBank(
  tracks: readonly unknown[],
): BankValidationReport {
  const errors: string[] = [];
  const seenTrackIds = new Set<string>();
  const trackSummaries: {
    readonly trackId: string;
    readonly domainCount: number;
    readonly coveredDomains: number;
    readonly questionCount: number;
    readonly uniqueDocUrlCount: number;
  }[] = [];

  for (let index = 0; index < tracks.length; index += 1) {
    const rawTrack = tracks[index];
    const parsed = certificationTrackSchema.safeParse(rawTrack);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const path = issue.path.length > 0 ? issue.path.join(".") : "root";
        errors.push(`tracks[${index}].${path}: ${issue.message}`);
      }
      continue;
    }

    const track = parsed.data;
    if (seenTrackIds.has(track.id)) {
      errors.push(`Duplicate track ID '${track.id}'.`);
    }
    seenTrackIds.add(track.id);

    const countsByDomain = new Map<string, number>();
    for (const domain of track.domains) {
      countsByDomain.set(domain.id, 0);
    }
    for (const question of track.questions) {
      countsByDomain.set(
        question.domainId,
        (countsByDomain.get(question.domainId) ?? 0) + 1,
      );
    }

    let coveredDomains = 0;
    for (const domain of track.domains) {
      const count = countsByDomain.get(domain.id) ?? 0;
      if (count > 0) {
        coveredDomains += 1;
      } else {
        errors.push(
          `Track '${track.id}' domain '${domain.id}' (${domain.code}) has 0 verified questions.`,
        );
      }
    }

    trackSummaries.push({
      trackId: track.id,
      domainCount: track.domains.length,
      coveredDomains,
      questionCount: track.questions.length,
      uniqueDocUrlCount: collectTrackDocUrls(track).length,
    });
  }

  return {
    ok: errors.length === 0 && tracks.length > 0,
    errors,
    trackSummaries,
  };
}
