#!/usr/bin/env bash
set -euo pipefail

TRACK="terraform-004"
LANG_MODE="both"
EXAM_SET="all"
PAUSE_SECONDS="5"
INCLUDE_CODE="false"
VOICE_EN="en-US-AndrewNeural"
VOICE_ES="es-US-AlonsoNeural"
RATE="+0%"
BITRATE="96k"
EDGE_DELAY="0.45"
NO_CHIME="false"
FORCE="false"
NO_UPLOAD="false"
MANIFEST_PATH="dist-audio/manifest.json"
OUT_DIR="dist-audio"
RELEASE_TAG="audio-latest"

usage() {
  cat <<'EOF'
Usage:
  ./scripts/publish-audio-edge.sh [options]

Options:
  --track <id>            Certification track ID (default: terraform-004)
  --lang <both|es|en>     Language packs to generate (default: both)
  --exam <all|1|2|3>      Exam set to generate incrementally (default: all)
  --pause <seconds>       Active-recall silence duration (default: 5)
  --include-code <bool>   Include questions with HCL snippets (default: false)
  --voice-en <name>       edge-tts English voice (default: en-US-AndrewNeural)
  --voice-es <name>       edge-tts Spanish voice (default: es-US-AlonsoNeural)
  --rate <percent>        edge-tts speech rate (default: +0%, e.g. -5%, +5%)
  --bitrate <rate>        CBR mono MP3 bitrate (default: 96k)
  --edge-delay <seconds>  Pacing delay between edge-tts calls (default: 0.45)
  --force                 Delete existing MP3 packs for this run and rebuild from scratch
  --no-chime              Disable synthetic active-recall chime cue
  --no-upload             Build MP3 files locally without publishing to GitHub Release
  -h, --help              Show this help message

Note:
  Resume mode is enabled by default. If a run is interrupted by a transient
  edge-tts 'close code 1006' error, simply re-run the exact same command to
  continue from the pending domain pack. Use --force to regenerate from scratch.
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --track)
      TRACK="${2:-}"
      shift 2
      ;;
    --track=*)
      TRACK="${1#*=}"
      shift
      ;;
    --lang)
      LANG_MODE="${2:-}"
      shift 2
      ;;
    --lang=*)
      LANG_MODE="${1#*=}"
      shift
      ;;
    --exam)
      EXAM_SET="${2:-}"
      shift 2
      ;;
    --exam=*)
      EXAM_SET="${1#*=}"
      shift
      ;;
    --pause)
      PAUSE_SECONDS="${2:-}"
      shift 2
      ;;
    --pause=*)
      PAUSE_SECONDS="${1#*=}"
      shift
      ;;
    --include-code)
      INCLUDE_CODE="${2:-}"
      shift 2
      ;;
    --include-code=*)
      INCLUDE_CODE="${1#*=}"
      shift
      ;;
    --voice-en)
      VOICE_EN="${2:-}"
      shift 2
      ;;
    --voice-en=*)
      VOICE_EN="${1#*=}"
      shift
      ;;
    --voice-es)
      VOICE_ES="${2:-}"
      shift 2
      ;;
    --voice-es=*)
      VOICE_ES="${1#*=}"
      shift
      ;;
    --rate)
      RATE="${2:-}"
      shift 2
      ;;
    --rate=*)
      RATE="${1#*=}"
      shift
      ;;
    --bitrate)
      BITRATE="${2:-}"
      shift 2
      ;;
    --bitrate=*)
      BITRATE="${1#*=}"
      shift
      ;;
    --edge-delay)
      EDGE_DELAY="${2:-}"
      shift 2
      ;;
    --edge-delay=*)
      EDGE_DELAY="${1#*=}"
      shift
      ;;
    --force)
      FORCE="true"
      shift
      ;;
    --no-chime)
      NO_CHIME="true"
      shift
      ;;
    --no-upload)
      NO_UPLOAD="true"
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

require_cmd() {
  local cmd="$1"
  local hint="$2"
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "Error: '$cmd' is required. ${hint}" >&2
    exit 1
  fi
}

require_cmd node "Install Node.js 22+."
require_cmd python3 "Install Python 3.10+."
require_cmd ffmpeg "Install ffmpeg (e.g. 'apt install ffmpeg' or 'pkg install ffmpeg')."

