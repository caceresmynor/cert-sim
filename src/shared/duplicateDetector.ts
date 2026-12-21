import type {
  CertificationTrack,
  ExamQuestion,
  Locale,
} from "./trackSchema.ts";

export type DuplicateRule =
  | "exact-prompt-duplicate"
  | "near-duplicate-prompt"
  | "duplicate-domain-fact";

export interface DuplicateViolation {
  readonly rule: DuplicateRule;
  readonly questionIds: readonly [string, string];
  readonly locale?: Locale;
  readonly score: number;
  readonly message: string;
}

export const NEAR_DUPLICATE_PROMPT_THRESHOLD = 0.6;
export const DUPLICATE_DOMAIN_FACT_THRESHOLD = 0.7;

const EN_STOPWORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "can",
  "do",
  "does",
  "for",
  "from",
  "has",
  "have",
  "how",
  "if",
  "in",
  "into",
  "is",
  "it",
  "its",
  "of",
  "on",
  "or",
  "that",
  "the",
  "their",
  "this",
  "to",
  "was",
  "what",
  "when",
  "where",
  "which",
  "will",
  "with",
  "you",
  "your",
]);

const ES_STOPWORDS = new Set([
  "al",
  "como",
  "con",
  "cual",
  "cuales",
  "cuando",
  "de",
  "del",
  "el",
  "ella",
  "en",
  "es",
  "esa",
  "ese",
  "esta",
  "este",
  "esto",
  "ha",
  "la",
  "las",
  "lo",
  "los",
  "o",
  "para",
  "por",
  "que",
  "se",
  "si",
  "sin",
  "sobre",
  "son",
  "su",
  "sus",
  "un",
  "una",
  "unas",
  "uno",
  "unos",
  "y",
]);

/**
 * Normalizes text for exact comparison: lowercase, strip diacritics,
 * remove backticks and punctuation, collapse whitespace.
 */
export function normalizeTextForExactMatch(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Tokenizes text into normalized content tokens (punctuation and basic
 * EN/ES stopwords removed).
 */
export function tokenizeText(text: string, locale: Locale): readonly string[] {
  const stopwords = locale === "es" ? ES_STOPWORDS : EN_STOPWORDS;
  const normalized = normalizeTextForExactMatch(text);
  if (normalized.length === 0) {
    return [];
  }
  return normalized
    .split(" ")
    .filter((token) => token.length > 1 && !stopwords.has(token));
}

/**
 * Builds a feature set combining unigram tokens and adjacent bigrams.
 */
export function buildTokenAndBigramSet(
  text: string,
  locale: Locale,
): ReadonlySet<string> {
  const tokens = tokenizeText(text, locale);
  const features = new Set<string>();
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (!token) {
      continue;
    }
    features.add(token);
    const nextToken = tokens[i + 1];
    if (nextToken) {
      features.add(`${token}__${nextToken}`);
    }
  }
  return features;
}

/**
 * Computes Jaccard similarity |A ∩ B| / |A ∪ B| between two feature sets.
 */
