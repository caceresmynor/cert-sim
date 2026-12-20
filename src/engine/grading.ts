import type { ExamQuestion } from "../shared/trackSchema.ts";

export interface QuestionGradeResult {
  readonly questionId: string;
  readonly isCorrect: boolean;
  readonly normalizedSelectedIds: readonly string[];
  readonly correctOptionIds: readonly string[];
  readonly missingOptionIds: readonly string[];
  readonly unexpectedOptionIds: readonly string[];
}

export interface SessionSummary {
  readonly totalQuestions: number;
  readonly answeredCount: number;
  readonly correctCount: number;
  readonly incorrectCount: number;
  readonly accuracyPercent: number;
}

export function normalizeSelection(
  question: ExamQuestion,
  selectedOptionIds: readonly string[],
): readonly string[] {
  const validOptionIds = new Set(question.options.map((option) => option.id));
  const uniqueSelected = new Set<string>();
  for (const id of selectedOptionIds) {
    if (validOptionIds.has(id)) {
      uniqueSelected.add(id);
    }
  }
  return Array.from(uniqueSelected);
}

export function gradeQuestion(
  question: ExamQuestion,
  selectedOptionIds: readonly string[],
): QuestionGradeResult {
  const normalizedSelectedIds = normalizeSelection(question, selectedOptionIds);
  const selectedSet = new Set(normalizedSelectedIds);
  const correctSet = new Set(question.correctOptionIds);

  const missingOptionIds = question.correctOptionIds.filter(
    (correctId) => !selectedSet.has(correctId),
  );
  const unexpectedOptionIds = normalizedSelectedIds.filter(
    (selectedId) => !correctSet.has(selectedId),
  );

  const isCorrect =
    normalizedSelectedIds.length > 0 &&
    missingOptionIds.length === 0 &&
    unexpectedOptionIds.length === 0;

  return {
    questionId: question.id,
    isCorrect,
    normalizedSelectedIds,
    correctOptionIds: [...question.correctOptionIds],
    missingOptionIds,
    unexpectedOptionIds,
  };
}

export function summarizeSession(
  questions: readonly ExamQuestion[],
  submittedAnswers: Readonly<Record<string, readonly string[]>>,
): SessionSummary {
  let answeredCount = 0;
  let correctCount = 0;

  for (const question of questions) {
    const submitted = submittedAnswers[question.id];
    if (!submitted || submitted.length === 0) {
      continue;
    }
    answeredCount += 1;
    if (gradeQuestion(question, submitted).isCorrect) {
      correctCount += 1;
    }
  }

  const incorrectCount = answeredCount - correctCount;
  const accuracyPercent =
    answeredCount === 0 ? 0 : Math.round((correctCount / answeredCount) * 100);

  return {
    totalQuestions: questions.length,
    answeredCount,
    correctCount,
    incorrectCount,
    accuracyPercent,
  };
}
