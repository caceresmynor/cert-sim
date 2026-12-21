import { MESSAGES } from "../src/i18n/messages.ts";
import { detectTrackBankDuplicates } from "../src/shared/duplicateDetector.ts";
import { lintTrackBankEditorial } from "../src/shared/editorialLinter.ts";
import { validateTrackBank } from "../src/shared/trackSchema.ts";
import { TRACKS } from "../src/tracks/registry.ts";

const report = validateTrackBank(TRACKS);
const errors = [...report.errors];

const esKeys = Object.keys(MESSAGES.es).sort();
const enKeys = Object.keys(MESSAGES.en).sort();
if (esKeys.length !== enKeys.length || esKeys.some((key, index) => key !== enKeys[index])) {
  errors.push("i18n MESSAGES parity mismatch between 'es' and 'en'.");
}

const editorialViolations = lintTrackBankEditorial(TRACKS);
for (const violation of editorialViolations) {
  errors.push(`[editorial:${violation.rule}] ${violation.message}`);
}

const duplicateViolations = detectTrackBankDuplicates(TRACKS);
for (const violation of duplicateViolations) {
  errors.push(`[duplicate:${violation.rule}] ${violation.message}`);
}

if (errors.length > 0 || !report.ok) {
  console.error("Bank verification FAILED:");
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

console.log("Bank verification PASSED:");
for (const summary of report.trackSummaries) {
  console.log(
    `  - ${summary.trackId}: ${summary.questionCount} verified questions across ${summary.coveredDomains}/${summary.domainCount} domains (${summary.uniqueDocUrlCount} unique official doc URLs)`,
  );
}
console.log(`  - editorial linter: 0 violations`);
console.log(`  - duplicate detector: 0 collisions`);
console.log(`  - i18n dictionary: ${enKeys.length} keys with 100% EN/ES parity`);
