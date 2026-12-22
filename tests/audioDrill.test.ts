import { describe, expect, it } from "vitest";
import {
  buildAudioManifest,
  cleanTextForTts,
  formatCorrectAnswerAnnouncement,
} from "../src/shared/audioManifest.ts";
import {
  normalizeTextForTts,
  SPANISH_PHONETIC_GLOSSARY,
} from "../src/shared/ttsPronunciation.ts";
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

  it("normalizes snake_case, CLI flags, file extensions, and Spanish phonetic glossary without breaking English", () => {
    expect(SPANISH_PHONETIC_GLOSSARY.length).toBeGreaterThanOrEqual(15);

    const esSample =
      "Usa `depends_on`, `for_each`, `create_before_destroy` y `aws_s3_bucket` con --auto-approve y -lock=false. " +
      "Los providers y plugins de SaaS, PaaS e IaaS usan IaC, HCL, CLI, HCP, VCS, CI/CD, JSON y YAML. " +
      "El backend y el state de tu workspace en el registry no afectan un statement. Revisa main.tf, terraform.tfvars, terraform.tfstate y .terraform.lock.hcl.";

    const normalizedEs = normalizeTextForTts(esSample, "es");
    expect(normalizedEs).toContain("depends on");
    expect(normalizedEs).toContain("for ích");
    expect(normalizedEs).toContain("create before destroy");
    expect(normalizedEs).toContain("aws s3 bucket");
    expect(normalizedEs).toContain("auto approve");
    expect(normalizedEs).toContain("lock igual false");
    expect(normalizedEs).toContain("prováiders");
    expect(normalizedEs).toContain("pláguins");
    expect(normalizedEs).toContain("sas");
    expect(normalizedEs).toContain("pas");
    expect(normalizedEs).toContain("ías");
    expect(normalizedEs).toContain("i a cé");
    expect(normalizedEs).toContain("hache ce ele");
    expect(normalizedEs).toContain("ce ele í");
    expect(normalizedEs).toContain("hache ce pe");
    expect(normalizedEs).toContain("uve ce ese");
    expect(normalizedEs).toContain("ce i, ce de");
    expect(normalizedEs).toContain("J, S, O, N");
    expect(normalizedEs).toContain("yamel");
    expect(normalizedEs).toContain("bákend");
    expect(normalizedEs).toContain("estéit");
    expect(normalizedEs).toContain("uórkspeis");
    expect(normalizedEs).toContain("réyistri");
    expect(normalizedEs).toContain("statement");
    expect(normalizedEs).toContain("main punto T F");
    expect(normalizedEs).toContain("terraform punto T F vars");
    expect(normalizedEs).toContain("terraform punto T F estéit");
    expect(normalizedEs).toContain("punto H C L");
    expect(normalizedEs).not.toContain("_");
    expect(normalizedEs).not.toContain("`");

    // Clean spacing around acronyms, anti-vowel-fusion, and core workflow terms
    expect(normalizeTextForTts("Para IaC en Terraform", "es")).toBe(
      "Para i a cé en Terraform",
    );
    expect(normalizeTextForTts("la CLI y HCP", "es")).toBe(
      "la ce ele í, y hache ce pe",
    );
    expect(normalizeTextForTts("argumentos write-only", "es")).toBe(
      "argumentos gráit ónli",
    );
    expect(normalizeTextForTts("Write, Plan y Apply", "es")).toBe(
      "gráit, Plan y aplái",
    );

    const enSample =
      "Use `depends_on`, `for_each`, --auto-approve, and -lock=false with providers, plugins, SaaS, HCL, CLI, IaC, write-only, write, and apply.";
    const normalizedEn = normalizeTextForTts(enSample, "en");
    expect(normalizedEn).toContain("depends on");
    expect(normalizedEn).toContain("for each");
    expect(normalizedEn).toContain("auto approve");
    expect(normalizedEn).toContain("lock equals false");
    expect(normalizedEn).toContain("providers");
    expect(normalizedEn).toContain("plugins");
    expect(normalizedEn).toContain("SaaS");
    expect(normalizedEn).toContain("HCL");
    expect(normalizedEn).toContain("CLI");
    expect(normalizedEn).toContain("IaC");
    expect(normalizedEn).toContain("write-only");
    expect(normalizedEn).toContain("write, and apply");
    expect(normalizedEn).not.toContain("prováiders");
    expect(normalizedEn).not.toContain("estéit");
    expect(normalizedEn).not.toContain("gráit");
    expect(normalizedEn).not.toContain("aplái");
  });

  it("formats single and multiple correct answers clearly in ES and EN", () => {
    expect(formatCorrectAnswerAnnouncement(["B"], "es")).toBe(
      "La respuesta correcta es: opción B.",
    );
    expect(formatCorrectAnswerAnnouncement(["A", "C"], "es")).toBe(
      "Las respuestas correctas son: opción A, y opción C.",
    );
    expect(formatCorrectAnswerAnnouncement(["A", "B", "D"], "es")).toBe(
      "Las respuestas correctas son: opción A, opción B, y opción D.",
    );

    expect(formatCorrectAnswerAnnouncement(["B"], "en")).toBe(
      "The correct answer is: option B.",
    );
    expect(formatCorrectAnswerAnnouncement(["A", "C"], "en")).toBe(
      "The correct answers are: option A, and option C.",
    );
  });

  it("filters out codeSnippet questions by default, preserves bank immutability, and generates pure ES/EN exam-01 packs", () => {
    const originalSnapshot = structuredClone(terraform004Track.questions);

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

    // Original question bank texts must remain completely untouched
    expect(terraform004Track.questions).toEqual(originalSnapshot);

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

    // Multiple-select answers in the live ES manifest must use "opción A, y opción C"
    const esSpeechTexts = (exam1Es?.segments ?? [])
      .filter((seg): seg is { readonly type: "speech"; readonly text: string } => seg.type === "speech")
      .map((seg) => seg.text);
    expect(
      esSpeechTexts.some((text) =>
        text.includes("Las respuestas correctas son: opción A, y opción C."),
      ),
    ).toBe(true);
    expect(esSpeechTexts.every((text) => !text.includes("Respuestas correctas: A y C"))).toBe(true);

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

  it("prepends true-false spoken cues in ES/EN and adds opening ¿ in Spanish questions when missing", () => {
    const tfQuestion = terraform004Track.questions.find(
      (q) => q.examSet === 1 && q.type === "true-false",
    );
    const scQuestion = terraform004Track.questions.find(
      (q) => q.examSet === 1 && q.type === "single-choice" && !q.codeSnippet,
    );
    expect(tfQuestion).toBeDefined();
    expect(scQuestion).toBeDefined();
    if (!tfQuestion || !scQuestion) return;

    const clonedTrack = {
      ...terraform004Track,
      questions: [
        { ...tfQuestion },
        {
          ...scQuestion,
          prompt: {
            ...scQuestion.prompt,
            es: "Que comando valida la sintaxis de Terraform?",
          },
        },
      ],
    };

    const manifest = buildAudioManifest(clonedTrack, {
      lang: "both",
      exam: 1,
      pauseSeconds: 5,
      includeCode: true,
    });

    const esExam = manifest.packs.find(
      (p) => p.filename === "terraform-004-es-exam-01.mp3",
    );
    const enExam = manifest.packs.find(
      (p) => p.filename === "terraform-004-en-exam-01.mp3",
    );

    const esPrompts = (esExam?.segments ?? [])
      .filter((seg): seg is { readonly type: "speech"; readonly text: string } => seg.type === "speech")
      .map((seg) => seg.text);
    const enPrompts = (enExam?.segments ?? [])
      .filter((seg): seg is { readonly type: "speech"; readonly text: string } => seg.type === "speech")
      .map((seg) => seg.text);

    // true-false cue present only on true-false question
    expect(esPrompts.filter((t) => t.includes("Verdadero o falso: "))).toHaveLength(1);
    expect(enPrompts.filter((t) => t.includes("True or false: "))).toHaveLength(1);

    // opening ¿ prepended to Spanish question ending with ? when missing
    expect(
      esPrompts.some((t) => t.includes("¿Que comando valida la sintaxis de Terraform?")),
    ).toBe(true);
  });

  it("uses natural independent intro wording and eliminates raw / and * across the ES Exam 1 manifest", () => {
    const manifest = buildAudioManifest(terraform004Track, {
      lang: "both",
      exam: 1,
      pauseSeconds: 5,
      includeCode: false,
    });

    const esExam = manifest.packs.find(
      (p) => p.filename === "terraform-004-es-exam-01.mp3",
    );
    const enExam = manifest.packs.find(
      (p) => p.filename === "terraform-004-en-exam-01.mp3",
    );
    expect(esExam).toBeDefined();
    expect(enExam).toBeDefined();

    const esIntro = esExam?.segments[0];
    const enIntro = enExam?.segments[0];
    expect(esIntro?.type).toBe("speech");
    expect(enIntro?.type).toBe("speech");
    if (esIntro?.type === "speech") {
      expect(esIntro.text).toContain("Cuestionario de práctica");
      expect(esIntro.text).toContain("Terraform Associate 004");
      expect(esIntro.text).toContain("pausa de 5 segundos");
      expect(esIntro.text).not.toContain("Simulador de audio");
      expect(esIntro.text).not.toContain("HashiCorp Certified");
      expect(esIntro.text).not.toContain("recuperación activa");
    }
    if (enIntro?.type === "speech") {
      expect(enIntro.text).toContain("Practice quiz");
      expect(enIntro.text).toContain("Terraform Associate 004");
      expect(enIntro.text).toContain("5-second pause");
      expect(enIntro.text).not.toContain("HashiCorp Certified");
    }

    // Every ES pack speech segment must contain zero raw "/" and zero raw "*" / "var.*"
    for (const pack of manifest.packs.filter((p) => p.locale === "es")) {
      for (const seg of pack.segments) {
        if (seg.type === "speech") {
          expect(seg.text).not.toContain("/");
          expect(seg.text).not.toContain("*");
          expect(seg.text).not.toContain("var.*");
        }
      }
    }
  });

  it("expands EC2 instance types, new Spanish glossary terms, wildcards, and slashes cleanly", () => {
    const sample =
      "Instancias t3.micro, t3.medium, t3.large y m5.large con for_each y for each. " +
      "Configura hostname, hostnames, namespace, namespaces, GitHub, git, Cloudflare, file, files y validate. " +
      "Usa var.*, *.auto.tfvars, *.tfvars, *.tf, [*], Verdadero / Falso, plan/apply, hashicorp/aws y ./modules/vpc.";

    const es = normalizeTextForTts(sample, "es");
    expect(es).toContain("te 3 punto máicro");
    expect(es).toContain("te 3 punto mídium");
    expect(es).toContain("te 3 punto larch");
    expect(es).toContain("eme 5 punto larch");
    expect(es).toContain("for ích");
    expect(es).toContain("jóstneim");
    expect(es).toContain("jóstneims");
    expect(es).toContain("néimspeis");
    expect(es).toContain("néimspeises");
    expect(es).toContain("guítjab");
    expect(es).toContain("guit");
    expect(es).toContain("cláudfler");
    expect(es).toContain("fáil");
    expect(es).toContain("fáils");
    expect(es).toContain("válideit");
    expect(es).toContain("variables var");
    expect(es).toContain("archivos punto auto punto T F vars");
    expect(es).toContain("archivos punto T F vars");
    expect(es).toContain("archivos punto T F");
    expect(es).toContain("expresión splat");
    expect(es).toContain("Verdadero o Falso");
    expect(es).toContain("plan o aplái");
    expect(es).toContain("hashicorp barra aws");
    expect(es).toContain("carpeta local barra modules barra vpc");
    expect(es).not.toContain("/");
    expect(es).not.toContain("*");

    // Ensure English output is NOT corrupted by Spanish phonetic rules
    const en = normalizeTextForTts(
      "Use t3.micro, hostname, GitHub, namespace, Cloudflare, file, validate, and var.*.",
      "en",
    );
    expect(en).toContain("t3.micro");
    expect(en).toContain("hostname");
    expect(en).toContain("GitHub");
    expect(en).toContain("namespace");
    expect(en).toContain("Cloudflare");
    expect(en).toContain("file");
    expect(en).toContain("validate");
    expect(en).toContain("var references");
    expect(en).not.toContain("máicro");
    expect(en).not.toContain("guítjab");
    expect(en).not.toContain("cláudfler");
    expect(en).not.toContain("válideit");
  });
});
