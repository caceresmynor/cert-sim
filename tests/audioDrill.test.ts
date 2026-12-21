import { describe, expect, it } from "vitest";
import {
  buildAudioManifest,
  cleanTextForTts,
} from "../src/shared/audioManifest.ts";
import { terraform004Track } from "../src/tracks/terraform-004/index.ts";
import {
  buildAudioDownloadUrl,
  buildAudioFilename,
} from "../src/utils/audioLinks.ts";

describe("Audio Drill links and manifest generator", () => {
  it("generates exact MP3 filenames and GitHub Release URLs for full bank and zero-padded domains", () => {
    expect(buildAudioFilename("terraform-004", "es")).toBe(
      "terraform-004-es-all.mp3",
    );
    expect(buildAudioFilename("terraform-004", "en")).toBe(
      "terraform-004-en-all.mp3",
    );
    expect(buildAudioFilename("terraform-004", "es", "3")).toBe(
      "terraform-004-es-domain-03.mp3",
    );
    expect(buildAudioFilename("terraform-004", "en", "8")).toBe(
      "terraform-004-en-domain-08.mp3",
    );

    expect(buildAudioDownloadUrl(terraform004Track, "es")).toBe(
      "https://github.com/caceresmynor/cert-sim/releases/download/audio-latest/terraform-004-es-all.mp3",
    );
    expect(buildAudioDownloadUrl(terraform004Track, "en", "1")).toBe(
      "https://github.com/caceresmynor/cert-sim/releases/download/audio-latest/terraform-004-en-domain-01.mp3",
    );
    expect(
      buildAudioDownloadUrl({ id: "demo-track" }, "es"),
    ).toBeNull();
  });

  it("strips backticks and collapses whitespace cleanly for TTS", () => {
    expect(
      cleanTextForTts("Run `terraform fmt -check`   before\n`terraform plan`."),
    ).toBe("Run terraform fmt -check before terraform plan.");
  });

  it("filters out codeSnippet questions by default and generates pure ES/EN packs with exact pauses", () => {
    const noCodeCount = terraform004Track.questions.filter(
      (q) => !q.codeSnippet,
    ).length;
    expect(noCodeCount).toBeGreaterThan(0);
    expect(noCodeCount).toBeLessThan(terraform004Track.questions.length);

    const defaultManifest = buildAudioManifest(terraform004Track, {
      lang: "both",
      pauseSeconds: 5,
      includeCode: false,
    });

    const allEs = defaultManifest.packs.find(
      (p) => p.filename === "terraform-004-es-all.mp3",
    );
    const allEn = defaultManifest.packs.find(
      (p) => p.filename === "terraform-004-en-all.mp3",
    );

    expect(allEs).toBeDefined();
    expect(allEn).toBeDefined();
    expect(allEs?.questionCount).toBe(noCodeCount);
    expect(allEn?.questionCount).toBe(noCodeCount);

    // Every speech segment must be free of raw backticks and include 5s active-recall pauses
    for (const pack of defaultManifest.packs) {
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

    // With includeCode: true, all 40 questions are included
    const fullManifest = buildAudioManifest(terraform004Track, {
      lang: "en",
      pauseSeconds: 5,
      includeCode: true,
    });
    const fullEn = fullManifest.packs.find(
      (p) => p.filename === "terraform-004-en-all.mp3",
    );
    expect(fullEn?.questionCount).toBe(40);
  });
});
