import type { CertificationTrack } from "../../shared/trackSchema.ts";
import {
  TERRAFORM_004_ALLOWED_DOC_PREFIXES,
  TERRAFORM_004_DOMAINS,
} from "./blueprint.ts";
import { TERRAFORM_004_QUESTIONS } from "./questions/index.ts";

export const terraform004Track: CertificationTrack = {
  id: "terraform-004",
  vendor: "HashiCorp",
  examCode: "TA-004",
  versionTag: "Terraform 1.12",
  officialExamLanguage: "en",
  title: {
    en: "HashiCorp Certified: Terraform Associate (004)",
    es: "HashiCorp Certified: Terraform Associate (004)",
  },
  subtitle: {
    en: "Official-docs-backed exam simulation aligned to the 8 Terraform Associate (004) domains on Terraform 1.12.",
    es: "Simulación de examen respaldada por documentación oficial, alineada a los 8 dominios de Terraform Associate (004) sobre Terraform 1.12.",
  },
  examDurationMinutes: 60,
  passingScorePercent: 70,
  allowedDocPrefixes: [...TERRAFORM_004_ALLOWED_DOC_PREFIXES],
  audioReleaseBaseUrl:
    "https://github.com/caceresmynor/cert-sim/releases/download/audio-latest",
  domains: [...TERRAFORM_004_DOMAINS],
  questions: [...TERRAFORM_004_QUESTIONS],
};
