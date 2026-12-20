import { describe, expect, it } from "vitest";
import { gradeQuestion, summarizeSession } from "../src/engine/grading.ts";
import { terraform004Track } from "../src/tracks/terraform-004/index.ts";

const singleChoiceQuestion = terraform004Track.questions.find(
  (q) => q.type === "single-choice",
);
const multipleSelectQuestion = terraform004Track.questions.find(
  (q) => q.type === "multiple-select",
);
const trueFalseQuestion = terraform004Track.questions.find(
  (q) => q.type === "true-false",
);

describe("Deterministic exam grading engine", () => {
  it("grades single-choice questions accurately", () => {
    expect(singleChoiceQuestion).toBeDefined();
    if (!singleChoiceQuestion) {
      return;
    }

    const correctId = singleChoiceQuestion.correctOptionIds[0];
    const wrongOption = singleChoiceQuestion.options.find(
      (opt) => opt.id !== correctId,
    );
    expect(correctId).toBeDefined();
    expect(wrongOption).toBeDefined();
    if (!correctId || !wrongOption) {
      return;
    }

    expect(gradeQuestion(singleChoiceQuestion, [correctId]).isCorrect).toBe(true);
    expect(gradeQuestion(singleChoiceQuestion, [wrongOption.id]).isCorrect).toBe(false);
    expect(gradeQuestion(singleChoiceQuestion, []).isCorrect).toBe(false);
  });

  it("grades multiple-select questions with order-independent exact set matching", () => {
    expect(multipleSelectQuestion).toBeDefined();
    if (!multipleSelectQuestion) {
      return;
    }

    const reversedCorrect = [...multipleSelectQuestion.correctOptionIds].reverse();
    const firstOnly = multipleSelectQuestion.correctOptionIds[0];
    const wrongOption = multipleSelectQuestion.options.find(
      (opt) => !multipleSelectQuestion.correctOptionIds.includes(opt.id),
    );
    expect(firstOnly).toBeDefined();
    expect(wrongOption).toBeDefined();
    if (!firstOnly || !wrongOption) {
      return;
    }

    // Reversed order + duplicate ID + unknown ID ignored -> exact match
    const passed = gradeQuestion(multipleSelectQuestion, [
      ...reversedCorrect,
      firstOnly,
      "non-existent-option",
    ]);
    expect(passed.isCorrect).toBe(true);
    expect(passed.missingOptionIds).toEqual([]);
    expect(passed.unexpectedOptionIds).toEqual([]);

    // Partial selection fails
    const partial = gradeQuestion(multipleSelectQuestion, [firstOnly]);
    expect(partial.isCorrect).toBe(false);
    expect(partial.missingOptionIds.length).toBeGreaterThan(0);

    // Extra incorrect option fails
    const withExtra = gradeQuestion(multipleSelectQuestion, [
      ...multipleSelectQuestion.correctOptionIds,
      wrongOption.id,
    ]);
    expect(withExtra.isCorrect).toBe(false);
    expect(withExtra.unexpectedOptionIds).toEqual([wrongOption.id]);
  });

  it("grades true-false questions accurately", () => {
    expect(trueFalseQuestion).toBeDefined();
    if (!trueFalseQuestion) {
      return;
    }

    const correctId = trueFalseQuestion.correctOptionIds[0];
    const wrongId = correctId === "true" ? "false" : "true";
    expect(correctId).toBeDefined();
    if (!correctId) {
      return;
    }

    expect(gradeQuestion(trueFalseQuestion, [correctId]).isCorrect).toBe(true);
    expect(gradeQuestion(trueFalseQuestion, [wrongId]).isCorrect).toBe(false);
  });

  it("summarizes live session metrics accurately", () => {
    const q1 = terraform004Track.questions[0];
    const q2 = terraform004Track.questions[1];
    expect(q1).toBeDefined();
    expect(q2).toBeDefined();
    if (!q1 || !q2) {
      return;
    }

    const wrongForQ2 = q2.options.find(
      (opt) => !q2.correctOptionIds.includes(opt.id),
    );
    expect(wrongForQ2).toBeDefined();
    if (!wrongForQ2) {
      return;
    }

    const summary = summarizeSession(terraform004Track.questions, {
      [q1.id]: q1.correctOptionIds,
      [q2.id]: [wrongForQ2.id],
    });

    expect(summary).toEqual({
      totalQuestions: 16,
      answeredCount: 2,
      correctCount: 1,
      incorrectCount: 1,
      accuracyPercent: 50,
    });
  });
});
