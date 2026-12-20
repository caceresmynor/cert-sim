import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { isLocale } from "../src/i18n/index.ts";
import { exportTrackToUdemyCsv } from "../src/shared/udemyCsv.ts";
import { getTrackById, getTrackIds } from "../src/tracks/registry.ts";

function printUsage() {
  console.log(
    [
      "Usage:",
      "  npm run export:udemy -- [trackId] [locale] [--out=path/to/file.csv]",
      "  npm run export:udemy -- --track=terraform-004 --locale=en [--out=exports/terraform-004-en.csv]",
      "",
      `Available tracks: ${getTrackIds().join(", ")}`,
      "Supported locales: en, es",
    ].join("\n"),
  );
}

const args = process.argv.slice(2);
let trackId = "terraform-004";
let localeArg = "en";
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

const csv = exportTrackToUdemyCsv(track, localeArg);

if (outPath) {
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, csv, "utf8");
  console.log(
    `Exported ${track.questions.length} questions (${track.id}, ${localeArg}) to ${outPath}`,
  );
} else {
  process.stdout.write(csv);
}
