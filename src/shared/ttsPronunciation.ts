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
  { pattern: /\bfor each\b/gi, replacement: "for ích", description: "for each (after snake_case split)" },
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
  { pattern: /\bhostnames\b/gi, replacement: "jóstneims", description: "hostnames (plural)" },
  { pattern: /\bhostname\b/gi, replacement: "jóstneim", description: "hostname (singular)" },
  { pattern: /\bnamespaces\b/gi, replacement: "néimspeises", description: "namespaces (plural)" },
  { pattern: /\bnamespace\b/gi, replacement: "néimspeis", description: "namespace (singular)" },
  { pattern: /\bfiles\b/gi, replacement: "fáils", description: "files (plural)" },
  { pattern: /\bfile\b/gi, replacement: "fáil", description: "file (singular)" },

  // Brands & platforms
  { pattern: /\bGitHub\b/gi, replacement: "guítjab", description: "GitHub" },
  { pattern: /\bgit\b/gi, replacement: "guit", description: "git" },
  { pattern: /\bCloudflare\b/gi, replacement: "cláudfler", description: "Cloudflare" },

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
  { pattern: /\bvalidate\b/gi, replacement: "válideit", description: "validate (standalone workflow term)" },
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

const SPANISH_INSTANCE_FAMILY_MAP: Readonly<Record<string, string>> = {
  t: "te",
  m: "eme",
  c: "ce",
  r: "erre",
  i: "i",
  d: "de",
  g: "ge",
  p: "pe",
};

const SPANISH_INSTANCE_SIZE_MAP: Readonly<Record<string, string>> = {
  nano: "nano",
  micro: "máicro",
  small: "smol",
  medium: "mídium",
  large: "larch",
  xlarge: "equis larch",
  "2xlarge": "dos equis larch",
  "4xlarge": "cuatro equis larch",
};

const EC2_INSTANCE_TYPE_PATTERN =
  /\b([a-z])(\d[a-z]?)[.-](nano|micro|small|medium|large|xlarge|2xlarge|4xlarge)\b/gi;

function expandSpanishInstanceTypes(text: string): string {
  return text.replace(
    EC2_INSTANCE_TYPE_PATTERN,
    (_match, family: string, generation: string, size: string) => {
      const spokenFamily =
        SPANISH_INSTANCE_FAMILY_MAP[family.toLowerCase()] ?? family.toLowerCase();
      const spokenSize =
        SPANISH_INSTANCE_SIZE_MAP[size.toLowerCase()] ?? size.toLowerCase();
      return `${spokenFamily} ${generation} punto ${spokenSize}`;
    },
  );
}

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

function normalizeWildcardsAndSlashes(text: string, locale: Locale): string {
  const orWord = locale === "es" ? "o" : "or";
  let result = text;

  // Protect CI/CD before general slash replacements
  const ciCdToken = "__CERT_SIM_CICD__";
  result = result.replace(/\bCI\/CD\b/gi, ciCdToken);

  // Wildcard expressions
  if (locale === "es") {
    result = result.replace(/\*\.auto\.tfvars\b/gi, "archivos punto auto punto T F vars");
    result = result.replace(/\*\.tfvars\b/gi, "archivos punto T F vars");
    result = result.replace(/\*\.tf\b/gi, "archivos punto T F");
    result = result.replace(/\bvar\.\*/gi, "variables var");
    result = result.replace(/\blocal\.\*/gi, "valores local");
    result = result.replace(/\bTF_VAR_\*/gi, "TF VAR");
    result = result.replace(/\*_wo\b/gi, "sufijo wo");
    result = result.replace(/\[\*\]/g, "expresión splat");
    result = result.replace(/\brm\s+\*/gi, "rm todo");
  } else {
    result = result.replace(/\bvar\.\*/gi, "var references");
    result = result.replace(/\blocal\.\*/gi, "local references");
    result = result.replace(/\[\*\]/g, "splat expression");
  }

  // Strip any remaining standalone asterisks so TTS never reads "asterisco"
  result = result.replace(/\*/g, "");

  // Slash alternatives (prose pairs and triples)
  result = result.replace(/\s+\/\s+/g, ` ${orWord} `);
  result = result.replace(
    /\b(verdadero|falso|true|false|sí|si|no|crear|actualizar|destruir|creación|actualización|destrucción|lectura|escritura|local|remoto|plan|apply|UI|API|A|B)\/(verdadero|falso|true|false|sí|si|no|crear|actualizar|destruir|creación|actualización|destrucción|lectura|escritura|local|remoto|plan|apply|UI|API|A|B)(?:\/(verdadero|falso|true|false|crear|actualizar|destruir|creación|actualización|destrucción))?\b/gi,
    (_match, first: string, second: string, third: string | undefined) =>
      third ? `${first} ${orWord} ${second} ${orWord} ${third}` : `${first} ${orWord} ${second}`,
  );

  // Relative path prefixes and protocol slashes
  if (locale === "es") {
    result = result.replace(/https?:\/\//gi, "https ");
    result = result.replace(/\.\.\//g, "carpeta superior barra ");
    result = result.replace(/(^|[\s"'(\[])\.\//g, "$1carpeta local barra ");
    result = result.replace(/\/(?=[.,;:!?)\]"'\s]|$)/g, "");
    result = result.replace(/\//g, " barra ");
  }

  // Restore CI/CD for glossary (es) or literal output (en)
  result = result.replaceAll(ciCdToken, "CI/CD");

  return result;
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
  result = normalizeWildcardsAndSlashes(result, locale);
  result = replaceSnakeCaseUnderscores(result);

  if (locale === "es") {
    result = expandSpanishInstanceTypes(result);
    result = applyRules(result, SPANISH_FILE_EXTENSION_RULES);
    result = applyRules(result, SPANISH_PHONETIC_GLOSSARY);
    result = applyRules(result, SPANISH_POST_RULES);
  }

  return result
    .replace(/\s+([.,;:!?])(?=\s|$)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}
