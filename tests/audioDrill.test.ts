import { describe, expect, it } from "vitest";
import {
  buildAudioManifest,
  cleanTextForTts,
} from "../src/shared/audioManifest.ts";
import { terraform004Track } from "../src/tracks/terraform-004/index.ts";
import {
  buildAudioDownloadUrl,
  buildAudioFilename,
  buildExamAudioDownloadUrl,
  buildExamAudioFilename,
} from "../src/utils/audioLinks.ts";

describe("Audio Drill links and manifest generator", () => {
  it("generates exact MP3 filenames and GitHub Release URLs for exam sets and zero-padded domains", () => {
    expect(buildExamAudioFilename("terraform-004", "es", 1)).toBe(
      "terraform-004-es-exam-01.mp3",
    );
    expect(buildExamAudioFilename("terraform-004", "en", 1)).toBe(
      "terraform-004-en-exam-01.mp3",
    );
    expect(buildExamAudioFilename("terraform-004", "es", 2)).toBe(
      "terraform-004-es-exam-02.mp3",
    );
    expect(buildAudioFilename("terraform-004", "es")).toBe(
      "terraform-004-es-exam-01.mp3",
    );
    expect(buildAudioFilename("terraform-004", "es", "3")).toBe(
      "terraform-004-es-domain-03.mp3",
    );
    expect(buildAudioFilename("terraform-004", "en", "8")).toBe(
      "terraform-004-en-domain-08.mp3",
    );

    expect(buildExamAudioDownloadUrl(terraform004Track, "es", 1)).toBe(
      "https://github.com/caceresmynor/cert-sim/releases/download/audio-latest/terraform-004-es-exam-01.mp3",
    );
    expect(buildAudioDownloadUrl(terraform004Track, "en", "1")).toBe(
      "https://github.com/caceresmynor/cert-sim/releases/download/audio-latest/terraform-004-en-domain-01.mp3",
    );
    expect(
      buildExamAudioDownloadUrl({ id: "demo-track" }, "es", 1),
    ).toBeNull();
  });

  it("strips backticks and collapses whitespace cleanly for TTS", () => {
    expect(
      cleanTextForTts("Run `terraform fmt -check`   before\n`terraform plan`."),
    ).toBe("Run terraform fmt -check before terraform plan.");
  });

  it("filters out codeSnippet questions by default and generates pure ES/EN exam-01 packs with exact pauses", () => {
    const noCodeCount = terraform004Track.questions.filter(
      (q) => q.examSet === 1 && !q.codeSnippet,
    ).length;
    expect(noCodeCount).toBeGreaterThan(0);
    expect(noCodeCount).toBeLessThan(terraform004Track.questions.length);

    const exam1Manifest = buildAudioManifest(terraform004Track, {
      lang: "both",
      exam: 1,
      pauseSeconds: 5,
      includeCode: false,
    });

    expect(exam1Manifest.exam).toBe(1);

    const exam1Es = exam1Manifest.packs.find(
      (p) => p.filename === "terraform-004-es-exam-01.mp3",
    );
    const exam1En = exam1Manifest.packs.find(
      (p) => p.filename === "terraform-004-en-exam-01.mp3",
    );

    expect(exam1Es).toBeDefined();
    expect(exam1En).toBeDefined();
    expect(exam1Es?.scope).toBe("exam");
    expect(exam1Es?.examSet).toBe(1);
    expect(exam1Es?.questionCount).toBe(noCodeCount);
    expect(exam1En?.questionCount).toBe(noCodeCount);

    // Every speech segment must be free of raw backticks and include 5s active-recall pauses
    for (const pack of exam1Manifest.packs) {
      const has5sPause = pack.segments.some(
        (seg) => seg.type === "silence" && seg.seconds === 5,
      );
      expect(has5sPause).toBe(true);
      for (const seg of pack.segments) {
        if (seg.type === "speech") {
          expect(seg.text).not.toContain("`");
        }
      }
    }

    // With includeCode: true, all 60 Exam 1 questions are included
    const fullManifest = buildAudioManifest(terraform004Track, {
      lang: "en",
      exam: 1,
      pauseSeconds: 5,
      includeCode: true,
    });
    const fullEn = fullManifest.packs.find(
      (p) => p.filename === "terraform-004-en-exam-01.mp3",
    );
    expect(fullEn?.questionCount).toBe(60);
  });
});