export function jaccardSimilarity(
  a: ReadonlySet<string>,
  b: ReadonlySet<string>,
): number {
  if (a.size === 0 && b.size === 0) {
    return 0;
  }
  let intersection = 0;
  const [smaller, larger] = a.size <= b.size ? [a, b] : [b, a];
  for (const item of smaller) {
    if (larger.has(item)) {
      intersection += 1;
    }
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

interface IndexedQuestion {
  readonly question: ExamQuestion;
  readonly exactPromptEn: string;
  readonly exactPromptEs: string;
  readonly promptFeaturesEn: ReadonlySet<string>;
  readonly promptFeaturesEs: ReadonlySet<string>;
  readonly factFeaturesEn: ReadonlySet<string>;
}

/**
 * Deterministically detects exact duplicates, near-duplicate prompts, and
 * duplicate concepts within the same domain across a track's question bank.
 */
export function detectBankDuplicates(
  questions: readonly ExamQuestion[],
): readonly DuplicateViolation[] {
  const violations: DuplicateViolation[] = [];

  const indexed: IndexedQuestion[] = questions.map((question) => ({
    question,
    exactPromptEn: normalizeTextForExactMatch(question.prompt.en),
    exactPromptEs: normalizeTextForExactMatch(question.prompt.es),
    promptFeaturesEn: buildTokenAndBigramSet(question.prompt.en, "en"),
    promptFeaturesEs: buildTokenAndBigramSet(question.prompt.es, "es"),
    factFeaturesEn: buildTokenAndBigramSet(question.verifiedFact.en, "en"),
  }));

  for (let i = 0; i < indexed.length; i += 1) {
    const first = indexed[i];
    if (!first) {
      continue;
    }
    for (let j = i + 1; j < indexed.length; j += 1) {
      const second = indexed[j];
      if (!second) {
        continue;
      }

      const pair: readonly [string, string] = [
        first.question.id,
        second.question.id,
      ];

      // 1. Exact prompt duplicates (EN / ES)
      const isExactEn =
        first.exactPromptEn.length > 0 &&
        first.exactPromptEn === second.exactPromptEn;
      const isExactEs =
        first.exactPromptEs.length > 0 &&
        first.exactPromptEs === second.exactPromptEs;

      if (isExactEn) {
        violations.push({
          rule: "exact-prompt-duplicate",
          questionIds: pair,
          locale: "en",
          score: 1,
          message: `Questions '${pair[0]}' and '${pair[1]}' have identical normalized EN prompts.`,
        });
      }
      if (isExactEs) {
        violations.push({
          rule: "exact-prompt-duplicate",
          questionIds: pair,
          locale: "es",
          score: 1,
          message: `Questions '${pair[0]}' and '${pair[1]}' have identical normalized ES prompts.`,
        });
      }

      // 2. Near-duplicate prompts across all pairs (including across examSets)
      if (!isExactEn) {
        const simEn = jaccardSimilarity(
          first.promptFeaturesEn,
          second.promptFeaturesEn,
        );
        if (simEn >= NEAR_DUPLICATE_PROMPT_THRESHOLD) {
          violations.push({
            rule: "near-duplicate-prompt",
            questionIds: pair,
            locale: "en",
            score: Number(simEn.toFixed(3)),
            message: `Questions '${pair[0]}' and '${pair[1]}' have near-duplicate EN prompts (Jaccard=${simEn.toFixed(3)} >= ${NEAR_DUPLICATE_PROMPT_THRESHOLD}).`,
          });
        }
      }

      if (!isExactEs) {
        const simEs = jaccardSimilarity(
          first.promptFeaturesEs,
          second.promptFeaturesEs,
        );
        if (simEs >= NEAR_DUPLICATE_PROMPT_THRESHOLD) {
          violations.push({
            rule: "near-duplicate-prompt",
            questionIds: pair,
            locale: "es",
            score: Number(simEs.toFixed(3)),
            message: `Questions '${pair[0]}' and '${pair[1]}' have near-duplicate ES prompts (Jaccard=${simEs.toFixed(3)} >= ${NEAR_DUPLICATE_PROMPT_THRESHOLD}).`,
          });
        }
      }

      // 3. Duplicate concept within the same domain (verifiedFact.en)
      if (first.question.domainId === second.question.domainId) {
        const factSim = jaccardSimilarity(
          first.factFeaturesEn,
          second.factFeaturesEn,
        );
        if (factSim >= DUPLICATE_DOMAIN_FACT_THRESHOLD) {
          violations.push({
            rule: "duplicate-domain-fact",
            questionIds: pair,
            locale: "en",
            score: Number(factSim.toFixed(3)),
            message: `Questions '${pair[0]}' and '${pair[1]}' in domain '${first.question.domainId}' test a duplicate concept in verifiedFact.en (Jaccard=${factSim.toFixed(3)} >= ${DUPLICATE_DOMAIN_FACT_THRESHOLD}).`,
          });
        }
      }
    }
  }

  return violations;
}

export function detectTrackBankDuplicates(
  tracks: readonly CertificationTrack[],
): readonly DuplicateViolation[] {
  const violations: DuplicateViolation[] = [];
  for (const track of tracks) {
    violations.push(...detectBankDuplicates(track.questions));
  }
  return violations;
}
