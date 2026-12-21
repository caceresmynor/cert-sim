import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { buildAudioManifest } from "../src/shared/audioManifest.ts";
import { getTrackById, getTrackIds } from "../src/tracks/registry.ts";

function printUsage() {
  console.log(
    [
      "Usage:",
      "  npm run export:audio-manifest -- [--track=terraform-004] [--lang=both|es|en] [--exam=all|1|2|3] [--pause=5] [--include-code=false] [--out=dist-audio/manifest.json]",
      "",
      `Available tracks: ${getTrackIds().join(", ")}`,
    ].join("\n"),
  );
}

const args = process.argv.slice(2);
let trackId = "terraform-004";
let lang = "both";
let examArg = "all";
let pauseSeconds = 5;
let includeCode = false;
let outPath = "dist-audio/manifest.json";

for (const arg of args) {
  if (arg === "--help" || arg === "-h") {
    printUsage();
    process.exit(0);
  }
  if (arg.startsWith("--track=")) {
    trackId = arg.slice("--track=".length);
  } else if (arg.startsWith("--lang=")) {
    lang = arg.slice("--lang=".length);
  } else if (arg.startsWith("--exam=")) {
    examArg = arg.slice("--exam=".length);
  } else if (arg.startsWith("--pause=")) {
    const parsed = Number.parseInt(arg.slice("--pause=".length), 10);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 30) {
      console.error(`Invalid --pause value: '${arg}'. Expected integer between 1 and 30.`);
      process.exit(1);
    }
    pauseSeconds = parsed;
  } else if (arg.startsWith("--include-code=")) {
    const raw = arg.slice("--include-code=".length).toLowerCase();
    if (raw !== "true" && raw !== "false") {
      console.error(`Invalid --include-code value: '${arg}'. Expected 'true' or 'false'.`);
      process.exit(1);
    }
    includeCode = raw === "true";
  } else if (arg.startsWith("--out=")) {
    outPath = arg.slice("--out=".length);
  } else {
    console.error(`Unknown option: ${arg}`);
    printUsage();
    process.exit(1);
  }
}

if (lang !== "both" && lang !== "es" && lang !== "en") {
  console.error(`Unsupported --lang value '${lang}'. Expected 'both', 'es', or 'en'.`);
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

const track = getTrackById(trackId);
if (!track) {
  console.error(
    `Unknown track '${trackId}'. Available tracks: ${getTrackIds().join(", ")}`,
  );
  process.exit(1);
}

const manifest = buildAudioManifest(track, {
  lang,
  exam,
  pauseSeconds,
  includeCode,
});

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

console.log(
  `Generated audio manifest for '${track.id}' (lang=${lang}, exam=${exam}, pause=${pauseSeconds}s, includeCode=${includeCode}): ${manifest.packs.length} pack(s) -> ${outPath}`,
);
for (const pack of manifest.packs) {
  console.log(`  - ${pack.filename} (${pack.questionCount} questions, ${pack.segments.length} segments)`);
}
