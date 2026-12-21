import type { ExamQuestion } from "../../../shared/trackSchema.ts";
import { DOMAIN_1_QUESTIONS } from "./domain1.ts";
import { DOMAIN_2_QUESTIONS } from "./domain2.ts";
import { DOMAIN_3_QUESTIONS } from "./domain3.ts";
import { DOMAIN_4_QUESTIONS } from "./domain4.ts";
import { DOMAIN_5_QUESTIONS } from "./domain5.ts";
import { DOMAIN_6_QUESTIONS } from "./domain6.ts";
import { DOMAIN_7_QUESTIONS } from "./domain7.ts";
import { DOMAIN_8_QUESTIONS } from "./domain8.ts";

export {
  DOMAIN_1_QUESTIONS,
  DOMAIN_2_QUESTIONS,
  DOMAIN_3_QUESTIONS,
  DOMAIN_4_QUESTIONS,
  DOMAIN_5_QUESTIONS,
  DOMAIN_6_QUESTIONS,
  DOMAIN_7_QUESTIONS,
  DOMAIN_8_QUESTIONS,
};

export const TERRAFORM_004_QUESTIONS: readonly ExamQuestion[] = [
  ...DOMAIN_1_QUESTIONS,
  ...DOMAIN_2_QUESTIONS,
  ...DOMAIN_3_QUESTIONS,
  ...DOMAIN_4_QUESTIONS,
  ...DOMAIN_5_QUESTIONS,
  ...DOMAIN_6_QUESTIONS,
  ...DOMAIN_7_QUESTIONS,
  ...DOMAIN_8_QUESTIONS,
];
