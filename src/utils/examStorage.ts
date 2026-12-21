import { z } from "zod";
import { DEFAULT_EXAM_QUESTION_LIMIT } from "../engine/examEngine.ts";
import {
  examSetSchema,
  type CertificationTrack,
} from "../shared/trackSchema.ts";

export const EXAM_STORAGE_PREFIX = "cert-sim-exam-v1:";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const persistedExamSetSchema = z.union([examSetSchema, z.literal("random")]);

const persistedExamSessionSchema = z
  .object({
    version: z.literal(1),
    trackId: z.string().min(1),
    examSet: persistedExamSetSchema,
    questionOrder: z.array(z.string().min(1)).min(1),
    currentIndex: z.number().int().min(0),
    answers: z.record(z.string(), z.array(z.string())),
    flags: z.record(z.string(), z.boolean()),
    remainingSeconds: z.number().int().min(0),
    durationSeconds: z.number().int().positive(),
    isPaused: z.boolean(),
    shuffled: z.boolean(),
    savedAt: z.number().int().positive(),
  })
  .strict();

export type PersistedExamSession = z.infer<typeof persistedExamSessionSchema>;

export function getExamStorageKey(trackId: string): string {
  return `${EXAM_STORAGE_PREFIX}${trackId}`;
}

function resolveStorage(customStorage?: StorageLike): StorageLike | null {
  if (customStorage) {
    return customStorage;
  }
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function clearExamSession(
  trackId: string,
  customStorage?: StorageLike,
): void {
  const storage = resolveStorage(customStorage);
  if (!storage) {
    return;
  }
  try {
    storage.removeItem(getExamStorageKey(trackId));
  } catch {
    // Ignore storage removal errors gracefully.
  }
}

export function saveExamSession(
  session: PersistedExamSession,
  customStorage?: StorageLike,
): boolean {
  const storage = resolveStorage(customStorage);
  if (!storage) {
    return false;
  }
  try {
    storage.setItem(getExamStorageKey(session.trackId), JSON.stringify(session));
    return true;
  } catch {
    return false;
  }
}

export function loadExamSession(
  track: CertificationTrack,
  customStorage?: StorageLike,
): PersistedExamSession | null {
  const storage = resolveStorage(customStorage);
  if (!storage) {
    return null;
  }

  let raw: string | null = null;
  try {
    raw = storage.getItem(getExamStorageKey(track.id));
  } catch {
    return null;
  }

  if (!raw) {
    return null;
  }

  try {
    const parsedJson: unknown = JSON.parse(raw);
    const parsed = persistedExamSessionSchema.safeParse(parsedJson);
    if (!parsed.success) {
      clearExamSession(track.id, storage);
      return null;
    }

    const data = parsed.data;
    if (data.trackId !== track.id) {
      clearExamSession(track.id, storage);
      return null;
    }

    const eligibleQuestions =
      data.examSet === "random"
        ? track.questions
        : track.questions.filter((q) => q.examSet === data.examSet);

    const expectedLength =
      data.examSet === "random"
        ? Math.min(DEFAULT_EXAM_QUESTION_LIMIT, eligibleQuestions.length)
        : eligibleQuestions.length;

    if (expectedLength === 0 || data.questionOrder.length !== expectedLength) {
      clearExamSession(track.id, storage);
      return null;
    }

    const questionsById = new Map(eligibleQuestions.map((q) => [q.id, q]));

    const seenOrderIds = new Set<string>();
    for (const qId of data.questionOrder) {
      if (!questionsById.has(qId) || seenOrderIds.has(qId)) {
        clearExamSession(track.id, storage);
        return null;
      }
      seenOrderIds.add(qId);
    }

    if (data.currentIndex >= data.questionOrder.length) {
      clearExamSession(track.id, storage);
      return null;
    }

    if (data.remainingSeconds <= 0 || data.remainingSeconds > data.durationSeconds) {
      clearExamSession(track.id, storage);
      return null;
    }

    for (const [qId, selectedOptionIds] of Object.entries(data.answers)) {
      const question = questionsById.get(qId);
      if (!question || !seenOrderIds.has(qId)) {
        clearExamSession(track.id, storage);
        return null;
      }
      const validOptions = new Set(question.options.map((opt) => opt.id));
      if (selectedOptionIds.some((optId) => !validOptions.has(optId))) {
        clearExamSession(track.id, storage);
        return null;
      }
    }

    for (const qId of Object.keys(data.flags)) {
      if (!seenOrderIds.has(qId)) {
        clearExamSession(track.id, storage);
        return null;
      }
    }

    return data;
  } catch {
    clearExamSession(track.id, storage);
    return null;
  }
}
