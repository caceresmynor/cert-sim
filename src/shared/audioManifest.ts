import { normalizeTextForTts } from "./ttsPronunciation.ts";
import {
  EXAM_SETS,
  type CertificationTrack,
  type ExamQuestion,
  type ExamSetNumber,
  type Locale,
} from "./trackSchema.ts";
import {
  buildAudioFilename,
  buildExamAudioFilename,
} from "../utils/audioLinks.ts";

export type AudioLangSelection = "both" | "es" | "en";
export type AudioExamSelection = "all" | ExamSetNumber;

export interface AudioManifestOptions {
  readonly lang?: AudioLangSelection;
  readonly exam?: AudioExamSelection;
  readonly pauseSeconds?: number;
  readonly includeCode?: boolean;
}

export type AudioSegment =
  | { readonly type: "speech"; readonly text: string }
  | { readonly type: "silence"; readonly seconds: number };

export interface AudioTrackPack {
  readonly filename: string;
  readonly trackId: string;
  readonly locale: Locale;
  readonly scope: "exam" | "domain";
  readonly examSet?: ExamSetNumber;
  readonly domainId?: string;
  readonly domainCode?: string;
  readonly questionCount: number;
  readonly segments: readonly AudioSegment[];
}

export interface AudioManifest {
  readonly schemaVersion: 1;
  readonly trackId: string;
  readonly exam: AudioExamSelection;
  readonly includeCode: boolean;
  readonly pauseSeconds: number;
  readonly packs: readonly AudioTrackPack[];
}

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"] as const;
const BETWEEN_QUESTIONS_PAUSE_SECONDS = 2;
const MAX_QUESTIONS_PER_EXAM_PACK = 60;

