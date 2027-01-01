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
  readonly modePractice: string;
  readonly modeExam: string;
  readonly modeSelectorLabel: string;
  readonly practiceSubsetNoticePrefix: string;
  readonly practiceSubsetNoticeSuffix: string;
  readonly practiceReturnFullBank: string;
  readonly practiceOrderToggleLabel: string;
  readonly practiceOrderRandom: string;
  readonly practiceOrderSequential: string;
  readonly practiceShuffleButton: string;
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
  // Exam Mode — Start Screen
  readonly examStartHeading: string;
  readonly examStartSubtitle: string;
  readonly examSetSelectorLabel: string;
  readonly examSetNumberPrefix: string;
  readonly examSetRandomLabel: string;
  readonly examRuleQuestionsLabel: string;
  readonly examRuleDurationLabel: string;
  readonly examRulePassingLabel: string;
  readonly examRuleFeedbackLabel: string;
  readonly examRuleFeedbackValue: string;
  readonly examShuffleToggleLabel: string;
  readonly examStartButton: string;
  // Exam Mode — Live Session
  readonly examTimerLabel: string;
  readonly examAnsweredCounter: string;
  readonly examPauseButton: string;
  readonly examResumeButton: string;
  readonly examFinishButton: string;
  readonly examFlagButton: string;
  readonly examFlaggedButton: string;
  readonly examPausedTitle: string;
  readonly examPausedBody: string;
  readonly examFilterAll: string;
  readonly examFilterFlagged: string;
  readonly examFilterUnanswered: string;
  readonly examFilterEmpty: string;
  readonly examLegendCurrent: string;
  readonly examLegendAnswered: string;
  readonly examLegendFlagged: string;
  readonly examLegendPending: string;
  readonly examConfirmTitle: string;
  readonly examConfirmBody: string;
  readonly examConfirmAnswered: string;
  readonly examConfirmUnanswered: string;
  readonly examConfirmFlagged: string;
  readonly examConfirmCancel: string;
  readonly examConfirmSubmit: string;
  // Exam Mode — Results & Diagnostics
  readonly examVerdictPass: string;
  readonly examVerdictFail: string;
  readonly examScoreLabel: string;
  readonly examPassingMinLabel: string;
  readonly examCorrectRatioLabel: string;
  readonly examTimeUsedLabel: string;
  readonly examAvgPerQuestionLabel: string;
  readonly examSecondsUnit: string;
  readonly examDomainBreakdownHeading: string;
  readonly examDomainBreakdownHint: string;
  readonly examDomainFocusBadge: string;
  readonly examDomainPassBadge: string;
  readonly examReviewHeading: string;
  readonly examReviewFilterAll: string;
  readonly examReviewFilterIncorrect: string;
  readonly examReviewFilterFlagged: string;
  readonly examReviewFilterCorrect: string;
  readonly examReviewEmpty: string;
  readonly examReviewClearFilters: string;
  readonly examReviewYourAnswer: string;
  readonly examReviewCorrectAnswer: string;
  readonly examReviewNoAnswer: string;
  readonly examReviewFlaggedBadge: string;
  readonly examActionPracticeMissed: string;
  readonly examActionNewAttempt: string;
  // Exam Mode — Saved Session Resume
  readonly examResumeCardTitle: string;
  readonly examResumeSavedButton: string;
  readonly examDiscardSavedButton: string;
  // Audio Drill Downloads
  readonly audioDownloadAllLabel: string;
  readonly audioDownloadExamPrefix: string;
  readonly audioDownloadDomainPrefix: string;
  readonly audioCoverageFullPackButton: string;
  readonly audioCoverageExamPackPrefix: string;
  readonly audioCoverageColAudio: string;
  readonly audioCoverageDomainLink: string;
  readonly audioCoverageNote: string;
  // Coverage & Footer
  readonly coverageHeading: string;
  readonly coverageSubtitle: string;
  readonly coverageColDomain: string;
  readonly coverageColObjectives: string;
  readonly coverageColQuestions: string;
  readonly coverageColSources: string;
  readonly coverageTotalLabel: string;
  readonly footerDisclaimer: string;
  readonly footerRepoLabel: string;
  readonly footerSisterToolsLabel: string;
  readonly footerHubLabel: string;
}

