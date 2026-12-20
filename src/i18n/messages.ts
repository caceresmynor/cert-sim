import type { Locale } from "../shared/trackSchema.ts";

export interface Messages {
  readonly documentTitle: string;
  readonly appVersion: string;
  readonly apiStatusOk: string;
  readonly apiStatusChecking: string;
  readonly apiStatusOffline: string;
  readonly languageToggleLabel: string;
  readonly trackSelectorLabel: string;
  readonly bannerOfficialExamLang: string;
  readonly bannerVerifiedQuestions: string;
  readonly bannerDurationMinutes: string;
  readonly bannerPassingScore: string;
  readonly tabSimulator: string;
  readonly tabCoverage: string;
  readonly domainFilterLabel: string;
  readonly domainFilterAll: string;
  readonly liveScoreLabel: string;
  readonly answeredProgressLabel: string;
  readonly resetSessionButton: string;
  readonly questionCounterPrefix: string;
  readonly questionOf: string;
  readonly domainBadgePrefix: string;
  readonly objectiveBadgePrefix: string;
  readonly typeSingleChoice: string;
  readonly typeMultipleSelect: string;
  readonly typeTrueFalse: string;
  readonly selectOneHint: string;
  readonly selectMultipleHint: string;
  readonly viewInOfficialEn: string;
  readonly viewInOfficialEs: string;
  readonly backToSpanish: string;
  readonly backToEnglish: string;
  readonly viewingOfficialBadge: string;
  readonly codeSnippetLabel: string;
  readonly checkAnswerButton: string;
  readonly clearSelectionButton: string;
  readonly prevQuestionButton: string;
  readonly nextQuestionButton: string;
  readonly resultCorrect: string;
  readonly resultIncorrect: string;
  readonly verifiedFactLabel: string;
  readonly explanationLabel: string;
  readonly officialSourceLink: string;
  readonly questionNavLabel: string;
  readonly coverageHeading: string;
  readonly coverageSubtitle: string;
  readonly coverageColDomain: string;
  readonly coverageColObjectives: string;
  readonly coverageColQuestions: string;
  readonly coverageColSources: string;
  readonly coverageTotalLabel: string;
  readonly phase2BannerTitle: string;
  readonly phase2BannerBody: string;
  readonly footerDisclaimer: string;
  readonly footerRepoLabel: string;
  readonly footerSisterToolsLabel: string;
}

