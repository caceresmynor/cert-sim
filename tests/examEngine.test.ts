import { describe, expect, it } from "vitest";
import {
  buildPracticeQuestionOrder,
  computeExamProgress,
  computeExamReport,
  computeReviewStatusCounts,
  createExamSession,
  filterExamReviewResults,
  formatTimer,
  getAvailableExamSets,
  gradeQuestion,
} from "../src/engine/examEngine.ts";
import type {
  CertificationTrack,
  ExamQuestion,
} from "../src/shared/trackSchema.ts";
import { terraform004Track } from "../src/tracks/terraform-004/index.ts";

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe("Timed Exam Engine (examEngine.ts)", () => {
  it("creates deterministic shuffled sessions preserving 100% of questions without duplicates", () => {
    const unshuffled = createExamSession(terraform004Track, {
      examSet: 1,
      shuffle: false,
    });
    expect(unshuffled.trackId).toBe("terraform-004");
    expect(unshuffled.examSet).toBe(1);
    expect(unshuffled.durationSeconds).toBe(terraform004Track.examDurationMinutes * 60);
    expect(unshuffled.passingScorePercent).toBe(70);
    expect(unshuffled.shuffled).toBe(false);
    expect(unshuffled.questions.map((q) => q.id)).toEqual(
      terraform004Track.questions.map((q) => q.id),
    );

    const shuffledA = createExamSession(terraform004Track, {
      examSet: 1,
      shuffle: true,
      random: createSeededRandom(42),
    });
    const shuffledB = createExamSession(terraform004Track, {
      examSet: 1,
      shuffle: true,
      random: createSeededRandom(42),
    });

    const idsA = shuffledA.questions.map((q) => q.id);
    const idsB = shuffledB.questions.map((q) => q.id);

    expect(idsA).toEqual(idsB);
    expect(idsA).not.toEqual(terraform004Track.questions.map((q) => q.id));
    expect(new Set(idsA).size).toBe(60);
    expect([...idsA].sort()).toEqual(
      terraform004Track.questions.map((q) => q.id).sort(),
    );
  });

  it("supports Practice random vs sequential ordering without losing/duplicating questions and keeping options fixed", () => {
    const originalIds = terraform004Track.questions.map((q) => q.id);
    const originalOptionsById = new Map(
      terraform004Track.questions.map((q) => [q.id, q.options.map((o) => o.id)]),
    );

    const sequentialOrder = buildPracticeQuestionOrder(
      terraform004Track.questions,
      "sequential",
    );
    expect(sequentialOrder).toEqual(originalIds);

    const randomOrder = buildPracticeQuestionOrder(
      terraform004Track.questions,
      "random",
      createSeededRandom(99),
    );
    expect(randomOrder).toHaveLength(60);
    expect(new Set(randomOrder).size).toBe(60);
    expect(randomOrder).not.toEqual(originalIds);
    expect([...randomOrder].sort()).toEqual([...originalIds].sort());

    // Options A/B/C/D inside every question remain untouched and in their fixed order
    for (const question of terraform004Track.questions) {
      expect(question.options.map((o) => o.id)).toEqual(
        originalOptionsById.get(question.id),
      );
    }
  });

  it("auto-detects available exam sets and unlocks 60-question random mock when >60 questions exist", () => {
    const currentSets = getAvailableExamSets(terraform004Track);
    expect(currentSets).toEqual([{ id: 1, questionCount: 60 }]);

    const syntheticExam2: ExamQuestion[] = terraform004Track.questions.map(
      (q, index) => ({
        ...q,
        id: `TF004-D1-${String(200 + index).padStart(3, "0")}`,
        examSet: 2,
      }),
    );
    const expandedTrack: CertificationTrack = {
      ...terraform004Track,
      questions: [...terraform004Track.questions, ...syntheticExam2],
    };

    const expandedSets = getAvailableExamSets(expandedTrack);
    expect(expandedSets).toEqual([
      { id: 1, questionCount: 60 },
      { id: 2, questionCount: 60 },
      { id: "random", questionCount: 60 },
    ]);

    const randomMock = createExamSession(expandedTrack, {
      examSet: "random",
      random: createSeededRandom(7),
    });
    expect(randomMock.examSet).toBe("random");
    expect(randomMock.questions).toHaveLength(60);
    expect(new Set(randomMock.questions.map((q) => q.id)).size).toBe(60);
  });

  it("enforces exact grading across single-choice, multiple-select (no partial credit), and true-false", () => {
    const single = terraform004Track.questions.find((q) => q.type === "single-choice");
    const multi = terraform004Track.questions.find((q) => q.type === "multiple-select");
    const tf = terraform004Track.questions.find((q) => q.type === "true-false");

    expect(single).toBeDefined();
    expect(multi).toBeDefined();
    expect(tf).toBeDefined();
    if (!single || !multi || !tf) {
      return;
    }

    expect(gradeQuestion(single, single.correctOptionIds).isCorrect).toBe(true);
    expect(gradeQuestion(single, []).isCorrect).toBe(false);

    // Multiple-select requires exact set match (no partial credit)
    const partialMulti = multi.correctOptionIds.slice(0, 1);
    expect(gradeQuestion(multi, partialMulti).isCorrect).toBe(false);
    expect(
      gradeQuestion(multi, [...multi.correctOptionIds].reverse()).isCorrect,
    ).toBe(true);

    expect(gradeQuestion(tf, tf.correctOptionIds).isCorrect).toBe(true);
    const wrongTf = tf.options.find((opt) => !tf.correctOptionIds.includes(opt.id));
    expect(wrongTf).toBeDefined();
    if (wrongTf) {
      expect(gradeQuestion(tf, [wrongTf.id]).isCorrect).toBe(false);
    }
  });

  it("enforces passing threshold strictly: 69% fails, 70% passes", () => {
    const template = terraform004Track.questions[0];
    expect(template).toBeDefined();
    if (!template) {
      return;
    }

    const hundredQuestions: ExamQuestion[] = Array.from({ length: 100 }, (_, i) => ({
      ...template,
      id: `TF004-D1-${String(i + 1).padStart(3, "0")}`,
    }));

    const buildAnswers = (correctCount: number): Record<string, readonly string[]> => {
      const result: Record<string, readonly string[]> = {};
      const wrongOption = template.options.find(
        (opt) => !template.correctOptionIds.includes(opt.id),
      );
      const wrongId = wrongOption?.id ?? "";
      for (let i = 0; i < hundredQuestions.length; i += 1) {
        const question = hundredQuestions[i];
        if (!question) {
          continue;
        }
        result[question.id] =
          i < correctCount ? template.correctOptionIds : [wrongId];
      }
      return result;
    };

    const failReport = computeExamReport(
      terraform004Track,
      hundredQuestions,
      buildAnswers(69),
      {},
      1200,
    );
    expect(failReport.scorePercent).toBe(69);
    expect(failReport.passed).toBe(false);
    expect(failReport.incorrectQuestionIds).toHaveLength(31);

    const passReport = computeExamReport(
      terraform004Track,
      hundredQuestions,
      buildAnswers(70),
      {},
      1200,
    );
    expect(passReport.scorePercent).toBe(70);
    expect(passReport.passed).toBe(true);
    expect(passReport.incorrectQuestionIds).toHaveLength(30);
    expect(passReport.avgSecondsPerQuestion).toBe(12);
  });

  it("computes exact 8-domain breakdown with needsReview flags across 60 questions", () => {
    const answers: Record<string, readonly string[]> = {};
    const flags: Record<string, boolean> = {};

    // Answer all questions correctly EXCEPT all questions in domains 1 (7q) and 4 (8q) -> 15 missed, 45/60 = 75%
    const failDomains = new Set(["iac-concepts", "terraform-configuration"]);
    for (const question of terraform004Track.questions) {
      if (failDomains.has(question.domainId)) {
        const wrong = question.options.find(
          (opt) => !question.correctOptionIds.includes(opt.id),
        );
        answers[question.id] = wrong ? [wrong.id] : [];
        flags[question.id] = true;
      } else {
        answers[question.id] = [...question.correctOptionIds];
      }
    }

    const report = computeExamReport(
      terraform004Track,
      terraform004Track.questions,
      answers,
      flags,
      900,
    );

    expect(report.domainBreakdown).toHaveLength(8);
    expect(report.correctCount).toBe(45);
    expect(report.totalQuestions).toBe(60);
    expect(report.scorePercent).toBe(75);
    expect(report.passed).toBe(true);
    expect(report.elapsedSeconds).toBe(900);
    expect(report.avgSecondsPerQuestion).toBe(15);
    expect(report.flaggedCount).toBe(15);
    expect(report.incorrectQuestionIds).toHaveLength(15);

    for (const domainDiag of report.domainBreakdown) {
      expect(domainDiag.total).toBeGreaterThanOrEqual(7);
      if (failDomains.has(domainDiag.domainId)) {
        expect(domainDiag.correct).toBe(0);
        expect(domainDiag.percent).toBe(0);
        expect(domainDiag.needsReview).toBe(true);
      } else {
        expect(domainDiag.correct).toBe(domainDiag.total);
        expect(domainDiag.percent).toBe(100);
        expect(domainDiag.needsReview).toBe(false);
      }
    }
  });

  it("tracks answered, flagged, and unanswered counters and formats timer strings", () => {
    const q1 = terraform004Track.questions[0];
    const q2 = terraform004Track.questions[1];
    const q3 = terraform004Track.questions[2];
    expect(q1 && q2 && q3).toBeTruthy();
    if (!q1 || !q2 || !q3) {
      return;
    }

    const progress = computeExamProgress(
      terraform004Track.questions,
      {
        [q1.id]: [q1.options[0]?.id ?? ""],
        [q2.id]: [],
        [q3.id]: [q3.options[0]?.id ?? ""],
      },
      {
        [q1.id]: true,
        [q2.id]: true,
        [q3.id]: false,
      },
    );

    expect(progress).toEqual({
      totalQuestions: 60,
      answeredCount: 2,
      flaggedCount: 2,
      unansweredCount: 58,
    });

    expect(formatTimer(3600)).toBe("60:00");
    expect(formatTimer(599)).toBe("09:59");
    expect(formatTimer(0)).toBe("00:00");
    expect(formatTimer(-15)).toBe("00:00");
  });

  it("filters exam review results by combined status and domain and computes domain-scoped counts", () => {
    const answers: Record<string, readonly string[]> = {};
    const flags: Record<string, boolean> = {};

    const domain1Id = terraform004Track.domains[0]?.id ?? "";
    const domain5Id = terraform004Track.domains[4]?.id ?? "";
    expect(domain1Id).toBeTruthy();
    expect(domain5Id).toBeTruthy();
    const domain1Questions = terraform004Track.questions.filter(
      (q) => q.domainId === domain1Id,
    );
    const domain5Questions = terraform004Track.questions.filter(
      (q) => q.domainId === domain5Id,
    );

    expect(domain1Questions.length).toBeGreaterThanOrEqual(2);
    expect(domain5Questions.length).toBeGreaterThanOrEqual(2);

    for (const q of terraform004Track.questions) {
      answers[q.id] = [...q.correctOptionIds];
    }

    // Mark 2 questions in Domain 5 as incorrect and 1 of them as flagged
    const d5q0 = domain5Questions[0];
    const d5q1 = domain5Questions[1];
    if (d5q0 && d5q1) {
      const wrong0 = d5q0.options.find(
        (opt) => !d5q0.correctOptionIds.includes(opt.id),
      );
      const wrong1 = d5q1.options.find(
        (opt) => !d5q1.correctOptionIds.includes(opt.id),
      );
      answers[d5q0.id] = wrong0 ? [wrong0.id] : [];
      answers[d5q1.id] = wrong1 ? [wrong1.id] : [];
      flags[d5q0.id] = true;
    }

    const report = computeExamReport(
      terraform004Track,
      terraform004Track.questions,
      answers,
      flags,
      600,
    );

    // Combined counts scoped to Domain 5
    const d5Counts = computeReviewStatusCounts(report.questionResults, domain5Id);
    expect(d5Counts).toEqual({
      all: domain5Questions.length,
      incorrect: 2,
      flagged: 1,
      correct: domain5Questions.length - 2,
    });

    // Global counts
    const allCounts = computeReviewStatusCounts(report.questionResults, "all");
    expect(allCounts).toEqual({
      all: 60,
      incorrect: 2,
      flagged: 1,
      correct: 58,
    });

    // Combined filter: incorrect in Domain 5 -> exactly 2 results preserving original index
    const d5Incorrect = filterExamReviewResults(
      report.questionResults,
      "incorrect",
      domain5Id,
    );
    expect(d5Incorrect).toHaveLength(2);
    expect(d5Incorrect.every((item) => item.entry.question.domainId === domain5Id)).toBe(true);
    expect(d5Incorrect.every((item) => !item.entry.grade.isCorrect)).toBe(true);

    // Combined filter: flagged in Domain 5 -> exactly 1 result
    const d5Flagged = filterExamReviewResults(
      report.questionResults,
      "flagged",
      domain5Id,
    );
    expect(d5Flagged).toHaveLength(1);
    expect(d5Flagged[0]?.entry.question.id).toBe(d5q0?.id);

    // Combined filter returning empty: incorrect in Domain 1 -> 0 results
    const d1Incorrect = filterExamReviewResults(
      report.questionResults,
      "incorrect",
      domain1Id,
    );
    expect(d1Incorrect).toHaveLength(0);

    // Combined filter: correct in Domain 5 -> total - 2
    const d5Correct = filterExamReviewResults(
      report.questionResults,
      "correct",
      domain5Id,
    );
    expect(d5Correct).toHaveLength(domain5Questions.length - 2);
  });
});