export function cleanTextForTts(text: string, locale?: Locale): string {
  if (locale) {
    return normalizeTextForTts(text, locale);
  }
  return text
    .replaceAll("`", "")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatCorrectAnswerAnnouncement(
  correctLetters: readonly string[],
  locale: Locale,
): string {
  const optionWord = locale === "es" ? "opción" : "option";
  const conjunction = locale === "es" ? "y" : "and";
  const labels = correctLetters.map((letter) => `${optionWord} ${letter}`);

  if (labels.length <= 1) {
    const single = labels[0] ?? `${optionWord} `;
    return locale === "es"
      ? `La respuesta correcta es: ${single}.`
      : `The correct answer is: ${single}.`;
  }

  const head = labels.slice(0, -1).join(", ");
  const last = labels[labels.length - 1] ?? "";
  const joined = `${head}, ${conjunction} ${last}`;
  return locale === "es"
    ? `Las respuestas correctas son: ${joined}.`
    : `The correct answers are: ${joined}.`;
}

function buildQuestionSegments(
  question: ExamQuestion,
  indexInPack: number,
  totalInPack: number,
  locale: Locale,
  pauseSeconds: number,
): readonly AudioSegment[] {
  let promptText = normalizeTextForTts(question.prompt[locale], locale);
  if (locale === "es" && promptText.endsWith("?") && !promptText.includes("¿")) {
    promptText = `¿${promptText}`;
  }
  if (question.type === "true-false") {
    const tfPrefix = locale === "es" ? "Verdadero o falso: " : "True or false: ";
    promptText = `${tfPrefix}${promptText}`;
  }

  const optionLines = question.options.map((opt, idx) => {
    const letter = OPTION_LETTERS[idx] ?? String(idx + 1);
    const label = locale === "es" ? `Opción ${letter}` : `Option ${letter}`;
    return `${label}: ${normalizeTextForTts(opt.text[locale], locale)}.`;
  });

  const intro =
    locale === "es"
      ? `Pregunta ${indexInPack + 1} de ${totalInPack}.`
      : `Question ${indexInPack + 1} of ${totalInPack}.`;

  const questionSpeech = `${intro} ${promptText} ${optionLines.join(" ")}`;

  const correctLetters = question.options
    .map((opt, idx) =>
      question.correctOptionIds.includes(opt.id)
        ? (OPTION_LETTERS[idx] ?? String(idx + 1))
        : null,
    )
    .filter((letter): letter is string => letter !== null);

  const answerIntro = formatCorrectAnswerAnnouncement(correctLetters, locale);
  const explanationText = normalizeTextForTts(question.explanation[locale], locale);
  const factPrefix = locale === "es" ? "Hecho verificado:" : "Verified fact:";
  const verifiedFactText = normalizeTextForTts(question.verifiedFact[locale], locale);

  const answerSpeech = `${answerIntro} ${explanationText} ${factPrefix} ${verifiedFactText}`;

  return [
    { type: "speech", text: questionSpeech },
    { type: "silence", seconds: pauseSeconds },
    { type: "speech", text: answerSpeech },
    { type: "silence", seconds: BETWEEN_QUESTIONS_PAUSE_SECONDS },
  ];
}

function formatCertificationNameForSpeech(
  track: CertificationTrack,
  locale: Locale,
): string {
  const vendorEscaped = track.vendor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const withoutVendorPrefix = track.title[locale]
    .replace(new RegExp(`^${vendorEscaped}\\s+Certified:?\\s*`, "i"), "")
    .replace(/^[A-Za-z0-9\s.-]+\s+Certified:?\s*/i, "");
  return withoutVendorPrefix.replace(/\((\d+)\)/g, "$1").replace(/\s+/g, " ").trim();
}

function buildPackIntroSegment(
  track: CertificationTrack,
  locale: Locale,
  scopeLabel: string,
  pauseSeconds: number,
): AudioSegment {
  const certName = formatCertificationNameForSpeech(track, locale);

  if (locale === "es") {
    return {
      type: "speech",
      text: normalizeTextForTts(
        `Cuestionario de práctica para la certificación ${certName}. ${scopeLabel}. Escucharás cada pregunta, seguida de una pausa de ${pauseSeconds} segundos para responder.`,
        locale,
      ),
    };
  }

  return {
    type: "speech",
    text: normalizeTextForTts(
      `Practice quiz for the ${certName} certification. ${scopeLabel}. You will hear each question followed by a ${pauseSeconds}-second pause to answer.`,
      locale,
    ),
  };
}

export function buildAudioManifest(
  track: CertificationTrack,
  options: AudioManifestOptions = {},
): AudioManifest {
  const langSelection = options.lang ?? "both";
  const examSelection: AudioExamSelection = options.exam ?? "all";
  const pauseSeconds = Math.max(1, Math.round(options.pauseSeconds ?? 5));
  const includeCode = options.includeCode ?? false;

  const locales: readonly Locale[] =
    langSelection === "both" ? ["es", "en"] : [langSelection];

  const targetExamSets: readonly ExamSetNumber[] =
    examSelection === "all"
      ? EXAM_SETS.filter((setNum) =>
          track.questions.some((q) => q.examSet === setNum),
        )
      : [examSelection];

  const scopedQuestions = track.questions.filter((q) =>
    targetExamSets.includes(q.examSet),
  );
  const eligibleQuestions = includeCode
    ? scopedQuestions
    : scopedQuestions.filter((q) => !q.codeSnippet);

  const packs: AudioTrackPack[] = [];

  for (const locale of locales) {
    // Domain packs (for the selected exam set scope)
    for (const domain of track.domains) {
      const domainQuestions = eligibleQuestions.filter(
        (q) => q.domainId === domain.id,
      );
      if (domainQuestions.length === 0) {
        continue;
      }

      const domainScopeLabel =
        locale === "es"
          ? `Dominio ${domain.code}: ${domain.name[locale]}`
          : `Domain ${domain.code}: ${domain.name[locale]}`;

      const segments: AudioSegment[] = [
        buildPackIntroSegment(
          track,
          locale,
          domainScopeLabel,
          pauseSeconds,
        ),
        { type: "silence", seconds: BETWEEN_QUESTIONS_PAUSE_SECONDS },
      ];

      for (let i = 0; i < domainQuestions.length; i += 1) {
        const question = domainQuestions[i];
        if (!question) {
          continue;
        }
        segments.push(
          ...buildQuestionSegments(
            question,
            i,
            domainQuestions.length,
            locale,
            pauseSeconds,
          ),
        );
      }

      packs.push({
        filename: buildAudioFilename(track.id, locale, domain.code),
        trackId: track.id,
        locale,
        scope: "domain",
        domainId: domain.id,
        domainCode: domain.code,
        questionCount: domainQuestions.length,
        segments,
      });
    }

    // Exam-scoped packs (max 60 questions per exam set)
    for (const examSet of targetExamSets) {
      const examQuestions = eligibleQuestions
        .filter((q) => q.examSet === examSet)
        .slice(0, MAX_QUESTIONS_PER_EXAM_PACK);

      if (examQuestions.length === 0) {
        continue;
      }

      const examScopeLabel =
        locale === "es" ? `Examen ${examSet}` : `Exam ${examSet}`;

      const examSegments: AudioSegment[] = [
        buildPackIntroSegment(
          track,
          locale,
          examScopeLabel,
          pauseSeconds,
        ),
        { type: "silence", seconds: BETWEEN_QUESTIONS_PAUSE_SECONDS },
      ];

      for (let i = 0; i < examQuestions.length; i += 1) {
        const question = examQuestions[i];
        if (!question) {
          continue;
        }
        examSegments.push(
          ...buildQuestionSegments(
            question,
            i,
            examQuestions.length,
            locale,
            pauseSeconds,
          ),
        );
      }

      packs.push({
        filename: buildExamAudioFilename(track.id, locale, examSet),
        trackId: track.id,
        locale,
        scope: "exam",
        examSet,
        questionCount: examQuestions.length,
        segments: examSegments,
      });
    }
  }

  return {
    schemaVersion: 1,
    trackId: track.id,
    exam: examSelection,
    includeCode,
    pauseSeconds,
    packs,
  };
}
