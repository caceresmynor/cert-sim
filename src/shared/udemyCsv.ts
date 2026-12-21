import type {
  CertificationTrack,
  ExamQuestion,
  Locale,
  QuestionType,
} from "./trackSchema.ts";

export const UDEMY_CSV_HEADERS = [
  "Question",
  "Question Type",
  "Answer Option 1",
  "Explanation 1",
  "Answer Option 2",
  "Explanation 2",
  "Answer Option 3",
  "Explanation 3",
  "Answer Option 4",
  "Explanation 4",
  "Answer Option 5",
  "Explanation 5",
  "Answer Option 6",
  "Explanation 6",
  "Correct Response",
  "Overall Explanation",
  "Domain",
] as const;

export type UdemyQuestionType = "multiple-choice" | "multi-select";

const DANGEROUS_FORMULA_PATTERN = /^[\u0000-\u0020]*[=+\-@\t\r]/;
const LEADING_TAB_OR_CR_PATTERN = /^[\t\r]/;

/**
 * Neutralizes spreadsheet formula injection (CWE-1236) by prefixing cells
 * that start (even after leading spaces/control chars) with =, +, -, @, tab, or CR.
 */
export function sanitizeCsvCell(value: string): string {
  if (
    value.length > 0 &&
    (DANGEROUS_FORMULA_PATTERN.test(value) || LEADING_TAB_OR_CR_PATTERN.test(value))
  ) {
    return `'${value}`;
  }
  return value;
}

export function escapeCsvField(rawValue: string): string {
  const safe = sanitizeCsvCell(rawValue);
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replaceAll('"', '""')}"`;
  }
  return safe;
}

export function mapQuestionTypeToUdemy(type: QuestionType): UdemyQuestionType {
  switch (type) {
    case "multiple-select":
      return "multi-select";
    case "single-choice":
    case "true-false":
      return "multiple-choice";
  }
}

export function formatUdemyCorrectResponse(question: ExamQuestion): string {
  const correctSet = new Set(question.correctOptionIds);
  const indices: number[] = [];

  for (let index = 0; index < question.options.length; index += 1) {
    const option = question.options[index];
    if (option && correctSet.has(option.id)) {
      indices.push(index + 1);
    }
  }

  return indices.join(",");
}

export function buildUdemyCsvRow(
  track: CertificationTrack,
  question: ExamQuestion,
  locale: Locale,
): readonly string[] {
  const domain = track.domains.find((item) => item.id === question.domainId);
  const domainLabel = domain
    ? `${domain.code}. ${domain.name[locale]}`
    : question.domainId;

  const promptText = question.codeSnippet
    ? `${question.prompt[locale]}\n\n${question.codeSnippet}`
    : question.prompt[locale];

  const optionCells: string[] = [];
  for (let index = 0; index < 6; index += 1) {
    const option = question.options[index];
    optionCells.push(option ? option.text[locale] : "");
    // Per-option explanation is consolidated in Overall Explanation for clarity.
    optionCells.push("");
  }

  const factHeading = locale === "es" ? "Hecho verificado" : "Verified fact";
  const sourceHeading = locale === "es" ? "Fuente oficial" : "Official source";
  const overallExplanation = [
    question.explanation[locale],
    `${factHeading}: ${question.verifiedFact[locale]}`,
    `${sourceHeading}: ${question.officialDocTitle} (${question.officialDocUrl})`,
  ].join("\n\n");

  return [
    promptText,
    mapQuestionTypeToUdemy(question.type),
    ...optionCells,
    formatUdemyCorrectResponse(question),
    overallExplanation,
    domainLabel,
  ];
}

export function exportTrackToUdemyCsv(
  track: CertificationTrack,
  locale: Locale,
  examSet: 1 | 2 | 3 | "all" = "all",
): string {
  const lines: string[] = [
    UDEMY_CSV_HEADERS.map((header) => escapeCsvField(header)).join(","),
  ];

  const questions =
    examSet === "all"
      ? track.questions
      : track.questions.filter((q) => q.examSet === examSet);

  for (const question of questions) {
    const row = buildUdemyCsvRow(track, question, locale);
    lines.push(row.map((cell) => escapeCsvField(cell)).join(","));
  }

  return `${lines.join("\n")}\n`;
}
