import type { Locale } from "./trackSchema.ts";

export interface PronunciationRule {
  readonly pattern: RegExp;
  readonly replacement: string;
  readonly description: string;
}

/**
 * Editable phonetic glossary applied exclusively when generating Spanish (es)
 * TTS audio manifests. Does not mutate any visible UI text in src/tracks/.
 */
export const SPANISH_PHONETIC_GLOSSARY: readonly PronunciationRule[] = [
  // Multi-word / hyphenated / punctuation-bearing terms first
  { pattern: /\bCI\/CD\b/gi, replacement: "ce i, ce de", description: "CI/CD acronym" },
  { pattern: /\bwrite-only\b/gi, replacement: "gráit ónli", description: "write-only (before standalone write)" },

  // Plural forms before singular forms
  { pattern: /\bproviders\b/gi, replacement: "prováiders", description: "providers (plural)" },
  { pattern: /\bprovider\b/gi, replacement: "prováider", description: "provider (singular)" },
  { pattern: /\bplugins\b/gi, replacement: "pláguins", description: "plugins (plural)" },
  { pattern: /\bplugin\b/gi, replacement: "pláguin", description: "plugin (singular)" },
  { pattern: /\bbackends\b/gi, replacement: "bákends", description: "backends (plural)" },
  { pattern: /\bbackend\b/gi, replacement: "bákend", description: "backend (singular)" },
  { pattern: /\bworkspaces\b/gi, replacement: "uórkspeises", description: "workspaces (plural)" },
  { pattern: /\bworkspace\b/gi, replacement: "uórkspeis", description: "workspace (singular)" },

  // Cloud service models
  { pattern: /\bSaaS\b/gi, replacement: "sas", description: "SaaS" },
  { pattern: /\bPaaS\b/gi, replacement: "pas", description: "PaaS" },
  { pattern: /\bIaaS\b/gi, replacement: "ías", description: "IaaS" },

  // Technical acronyms (fluid Spanish phonetic spelling without long comma pauses)
  { pattern: /\bIaC\b/gi, replacement: "i a cé", description: "IaC" },
  { pattern: /\bHCL\b/gi, replacement: "hache ce ele", description: "HCL" },
  { pattern: /\bCLI\b/gi, replacement: "ce ele í", description: "CLI" },
  { pattern: /\bHCP\b/gi, replacement: "hache ce pe", description: "HCP" },
  { pattern: /\bVCS\b/gi, replacement: "uve ce ese", description: "VCS" },
  { pattern: /\bJSON\b/gi, replacement: "J, S, O, N", description: "JSON" },
  { pattern: /\bYAML\b/gi, replacement: "yamel", description: "YAML" },

  // Core Terraform workflow & standalone ecosystem terms
  { pattern: /\bwrite\b/gi, replacement: "gráit", description: "write (standalone workflow term)" },
  { pattern: /\bapply\b/gi, replacement: "aplái", description: "apply (standalone workflow term)" },
  { pattern: /\bstate\b/gi, replacement: "estéit", description: "state (standalone word only)" },
  { pattern: /\bregistry\b/gi, replacement: "réyistri", description: "registry" },
];

const SPANISH_FILE_EXTENSION_RULES: readonly PronunciationRule[] = [
  { pattern: /\.tfvars\b/gi, replacement: " punto T F vars", description: ".tfvars extension" },
  { pattern: /\.tfstate\b/gi, replacement: " punto T F state", description: ".tfstate extension" },
  { pattern: /\.tf\b/gi, replacement: " punto T F", description: ".tf extension" },
  { pattern: /\.hcl\b/gi, replacement: " punto H C L", description: ".hcl extension" },
];

const SPANISH_POST_RULES: readonly PronunciationRule[] = [
  {
    pattern: /\bce ele í\s+y\b/gi,
    replacement: "ce ele í, y",
    description: "Prevent vowel fusion between 'ce ele í' and conjunction 'y'",
  },
];

function replaceSnakeCaseUnderscores(text: string): string {
  let result = text;
  let previous: string;
  do {
    previous = result;
    result = result.replace(/([a-zA-Z0-9])_([a-zA-Z0-9])/g, "$1 $2");
  } while (result !== previous);
  return result;
}

function normalizeCliFlags(text: string, locale: Locale): string {
  const equalsWord = locale === "es" ? "igual" : "equals";

  // Double-dash flags: --auto-approve -> auto approve, --out=path -> out igual/equals path
  let normalized = text.replace(
    /(^|[\s(])--([a-zA-Z][a-zA-Z0-9-]*)(=)?/g,
    (_match, prefix: string, flagName: string, eq: string | undefined) => {
      const spokenFlag = flagName.replace(/-/g, " ");
      return eq ? `${prefix}${spokenFlag} ${equalsWord} ` : `${prefix}${spokenFlag}`;
    },
  );

  // Single-dash key=value flags: -lock=false -> lock igual false / lock equals false
  normalized = normalized.replace(
    /(^|[\s(])-([a-zA-Z][a-zA-Z0-9-]*)=/g,
    (_match, prefix: string, flagName: string) => {
      const spokenFlag = flagName.replace(/-/g, " ");
      return `${prefix}${spokenFlag} ${equalsWord} `;
    },
  );

  return normalized;
}

function applyRules(text: string, rules: readonly PronunciationRule[]): string {
  let result = text;
  for (const rule of rules) {
    result = result.replace(rule.pattern, rule.replacement);
  }
  return result;
}

/**
 * Normalizes technical text strictly for TTS audio synthesis.
 * Never used for UI rendering.
 */
export function normalizeTextForTts(text: string, locale: Locale): string {
  let result = text.replaceAll("`", "");

  result = normalizeCliFlags(result, locale);
  result = replaceSnakeCaseUnderscores(result);

  if (locale === "es") {
    result = applyRules(result, SPANISH_FILE_EXTENSION_RULES);
    result = applyRules(result, SPANISH_PHONETIC_GLOSSARY);
    result = applyRules(result, SPANISH_POST_RULES);
  }

  return result.replace(/\s+/g, " ").trim();
}