export const MESSAGES: Readonly<Record<Locale, Messages>> = {
  es: {
    documentTitle: "cert-sim — Simulador de Exámenes de Certificación",
    appVersion: "v0.1.0",
    apiStatusOk: "API ok",
    apiStatusChecking: "API ...",
    apiStatusOffline: "API offline",
    languageToggleLabel: "Idioma de la interfaz",
    trackSelectorLabel: "Certificación",
    bannerOfficialExamLang: "Examen oficial",
    bannerVerifiedQuestions: "preguntas verificadas",
    bannerDurationMinutes: "min",
    bannerPassingScore: "aprobación",
    tabSimulator: "Simulador",
    tabCoverage: "Cobertura",
    domainFilterLabel: "Dominio",
    domainFilterAll: "Todos los dominios",
    liveScoreLabel: "Marcador en vivo",
    answeredProgressLabel: "respondidas",
    resetSessionButton: "Reiniciar sesión",
    questionCounterPrefix: "Pregunta",
    questionOf: "de",
    domainBadgePrefix: "Dominio",
    objectiveBadgePrefix: "Objetivo",
    typeSingleChoice: "Selección única",
    typeMultipleSelect: "Selección múltiple",
    typeTrueFalse: "Verdadero / Falso",
    selectOneHint: "Selecciona una opción",
    selectMultipleHint: "Selecciona todas las opciones correctas",
    viewInOfficialEn: "Ver en inglés",
    viewInOfficialEs: "Ver en español",
    backToSpanish: "Ver en español",
    backToEnglish: "Ver en inglés",
    viewingOfficialBadge: "Idioma oficial del examen",
    codeSnippetLabel: "HCL · Terraform 1.12",
    checkAnswerButton: "Validar respuesta",
    clearSelectionButton: "Reintentar",
    prevQuestionButton: "Anterior",
    nextQuestionButton: "Siguiente",
    resultCorrect: "Respuesta correcta",
    resultIncorrect: "Respuesta incorrecta",
    verifiedFactLabel: "Hecho verificado",
    explanationLabel: "Explicación",
    officialSourceLink: "Fuente oficial",
    questionNavLabel: "Navegación de preguntas",
    coverageHeading: "Cobertura del examen",
    coverageSubtitle:
      "Distribución de preguntas verificadas por dominio oficial y fuentes directas de documentación.",
    coverageColDomain: "Dominio oficial",
    coverageColObjectives: "Sub-objetivos",
    coverageColQuestions: "Preguntas",
    coverageColSources: "Documentación oficial",
    coverageTotalLabel: "Total verificado",
    phase2BannerTitle: "Próximamente · Fase 2",
    phase2BannerBody:
      "Modo Examen Cronometrado (60 min), marcado de preguntas para revisión, diagnóstico por dominio y ampliación del banco verificado.",
    footerDisclaimer:
      "Simulador independiente de práctica. No afiliado, respaldado ni patrocinado por HashiCorp ni por los proveedores listados.",
    footerRepoLabel: "Repositorio",
    footerSisterToolsLabel: "Suite",
  },
  en: {
    documentTitle: "cert-sim — Certification Exam Simulator",
    appVersion: "v0.1.0",
    apiStatusOk: "API ok",
    apiStatusChecking: "API ...",
    apiStatusOffline: "API offline",
    languageToggleLabel: "Interface language",
    trackSelectorLabel: "Certification track",
    bannerOfficialExamLang: "Official exam",
    bannerVerifiedQuestions: "verified questions",
    bannerDurationMinutes: "min",
    bannerPassingScore: "passing",
    tabSimulator: "Simulator",
    tabCoverage: "Exam Coverage",
    domainFilterLabel: "Domain",
    domainFilterAll: "All domains",
    liveScoreLabel: "Live score",
    answeredProgressLabel: "answered",
    resetSessionButton: "Reset session",
    questionCounterPrefix: "Question",
    questionOf: "of",
    domainBadgePrefix: "Domain",
    objectiveBadgePrefix: "Objective",
    typeSingleChoice: "Single choice",
    typeMultipleSelect: "Multiple select",
    typeTrueFalse: "True / False",
    selectOneHint: "Select one option",
    selectMultipleHint: "Select all correct options",
    viewInOfficialEn: "View in English",
    viewInOfficialEs: "View in Spanish",
    backToSpanish: "View in Spanish",
    backToEnglish: "View in English",
    viewingOfficialBadge: "Official exam language",
    codeSnippetLabel: "HCL · Terraform 1.12",
    checkAnswerButton: "Check answer",
    clearSelectionButton: "Retry",
    prevQuestionButton: "Previous",
    nextQuestionButton: "Next",
    resultCorrect: "Correct answer",
    resultIncorrect: "Incorrect answer",
    verifiedFactLabel: "Verified fact",
    explanationLabel: "Explanation",
    officialSourceLink: "Official source",
    questionNavLabel: "Question navigation",
    coverageHeading: "Exam Coverage",
    coverageSubtitle:
      "Verified question counts by official domain with direct links to primary documentation sources.",
    coverageColDomain: "Official domain",
    coverageColObjectives: "Sub-objectives",
    coverageColQuestions: "Questions",
    coverageColSources: "Official documentation",
    coverageTotalLabel: "Verified total",
    phase2BannerTitle: "Coming in Phase 2",
    phase2BannerBody:
      "Timed Exam Mode (60 min), mark-for-review workflow, per-domain diagnostics, and an expanded verified question bank.",
    footerDisclaimer:
      "Independent practice simulator. Not affiliated with, endorsed by, or sponsored by HashiCorp or any listed vendors.",
    footerRepoLabel: "Repository",
    footerSisterToolsLabel: "Suite",
  },
};
