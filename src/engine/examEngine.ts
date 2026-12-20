import type {
  CertificationTrack,
  ExamQuestion,
} from "../shared/trackSchema.ts";
import { gradeQuestion, type QuestionGradeResult } from "./grading.ts";

export { gradeQuestion, type QuestionGradeResult };

export interface CreateExamSessionOptions {
  readonly shuffle?: boolean;
  readonly random?: () => number;
}

export interface ExamSession {
  readonly trackId: string;
  readonly questions: readonly ExamQuestion[];
  readonly durationSeconds: number;
  readonly passingScorePercent: number;
  readonly shuffled: boolean;
}

export interface ExamProgress {
  readonly totalQuestions: number;
  readonly answeredCount: number;
  readonly flaggedCount: number;
  readonly unansweredCount: number;
}

export interface DomainDiagnostic {
  readonly domainId: string;
  readonly code: string;
  readonly correct: number;
  readonly total: number;
  readonly percent: number;
  readonly needsReview: boolean;
}

export interface ExamQuestionReview {
  readonly question: ExamQuestion;
  readonly grade: QuestionGradeResult;
  readonly selectedOptionIds: readonly string[];
  readonly isAnswered: boolean;
  readonly isFlagged: boolean;
}

export interface ExamReport {
  readonly trackId: string;
  readonly correctCount: number;
  readonly totalQuestions: number;
  readonly scorePercent: number;
  readonly passingScorePercent: number;
  readonly passed: boolean;
  readonly elapsedSeconds: number;
  readonly avgSecondsPerQuestion: number;
  readonly answeredCount: number;
  readonly flaggedCount: number;
  readonly unansweredCount: number;
  readonly domainBreakdown: readonly DomainDiagnostic[];
  readonly questionResults: readonly ExamQuestionReview[];
  readonly incorrectQuestionIds: readonly string[];
}

export function shuffleQuestions<T>(
  items: readonly T[],
  random: () => number = Math.random,
): readonly T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const raw = random();
    const clamped = Number.isFinite(raw) ? Math.min(Math.max(raw, 0), 0.9999999999) : 0;
    const j = Math.floor(clamped * (i + 1));
    const current = copy[i];
    const swapTarget = copy[j];
    if (current !== undefined && swapTarget !== undefined) {
      copy[i] = swapTarget;
      copy[j] = current;
    }
  }
  return copy;
}

export function createExamSession(
  track: CertificationTrack,
  options: CreateExamSessionOptions = {},
): ExamSession {
  const shouldShuffle = options.shuffle ?? true;
  const questions = shouldShuffle
    ? shuffleQuestions(track.questions, options.random)
    : [...track.questions];

  return {
    trackId: track.id,
    questions,
    durationSeconds: track.examDurationMinutes * 60,
    passingScorePercent: track.passingScorePercent,
    shuffled: shouldShuffle,
  };
}

export function computeExamProgress(
  questions: readonly ExamQuestion[],
  answers: Readonly<Record<string, readonly string[]>>,
  flaggedQuestionIds: Readonly<Record<string, boolean>>,
): ExamProgress {
  let answeredCount = 0;
  let flaggedCount = 0;

  for (const question of questions) {
    const selected = answers[question.id];
    if (selected && selected.length > 0) {
      answeredCount += 1;
    }
    if (flaggedQuestionIds[question.id]) {
      flaggedCount += 1;
    }
  }

  return {
    totalQuestions: questions.length,
    answeredCount,
    flaggedCount,
    unansweredCount: questions.length - answeredCount,
  };
}

export function computeExamReport(
  track: CertificationTrack,
  sessionQuestions: readonly ExamQuestion[],
  answers: Readonly<Record<string, readonly string[]>>,
  flaggedQuestionIds: Readonly<Record<string, boolean>>,
  elapsedSeconds: number,
): ExamReport {
  const safeElapsedSeconds = Math.max(0, Math.round(elapsedSeconds));
  const progress = computeExamProgress(
    sessionQuestions,
    answers,
    flaggedQuestionIds,
  );

  const domainTotals = new Map<string, { correct: number; total: number }>();
  for (const domain of track.domains) {
    domainTotals.set(domain.id, { correct: 0, total: 0 });
  }

  let correctCount = 0;
  const questionResults: ExamQuestionReview[] = [];
  const incorrectQuestionIds: string[] = [];

  for (const question of sessionQuestions) {
    const selected = answers[question.id] ?? [];
    const grade = gradeQuestion(question, selected);
    const isAnswered = grade.normalizedSelectedIds.length > 0;
    const isFlagged = Boolean(flaggedQuestionIds[question.id]);

    if (grade.isCorrect) {
      correctCount += 1;
    } else {
      incorrectQuestionIds.push(question.id);
    }

    const stats = domainTotals.get(question.domainId);
    if (stats) {
      stats.total += 1;
      if (grade.isCorrect) {
        stats.correct += 1;
      }
    }

    questionResults.push({
      question,
      grade,
      selectedOptionIds: grade.normalizedSelectedIds,
      isAnswered,
      isFlagged,
    });
  }

  const totalQuestions = sessionQuestions.length;
  const scorePercent =
    totalQuestions === 0
      ? 0
      : Math.round((correctCount / totalQuestions) * 100);
  const passed = scorePercent >= track.passingScorePercent;
  const avgSecondsPerQuestion =
    totalQuestions === 0 ? 0 : Math.round(safeElapsedSeconds / totalQuestions);

  const domainBreakdown: DomainDiagnostic[] = track.domains.map((domain) => {
    const stats = domainTotals.get(domain.id) ?? { correct: 0, total: 0 };
    const percent =
      stats.total === 0 ? 0 : Math.round((stats.correct / stats.total) * 100);
    return {
      domainId: domain.id,
      code: domain.code,
      correct: stats.correct,
      total: stats.total,
      percent,
      needsReview: stats.total > 0 && percent < track.passingScorePercent,
    };
  });

  return {
    trackId: track.id,
    correctCount,
    totalQuestions,
    scorePercent,
    passingScorePercent: track.passingScorePercent,
    passed,
    elapsedSeconds: safeElapsedSeconds,
    avgSecondsPerQuestion,
    answeredCount: progress.answeredCount,
    flaggedCount: progress.flaggedCount,
    unansweredCount: progress.unansweredCount,
    domainBreakdown,
    questionResults,
    incorrectQuestionIds,
  };
}

export function formatTimer(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
