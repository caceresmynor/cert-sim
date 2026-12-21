#!/usr/bin/env python3
"""Synthesizes Audio Drill MP3 packs from dist-audio/manifest.json using edge-tts and ffmpeg."""

from __future__ import annotations

import argparse
import asyncio
import json
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from typing import Any

import edge_tts

DEFAULT_VOICE_EN = "en-US-AndrewNeural"
DEFAULT_VOICE_ES = "es-MX-JorgeNeural"
MAX_TTS_RETRIES = 4


async def synthesize_speech_with_retry(
    text: str,
    voice: str,
    output_mp3: Path,
    retries: int = MAX_TTS_RETRIES,
) -> None:
    last_error: Exception | None = None
    for attempt in range(1, retries + 1):
        try:
            communicator = edge_tts.Communicate(text=text, voice=voice)
            await communicator.save(str(output_mp3))
            if output_mp3.exists() and output_mp3.stat().st_size > 0:
                return
            raise RuntimeError(f"edge-tts produced empty output for {output_mp3.name}")
        except Exception as exc:  # noqa: BLE001
            last_error = exc
            if attempt < retries:
                backoff = min(2 * attempt, 8)
                print(
                    f"  [retry {attempt}/{retries}] TTS error ({exc}); waiting {backoff}s...",
                    file=sys.stderr,
                )
                time.sleep(backoff)
    raise RuntimeError(f"Failed TTS synthesis after {retries} attempts: {last_error}")


def run_ffmpeg(args: list[str]) -> None:
    cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *args]
    result = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if result.returncode != 0:
        raise RuntimeError(f"ffmpeg failed ({result.returncode}): {result.stderr.strip()}")


def normalize_to_mono_mp3(source_path: Path, dest_path: Path) -> None:
    run_ffmpeg(
        [
            "-i",
            str(source_path),
            "-ac",
            "1",
            "-ar",
            "24000",
            "-b:a",
            "64k",
            "-codec:a",
            "libmp3lame",
            str(dest_path),
        ]
    )


def generate_silence_mp3(seconds: int, dest_path: Path) -> None:
    run_ffmpeg(
        [
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=24000:cl=mono",
            "-t",
            str(seconds),
            "-ac",
            "1",
            "-ar",
            "24000",
            "-b:a",
            "64k",
            "-codec:a",
            "libmp3lame",
            str(dest_path),
        ]
    )


def concat_mp3_segments(segment_paths: list[Path], output_path: Path, tmp_dir: Path) -> None:
    concat_file = tmp_dir / "concat.txt"
    lines = [f"file '{path.resolve().as_posix()}'" for path in segment_paths]
    concat_file.write_text("\n".join(lines) + "\n", encoding="utf-8")
    run_ffmpeg(
        [
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_file),
            "-ac",
            "1",
            "-ar",
            "24000",
            "-b:a",
            "64k",
            "-codec:a",
            "libmp3lame",
            str(output_path),
        ]
    )


async def build_pack(
    pack: dict[str, Any],
    out_dir: Path,
    voice_en: str,
    voice_es: str,
) -> Path:
    filename: str = pack["filename"]
    locale: str = pack["locale"]
    segments: list[dict[str, Any]] = pack["segments"]
    voice = voice_es if locale == "es" else voice_en

    print(
        f"Building {filename} ({pack['questionCount']} questions, {len(segments)} segments, voice={voice})..."
    )

    with tempfile.TemporaryDirectory(prefix="cert_sim_audio_") as tmp:
        tmp_dir = Path(tmp)
        silence_cache: dict[int, Path] = {}
        ordered_parts: list[Path] = []

        for idx, segment in enumerate(segments):
            seg_type = segment["type"]
            if seg_type == "silence":
                seconds = int(segment["seconds"])
                if seconds not in silence_cache:
                    silence_path = tmp_dir / f"silence_{seconds}s.mp3"
                    generate_silence_mp3(seconds, silence_path)
                    silence_cache[seconds] = silence_path
                ordered_parts.append(silence_cache[seconds])
            elif seg_type == "speech":
                raw_path = tmp_dir / f"seg_{idx:04d}_raw.mp3"
                norm_path = tmp_dir / f"seg_{idx:04d}.mp3"
                await synthesize_speech_with_retry(segment["text"], voice, raw_path)
                normalize_to_mono_mp3(raw_path, norm_path)
                ordered_parts.append(norm_path)
            else:
                raise ValueError(f"Unsupported segment type: {seg_type}")

        output_path = out_dir / filename
        concat_mp3_segments(ordered_parts, output_path, tmp_dir)
        size_kb = output_path.stat().st_size / 1024
        print(f"  -> Wrote {output_path} ({size_kb:.1f} KiB)")
        return output_path


async def main_async(args: argparse.Namespace) -> int:
    manifest_path = Path(args.manifest)
    out_dir = Path(args.out_dir)

    if not manifest_path.exists():
        print(f"Manifest not found: {manifest_path}", file=sys.stderr)
        return 1

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    packs: list[dict[str, Any]] = manifest.get("packs", [])
    if not packs:
        print("Manifest contains 0 packs; nothing to synthesize.", file=sys.stderr)
        return 1

    out_dir.mkdir(parents=True, exist_ok=True)
    for pack in packs:
        await build_pack(pack, out_dir, args.voice_en, args.voice_es)

    print(f"Completed synthesis of {len(packs)} MP3 pack(s) in {out_dir}.")
    return 0


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Synthesize cert-sim Audio Drill MP3 files from manifest JSON."
    )
    parser.add_argument(
        "--manifest",
        default="dist-audio/manifest.json",
        help="Path to audio manifest JSON (default: dist-audio/manifest.json)",
    )
    parser.add_argument(
        "--out-dir",
        default="dist-audio",
        help="Directory to write generated MP3 files (default: dist-audio)",
    )
    parser.add_argument(
        "--voice-en",
        default=DEFAULT_VOICE_EN,
        help=f"edge-tts voice for English packs (default: {DEFAULT_VOICE_EN})",
    )
    parser.add_argument(
        "--voice-es",
        default=DEFAULT_VOICE_ES,
        help=f"edge-tts voice for Spanish packs (default: {DEFAULT_VOICE_ES})",
    )
    return parser.parse_args()


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main_async(parse_args())))