export const MESSAGES: Readonly<Record<Locale, Messages>> = {
  es: {
    documentTitle: "cert-sim — Simulador de Exámenes de Certificación",
    appVersion: "v1.0.0",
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
    modePractice: "Práctica",
    modeExam: "Examen",
    modeSelectorLabel: "Modo de simulación",
    practiceSubsetNoticePrefix: "Practicando",
    practiceSubsetNoticeSuffix: "preguntas falladas en tu último examen",
    practiceReturnFullBank: "Volver al banco completo",
    practiceOrderToggleLabel: "Orden de preguntas",
    practiceOrderRandom: "Aleatorio",
    practiceOrderSequential: "Secuencial",
    practiceShuffleButton: "Mezclar",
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
    examStartHeading: "Modo Examen Cronometrado",
    examStartSubtitle:
      "Simula condiciones reales de examen: sin retroalimentación inmediata hasta finalizar y diagnóstico completo por dominio.",
    examSetSelectorLabel: "Selecciona el examen",
    examSetNumberPrefix: "Examen",
    examSetRandomLabel: "Simulacro aleatorio",
    examRuleQuestionsLabel: "Preguntas",
    examRuleDurationLabel: "Duración",
    examRulePassingLabel: "Mínimo para aprobar",
    examRuleFeedbackLabel: "Retroalimentación",
    examRuleFeedbackValue: "Al finalizar",
    examShuffleToggleLabel: "Mezclar orden de preguntas",
    examStartButton: "Iniciar examen",
    examTimerLabel: "Tiempo restante",
    examAnsweredCounter: "Respondidas",
    examPauseButton: "Pausar",
    examResumeButton: "Reanudar",
    examFinishButton: "Finalizar examen",
    examFlagButton: "Marcar para revisión",
    examFlaggedButton: "Marcada para revisión",
    examPausedTitle: "Examen en pausa",
    examPausedBody:
      "El temporizador está detenido y la pregunta se mantiene oculta para preservar condiciones reales de examen.",
    examFilterAll: "Todas",
    examFilterFlagged: "Marcadas",
    examFilterUnanswered: "Sin responder",
    examFilterEmpty: "No hay preguntas en este filtro.",
    examLegendCurrent: "Actual",
    examLegendAnswered: "Respondida",
    examLegendFlagged: "Marcada",
    examLegendPending: "Pendiente",
    examConfirmTitle: "¿Finalizar y calificar el examen?",
    examConfirmBody:
      "Todavía tienes preguntas pendientes o marcadas para revisión. Revisa el resumen antes de entregar:",
    examConfirmAnswered: "Respondidas",
    examConfirmUnanswered: "Sin responder",
    examConfirmFlagged: "Marcadas",
    examConfirmCancel: "Seguir revisando",
    examConfirmSubmit: "Entregar examen",
    examVerdictPass: "APROBADO",
    examVerdictFail: "NO APROBADO",
    examScoreLabel: "Puntaje obtenido",
    examPassingMinLabel: "Mínimo requerido",
    examCorrectRatioLabel: "Aciertos",
    examTimeUsedLabel: "Tiempo usado",
    examAvgPerQuestionLabel: "Promedio / pregunta",
    examSecondsUnit: "s",
    examDomainBreakdownHeading: "Diagnóstico por dominio oficial",
    examDomainBreakdownHint: "Haz clic en un dominio para filtrar la revisión detallada.",
    examDomainFocusBadge: "Reforzar",
    examDomainPassBadge: "Aprobado",
    examReviewHeading: "Revisión detallada de preguntas",
    examReviewFilterAll: "Todas",
    examReviewFilterIncorrect: "Incorrectas",
    examReviewFilterFlagged: "Marcadas",
    examReviewFilterCorrect: "Correctas",
    examReviewEmpty: "No hay preguntas que coincidan con este filtro.",
    examReviewClearFilters: "Limpiar filtros",
    examReviewYourAnswer: "Tu respuesta",
    examReviewCorrectAnswer: "Respuesta correcta",
    examReviewNoAnswer: "Sin responder",
    examReviewFlaggedBadge: "Marcada",
    examActionPracticeMissed: "Practicar solo incorrectas",
    examActionNewAttempt: "Nuevo intento",
    examResumeCardTitle: "Tienes un examen en curso guardado",
    examResumeSavedButton: "Reanudar examen en curso",
    examDiscardSavedButton: "Descartar e iniciar nuevo",
    audioDownloadAllLabel: "Descargar audio MP3 · Examen 1 (ES)",
    audioDownloadExamPrefix: "Descargar audio MP3 · Examen",
    audioDownloadDomainPrefix: "Audio MP3 · Dominio",
    audioCoverageFullPackButton: "Audio MP3 · Examen 1 (ES)",
    audioCoverageExamPackPrefix: "Audio MP3 · Examen",
    audioCoverageColAudio: "Audio MP3",
    audioCoverageDomainLink: "MP3 (ES)",
    audioCoverageNote:
      "Audio Drill de recuperación activa (pausa de 5 s para responder) en idioma puro. Excluye preguntas con bloques HCL largos para estudiar sin pantalla.",
    coverageHeading: "Cobertura del examen",
    coverageSubtitle:
      "Distribución de preguntas verificadas por dominio oficial y fuentes directas de documentación.",
    coverageColDomain: "Dominio oficial",
    coverageColObjectives: "Sub-objetivos",
    coverageColQuestions: "Preguntas",
    coverageColSources: "Documentación oficial",
    coverageTotalLabel: "Total verificado",
    footerDisclaimer:
      "Simulador independiente de práctica. No afiliado, respaldado ni patrocinado por HashiCorp ni por los proveedores listados.",
    footerRepoLabel: "Repositorio",
    footerSisterToolsLabel: "Suite",
    footerHubLabel: "Mynor Cáceres · Hub",
  },
  en: {
    documentTitle: "cert-sim — Certification Exam Simulator",
    appVersion: "v1.0.0",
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
    modePractice: "Practice",
    modeExam: "Exam",
    modeSelectorLabel: "Simulation mode",
    practiceSubsetNoticePrefix: "Practicing",
    practiceSubsetNoticeSuffix: "missed questions from your last exam",
    practiceReturnFullBank: "Return to full bank",
    practiceOrderToggleLabel: "Question order",
    practiceOrderRandom: "Random",
    practiceOrderSequential: "Sequential",
    practiceShuffleButton: "Shuffle",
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
    examStartHeading: "Timed Exam Mode",
    examStartSubtitle:
      "Simulate real exam conditions: no immediate feedback until submission and full per-domain diagnostics.",
    examSetSelectorLabel: "Select exam set",
    examSetNumberPrefix: "Exam",
    examSetRandomLabel: "Random mock",
    examRuleQuestionsLabel: "Questions",
    examRuleDurationLabel: "Duration",
    examRulePassingLabel: "Passing score",
    examRuleFeedbackLabel: "Feedback",
    examRuleFeedbackValue: "After submit",
    examShuffleToggleLabel: "Shuffle question order",
    examStartButton: "Start exam",
    examTimerLabel: "Time remaining",
    examAnsweredCounter: "Answered",
    examPauseButton: "Pause",
    examResumeButton: "Resume",
    examFinishButton: "Finish exam",
    examFlagButton: "Flag for review",
    examFlaggedButton: "Flagged for review",
    examPausedTitle: "Exam paused",
    examPausedBody:
      "The countdown is paused and the question is hidden to preserve realistic exam conditions.",
    examFilterAll: "All",
    examFilterFlagged: "Flagged",
    examFilterUnanswered: "Unanswered",
    examFilterEmpty: "No questions match this filter.",
    examLegendCurrent: "Current",
    examLegendAnswered: "Answered",
    examLegendFlagged: "Flagged",
    examLegendPending: "Pending",
    examConfirmTitle: "Finish and grade this exam?",
    examConfirmBody:
      "You still have unanswered or flagged questions. Review the summary before submitting:",
    examConfirmAnswered: "Answered",
    examConfirmUnanswered: "Unanswered",
    examConfirmFlagged: "Flagged",
    examConfirmCancel: "Keep reviewing",
    examConfirmSubmit: "Submit exam",
    examVerdictPass: "PASS",
    examVerdictFail: "FAIL",
    examScoreLabel: "Score",
    examPassingMinLabel: "Minimum required",
    examCorrectRatioLabel: "Correct",
    examTimeUsedLabel: "Time used",
    examAvgPerQuestionLabel: "Avg / question",
    examSecondsUnit: "s",
    examDomainBreakdownHeading: "Official domain breakdown",
    examDomainBreakdownHint: "Click a domain row to filter the detailed review.",
    examDomainFocusBadge: "Focus area",
    examDomainPassBadge: "Passed",
    examReviewHeading: "Detailed question review",
    examReviewFilterAll: "All",
    examReviewFilterIncorrect: "Incorrect",
    examReviewFilterFlagged: "Flagged",
    examReviewFilterCorrect: "Correct",
    examReviewEmpty: "No questions match this filter.",
    examReviewClearFilters: "Clear filters",
    examReviewYourAnswer: "Your answer",
    examReviewCorrectAnswer: "Correct answer",
    examReviewNoAnswer: "Unanswered",
    examReviewFlaggedBadge: "Flagged",
    examActionPracticeMissed: "Practice missed questions",
    examActionNewAttempt: "New attempt",
    examResumeCardTitle: "You have an in-progress exam saved",
    examResumeSavedButton: "Resume exam in progress",
    examDiscardSavedButton: "Discard and start new",
    audioDownloadAllLabel: "Download MP3 audio · Exam 1 (EN)",
    audioDownloadExamPrefix: "Download MP3 audio · Exam",
    audioDownloadDomainPrefix: "Audio MP3 · Domain",
    audioCoverageFullPackButton: "MP3 Audio · Exam 1 (EN)",
    audioCoverageExamPackPrefix: "MP3 Audio · Exam",
    audioCoverageColAudio: "Audio MP3",
    audioCoverageDomainLink: "MP3 (EN)",
    audioCoverageNote:
      "Active-recall Audio Drill (5 s pause to answer) in pure language. Excludes long HCL code-snippet questions for screen-free study.",
    coverageHeading: "Exam Coverage",
    coverageSubtitle:
      "Verified question counts by official domain with direct links to primary documentation sources.",
    coverageColDomain: "Official domain",
    coverageColObjectives: "Sub-objectives",
    coverageColQuestions: "Questions",
    coverageColSources: "Official documentation",
    coverageTotalLabel: "Verified total",
    footerDisclaimer:
      "Independent practice simulator. Not affiliated with, endorsed by, or sponsored by HashiCorp or any listed vendors.",
    footerRepoLabel: "Repository",
    footerSisterToolsLabel: "Suite",
    footerHubLabel: "Mynor Cáceres · Hub",
  },
};
