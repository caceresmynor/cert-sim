import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { isLocale } from "../src/i18n/index.ts";
import { exportTrackToUdemyCsv } from "../src/shared/udemyCsv.ts";
import { getTrackById, getTrackIds } from "../src/tracks/registry.ts";

function printUsage() {
  console.log(
    [
      "Usage:",
      "  npm run export:udemy -- [trackId] [locale] [--exam=all|1|2|3] [--out=path/to/file.csv]",
      "  npm run export:udemy -- --track=terraform-004 --locale=en --exam=1 [--out=exports/terraform-004-en-exam-01.csv]",
      "",
      `Available tracks: ${getTrackIds().join(", ")}`,
      "Supported locales: en, es",
      "Supported exam sets: all, 1, 2, 3",
    ].join("\n"),
  );
}

const args = process.argv.slice(2);
let trackId = "terraform-004";
let localeArg = "en";
let examArg = "all";
let outPath = "";
const positional = [];

for (const arg of args) {
  if (arg === "--help" || arg === "-h") {
    printUsage();
    process.exit(0);
  }
  if (arg.startsWith("--track=")) {
    trackId = arg.slice("--track=".length);
  } else if (arg.startsWith("--locale=")) {
    localeArg = arg.slice("--locale=".length);
  } else if (arg.startsWith("--exam=")) {
    examArg = arg.slice("--exam=".length);
  } else if (arg.startsWith("--out=")) {
    outPath = arg.slice("--out=".length);
  } else if (!arg.startsWith("-")) {
    positional.push(arg);
  } else {
    console.error(`Unknown option: ${arg}`);
    printUsage();
    process.exit(1);
  }
}

if (positional[0]) {
  trackId = positional[0];
}
if (positional[1]) {
  localeArg = positional[1];
}

const track = getTrackById(trackId);
if (!track) {
  console.error(
    `Unknown track '${trackId}'. Available tracks: ${getTrackIds().join(", ")}`,
  );
  process.exit(1);
}

if (!isLocale(localeArg)) {
  console.error(`Unsupported locale '${localeArg}'. Expected 'en' or 'es'.`);
  process.exit(1);
}

let exam = "all";
if (examArg !== "all") {
  const parsedExam = Number.parseInt(examArg, 10);
  if (parsedExam !== 1 && parsedExam !== 2 && parsedExam !== 3) {
    console.error(`Unsupported --exam value '${examArg}'. Expected 'all', '1', '2', or '3'.`);
    process.exit(1);
  }
  exam = parsedExam;
}

const exportedCount =
  exam === "all"
    ? track.questions.length
    : track.questions.filter((q) => q.examSet === exam).length;

const csv = exportTrackToUdemyCsv(track, localeArg, exam);

if (outPath) {
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, csv, "utf8");
  console.log(
    `Exported ${exportedCount} questions (${track.id}, ${localeArg}, exam=${exam}) to ${outPath}`,
  );
} else {
  process.stdout.write(csv);
}