if ! python3 -c "import edge_tts" >/dev/null 2>&1; then
  echo "Error: Python package 'edge-tts' is not installed. Run: python3 -m pip install edge-tts" >&2
  exit 1
fi

if [[ "$NO_UPLOAD" != "true" ]]; then
  require_cmd gh "Install GitHub CLI ('gh') and authenticate with 'gh auth login'."
  if ! gh auth status >/dev/null 2>&1; then
    echo "Error: GitHub CLI is not authenticated. Run 'gh auth login' or pass --no-upload." >&2
    exit 1
  fi
fi

# Termux (Android ARM64) compatibility: point esbuild to the native package binary if present.
if [[ -z "${ESBUILD_BINARY_PATH:-}" ]]; then
  if command -v esbuild >/dev/null 2>&1; then
    export ESBUILD_BINARY_PATH
    ESBUILD_BINARY_PATH="$(command -v esbuild)"
  elif [[ -n "${PREFIX:-}" && -x "${PREFIX}/bin/esbuild" ]]; then
    export ESBUILD_BINARY_PATH="${PREFIX}/bin/esbuild"
  fi
fi

if [[ "$FORCE" == "true" ]]; then
  echo "==> --force enabled: clearing existing MP3 packs in ${OUT_DIR}/ for ${TRACK} (lang=${LANG_MODE})"
  if [[ "$LANG_MODE" == "both" ]]; then
    rm -f "${OUT_DIR}/${TRACK}"-*.mp3
  else
    rm -f "${OUT_DIR}/${TRACK}-${LANG_MODE}"-*.mp3
  fi
fi

echo "==> Exporting audio manifest (${TRACK}, lang=${LANG_MODE}, exam=${EXAM_SET}, pause=${PAUSE_SECONDS}s, includeCode=${INCLUDE_CODE})"
npm run export:audio-manifest -- \
  --track="${TRACK}" \
  --lang="${LANG_MODE}" \
  --exam="${EXAM_SET}" \
  --pause="${PAUSE_SECONDS}" \
  --include-code="${INCLUDE_CODE}" \
  --out="${MANIFEST_PATH}"

BUILD_ARGS=(
  --engine edge
  --exam "${EXAM_SET}"
  --rate "${RATE}"
  --bitrate "${BITRATE}"
  --edge-delay "${EDGE_DELAY}"
  --manifest "${MANIFEST_PATH}"
  --out-dir "${OUT_DIR}"
  --voice-en "${VOICE_EN}"
  --voice-es "${VOICE_ES}"
)
if [[ "$FORCE" != "true" ]]; then
  BUILD_ARGS+=(--resume)
fi
if [[ "$NO_CHIME" == "true" ]]; then
  BUILD_ARGS+=(--no-chime)
fi

echo "==> Synthesizing & mastering MP3 packs with edge-tts (${VOICE_EN} / ${VOICE_ES}, rate=${RATE}, bitrate=${BITRATE}, edgeDelay=${EDGE_DELAY}s, resume=$([[ "$FORCE" == "true" ]] && echo off || echo on), exam=${EXAM_SET})"
python3 -u scripts/build-audio-mp3.py "${BUILD_ARGS[@]}"

if [[ "$NO_UPLOAD" == "true" ]]; then
  echo "==> Skipping upload (--no-upload). Generated files are in ${OUT_DIR}/"
  exit 0
fi

echo "==> Publishing MP3 packs to GitHub Release '${RELEASE_TAG}'"
if gh release view "${RELEASE_TAG}" >/dev/null 2>&1; then
  gh release upload "${RELEASE_TAG}" "${OUT_DIR}"/*.mp3 --clobber
  gh release edit "${RELEASE_TAG}" --latest=false
else
  gh release create "${RELEASE_TAG}" "${OUT_DIR}"/*.mp3 \
    --latest=false \
    --title "Audio Drill MP3 Packs (Latest)" \
    --notes "Automated active-recall Audio Drill MP3 packs (pure ES and EN) generated from verified official-docs questions."
fi

echo "==> Done! Release '${RELEASE_TAG}' updated."
