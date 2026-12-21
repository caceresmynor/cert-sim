import type {
  CertificationTrack,
  ExamQuestion,
  Locale,
} from "./trackSchema.ts";
import { buildAudioFilename } from "../utils/audioLinks.ts";

export type AudioLangSelection = "both" | "es" | "en";

export interface AudioManifestOptions {
  readonly lang?: AudioLangSelection;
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
  readonly scope: "all" | "domain";
  readonly domainId?: string;
  readonly domainCode?: string;
  readonly questionCount: number;
  readonly segments: readonly AudioSegment[];
}

export interface AudioManifest {
  readonly schemaVersion: 1;
  readonly trackId: string;
  readonly includeCode: boolean;
  readonly pauseSeconds: number;
  readonly packs: readonly AudioTrackPack[];
}

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"] as const;
const BETWEEN_QUESTIONS_PAUSE_SECONDS = 2;

export function cleanTextForTts(text: string): string {
  return text
    .replaceAll("`", "")
    .replace(/\s+/g, " ")
    .trim();
}

function buildQuestionSegments(
  question: ExamQuestion,
  indexInPack: number,
  totalInPack: number,
  locale: Locale,
  pauseSeconds: number,
): readonly AudioSegment[] {
  const promptText = cleanTextForTts(question.prompt[locale]);
  const optionLines = question.options.map((opt, idx) => {
    const letter = OPTION_LETTERS[idx] ?? String(idx + 1);
    const label = locale === "es" ? `Opción ${letter}` : `Option ${letter}`;
    return `${label}: ${cleanTextForTts(opt.text[locale])}.`;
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

  const answerIntro =
    locale === "es"
      ? correctLetters.length > 1
        ? `Respuestas correctas: ${correctLetters.join(" y ")}.`
        : `Respuesta correcta: ${correctLetters[0] ?? ""}.`
      : correctLetters.length > 1
        ? `Correct answers: ${correctLetters.join(" and ")}.`
        : `Correct answer: ${correctLetters[0] ?? ""}.`;

  const explanationText = cleanTextForTts(question.explanation[locale]);
  const factPrefix = locale === "es" ? "Hecho verificado:" : "Verified fact:";
  const verifiedFactText = cleanTextForTts(question.verifiedFact[locale]);

  const answerSpeech = `${answerIntro} ${explanationText} ${factPrefix} ${verifiedFactText}`;

  return [
    { type: "speech", text: questionSpeech },
    { type: "silence", seconds: pauseSeconds },
    { type: "speech", text: answerSpeech },
    { type: "silence", seconds: BETWEEN_QUESTIONS_PAUSE_SECONDS },
  ];
}

function buildPackIntroSegment(
  track: CertificationTrack,
  locale: Locale,
  questionCount: number,
  domainLabel?: string,
): AudioSegment {
  if (locale === "es") {
    const scopePart = domainLabel
      ? `Dominio ${domainLabel}`
      : "Banco completo";
    return {
      type: "speech",
      text: cleanTextForTts(
        `Simulador de audio ${track.title.es}. ${scopePart}. ${questionCount} preguntas de recuperación activa.`,
      ),
    };
  }

  const scopePart = domainLabel ? `Domain ${domainLabel}` : "Full bank";
  return {
    type: "speech",
    text: cleanTextForTts(
      `Audio drill for ${track.title.en}. ${scopePart}. ${questionCount} active recall questions.`,
    ),
  };
}

export function buildAudioManifest(
  track: CertificationTrack,
  options: AudioManifestOptions = {},
): AudioManifest {
  const langSelection = options.lang ?? "both";
  const pauseSeconds = Math.max(1, Math.round(options.pauseSeconds ?? 5));
  const includeCode = options.includeCode ?? false;

  const locales: readonly Locale[] =
    langSelection === "both" ? ["es", "en"] : [langSelection];

  const eligibleQuestions = includeCode
    ? track.questions
    : track.questions.filter((q) => !q.codeSnippet);

  const packs: AudioTrackPack[] = [];

  for (const locale of locales) {
    // Domain packs
    for (const domain of track.domains) {
      const domainQuestions = eligibleQuestions.filter(
        (q) => q.domainId === domain.id,
      );
      if (domainQuestions.length === 0) {
        continue;
      }

      const segments: AudioSegment[] = [
        buildPackIntroSegment(
          track,
          locale,
          domainQuestions.length,
          `${domain.code}: ${domain.name[locale]}`,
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

    // Full-bank pack
    if (eligibleQuestions.length > 0) {
      const allSegments: AudioSegment[] = [
        buildPackIntroSegment(track, locale, eligibleQuestions.length),
        { type: "silence", seconds: BETWEEN_QUESTIONS_PAUSE_SECONDS },
      ];

      for (let i = 0; i < eligibleQuestions.length; i += 1) {
        const question = eligibleQuestions[i];
        if (!question) {
          continue;
        }
        allSegments.push(
          ...buildQuestionSegments(
            question,
            i,
            eligibleQuestions.length,
            locale,
            pauseSeconds,
          ),
        );
      }

      packs.push({
        filename: buildAudioFilename(track.id, locale),
        trackId: track.id,
        locale,
        scope: "all",
        questionCount: eligibleQuestions.length,
        segments: allSegments,
      });
    }
  }

  return {
    schemaVersion: 1,
    trackId: track.id,
    includeCode,
    pauseSeconds,
    packs,
  };
}
