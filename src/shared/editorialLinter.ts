import type { CertificationTrack, ExamQuestion } from "./trackSchema.ts";

export const MIN_EXPLANATION_LENGTH = 40;

export const TRUE_FALSE_CALQUE_PATTERN =
  /\b(Verdadero|Falso)\s+es\s+(correcto|incorrecto)\b/i;

export const OPTION_GENDER_CALQUE_PATTERN =
  /\bOpci[oó]n\s+[A-F]\s+es\s+(correcto|incorrecto)\b/i;

export interface EditorialViolation {
  readonly trackId: string;
  readonly questionId: string;
  readonly field: "explanation.es" | "explanation.en" | "verifiedFact.es";
  readonly rule:
    | "spanish-true-false-calque"
    | "spanish-option-gender-agreement"
    | "explanation-too-short";
  readonly message: string;
}

export function lintQuestionEditorial(
  trackId: string,
  question: Pick<ExamQuestion, "id" | "explanation" | "verifiedFact">,
): readonly EditorialViolation[] {
  const violations: EditorialViolation[] = [];

  const explanationEs = question.explanation.es.trim();
  const explanationEn = question.explanation.en.trim();
  const verifiedFactEs = question.verifiedFact.es.trim();

  if (explanationEs.length < MIN_EXPLANATION_LENGTH) {
    violations.push({
      trackId,
      questionId: question.id,
      field: "explanation.es",
      rule: "explanation-too-short",
      message: `Question '${question.id}' explanation.es is too short (${explanationEs.length} chars; minimum is ${MIN_EXPLANATION_LENGTH}).`,
    });
  }

  if (explanationEn.length < MIN_EXPLANATION_LENGTH) {
    violations.push({
      trackId,
      questionId: question.id,
      field: "explanation.en",
      rule: "explanation-too-short",
      message: `Question '${question.id}' explanation.en is too short (${explanationEn.length} chars; minimum is ${MIN_EXPLANATION_LENGTH}).`,
    });
  }

  const spanishFields: readonly {
    readonly field: "explanation.es" | "verifiedFact.es";
    readonly text: string;
  }[] = [
    { field: "explanation.es", text: explanationEs },
    { field: "verifiedFact.es", text: verifiedFactEs },
  ];

  for (const entry of spanishFields) {
    const tfMatch = entry.text.match(TRUE_FALSE_CALQUE_PATTERN);
    if (tfMatch) {
      violations.push({
        trackId,
        questionId: question.id,
        field: entry.field,
        rule: "spanish-true-false-calque",
        message: `Question '${question.id}' ${entry.field} contains literal calque '${tfMatch[0]}'. Use natural Spanish such as 'La respuesta correcta es Falso:'.`,
      });
    }

    const optionMatch = entry.text.match(OPTION_GENDER_CALQUE_PATTERN);
    if (optionMatch) {
      violations.push({
        trackId,
        questionId: question.id,
        field: entry.field,
        rule: "spanish-option-gender-agreement",
        message: `Question '${question.id}' ${entry.field} has gender agreement error '${optionMatch[0]}'. Use 'La opción X es correcta/incorrecta'.`,
      });
    }
  }

  return violations;
}

export function lintTrackEditorial(
  track: CertificationTrack,
): readonly EditorialViolation[] {
  const violations: EditorialViolation[] = [];
  for (const question of track.questions) {
    violations.push(...lintQuestionEditorial(track.id, question));
  }
  return violations;
}

export function lintTrackBankEditorial(
  tracks: readonly CertificationTrack[],
): readonly EditorialViolation[] {
  const violations: EditorialViolation[] = [];
  for (const track of tracks) {
    violations.push(...lintTrackEditorial(track));
  }
  return violations;
}
