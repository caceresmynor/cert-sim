import { describe, expect, it } from "vitest";
import { terraform004Track } from "../src/tracks/terraform-004/index.ts";
import {
  clearExamSession,
  getExamStorageKey,
  loadExamSession,
  saveExamSession,
  type PersistedExamSession,
  type StorageLike,
} from "../src/utils/examStorage.ts";

function createMemoryStorage(): StorageLike & { readonly store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
    removeItem(key: string) {
      store.delete(key);
    },
  };
}

function buildValidPersistedSession(): PersistedExamSession {
  const firstQuestion = terraform004Track.questions[0];
  const firstOptionId = firstQuestion?.options[0]?.id ?? "true";

  return {
    version: 1,
    trackId: terraform004Track.id,
    examSet: 1,
    questionOrder: terraform004Track.questions.map((q) => q.id),
    currentIndex: 3,
    answers: firstQuestion ? { [firstQuestion.id]: [firstOptionId] } : {},
    flags: firstQuestion ? { [firstQuestion.id]: true } : {},
    remainingSeconds: 2400,
    durationSeconds: 3600,
    isPaused: false,
    shuffled: true,
    savedAt: 1_760_000_000_000,
  };
}

describe("Defensive examStorage persistence", () => {
  it("saves, restores, and clears a valid exam session with examSet", () => {
    const storage = createMemoryStorage();
    const session = buildValidPersistedSession();

    expect(saveExamSession(session, storage)).toBe(true);
    const restored = loadExamSession(terraform004Track, storage);
    expect(restored).toEqual(session);

    clearExamSession(terraform004Track.id, storage);
    expect(loadExamSession(terraform004Track, storage)).toBeNull();
  });

  it("silently discards corrupt JSON and pre-v0.5.0 sessions missing examSet", () => {
    const storage = createMemoryStorage();
    const key = getExamStorageKey(terraform004Track.id);
    storage.setItem(key, "{not-valid-json");

    expect(loadExamSession(terraform004Track, storage)).toBeNull();
    expect(storage.getItem(key)).toBeNull();

    const { examSet: _omitted, ...legacySession } = buildValidPersistedSession();
    void _omitted;
    storage.setItem(key, JSON.stringify(legacySession));
    expect(loadExamSession(terraform004Track, storage)).toBeNull();
    expect(storage.getItem(key)).toBeNull();
  });

  it("silently discards sessions whose question IDs or option IDs no longer match the track", () => {
    const storage = createMemoryStorage();
    const key = getExamStorageKey(terraform004Track.id);

    const staleOrder = buildValidPersistedSession();
    staleOrder.questionOrder[0] = "TF004-D9-999";
    saveExamSession(staleOrder, storage);
    expect(loadExamSession(terraform004Track, storage)).toBeNull();
    expect(storage.getItem(key)).toBeNull();

    const invalidOption = buildValidPersistedSession();
    const firstQId = terraform004Track.questions[0]?.id;
    if (firstQId) {
      invalidOption.answers[firstQId] = ["non-existent-option"];
    }
    saveExamSession(invalidOption, storage);
    expect(loadExamSession(terraform004Track, storage)).toBeNull();
    expect(storage.getItem(key)).toBeNull();
  });
});
