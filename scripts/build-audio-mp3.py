#!/usr/bin/env python3
"""Synthesizes Audio Drill MP3 packs from dist-audio/manifest.json using Piper TTS or edge-tts and ffmpeg."""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path
from typing import Any, Callable

DEFAULT_ENGINE = "piper"
DEFAULT_VOICES: dict[str, tuple[str, str]] = {
    "piper": ("en_US-lessac-medium", "es_MX-ald-medium"),
    "edge": ("en-US-AndrewNeural", "es-MX-JorgeNeural"),
}
DEFAULT_VOICES_DIR = ".piper-voices"
PIPER_HF_BASE_URL = "https://huggingface.co/rhasspy/piper-voices/resolve/main"
BETWEEN_DOMAINS_PAUSE_SECONDS = 2
MAX_DOWNLOAD_RETRIES = 3
DOWNLOAD_TIMEOUT_SECONDS = 120
EDGE_TTS_TIMEOUT_SECONDS = 30
MAX_EDGE_RETRIES = 4
USER_AGENT = "cert-sim-audio-builder/0.5.0 (+https://github.com/caceresmynor/cert-sim)"


def build_voice_urls(voice_name: str) -> tuple[str, str]:
    """Build Hugging Face download URLs for a rhasspy/piper-voices model."""
    parts = voice_name.strip().split("-")
    if len(parts) < 3 or "_" not in parts[0]:
        raise ValueError(
            f"Invalid Piper voice name '{voice_name}'. Expected format like 'en_US-lessac-medium'."
        )
    lang_region = parts[0]
    lang = lang_region.split("_", 1)[0]
    quality = parts[-1]
    name = "-".join(parts[1:-1])
    base = f"{PIPER_HF_BASE_URL}/{lang}/{lang_region}/{name}/{quality}/{voice_name}"
    return f"{base}.onnx", f"{base}.onnx.json"


def is_valid_json_file(path: Path) -> bool:
    if not path.exists() or path.stat().st_size == 0:
        return False
    try:
        json.loads(path.read_text(encoding="utf-8"))
        return True
    except (OSError, json.JSONDecodeError):
        return False


def download_file_atomic(url: str, dest_path: Path, expect_json: bool = False) -> None:
    """Download a file with retries, integrity check, and atomic rename."""
    dest_path.parent.mkdir(parents=True, exist_ok=True)
    part_path = dest_path.with_name(f"{dest_path.name}.part")
    last_error: Exception | None = None

    for attempt in range(1, MAX_DOWNLOAD_RETRIES + 1):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=DOWNLOAD_TIMEOUT_SECONDS) as resp:
                expected_len_header = resp.headers.get("Content-Length")
                expected_len = int(expected_len_header) if expected_len_header else None
                bytes_written = 0
                with part_path.open("wb") as out_file:
                    while True:
                        chunk = resp.read(1024 * 256)
                        if not chunk:
                            break
                        out_file.write(chunk)
                        bytes_written += len(chunk)

            if bytes_written == 0:
                raise RuntimeError(f"Downloaded 0 bytes from {url}")
            if expected_len is not None and bytes_written != expected_len:
                raise RuntimeError(
                    f"Incomplete download from {url}: got {bytes_written} bytes, expected {expected_len}"
                )
            if expect_json and not is_valid_json_file(part_path):
                raise RuntimeError(f"Downloaded invalid JSON from {url}")

            os.replace(part_path, dest_path)
            size_mb = bytes_written / (1024 * 1024)
            print(f"  [downloaded] {dest_path.name} ({size_mb:.2f} MiB)", flush=True)
            return
        except (OSError, urllib.error.URLError, RuntimeError, ValueError) as exc:
            last_error = exc
            if part_path.exists():
                part_path.unlink(missing_ok=True)
            if attempt < MAX_DOWNLOAD_RETRIES:
                backoff = 2 * attempt
                print(
                    f"  [retry {attempt}/{MAX_DOWNLOAD_RETRIES}] Download error for {dest_path.name}: {exc}; waiting {backoff}s...",
                    file=sys.stderr,
                    flush=True,
                )
                time.sleep(backoff)

    raise RuntimeError(f"Failed to download {url} after {MAX_DOWNLOAD_RETRIES} attempts: {last_error}")


def ensure_voice_model(voice_name: str, voices_dir: Path) -> tuple[Path, Path]:
    """Ensure both .onnx and .onnx.json model files exist locally and are valid."""
    voices_dir.mkdir(parents=True, exist_ok=True)
    onnx_path = voices_dir / f"{voice_name}.onnx"
    config_path = voices_dir / f"{voice_name}.onnx.json"
    onnx_url, config_url = build_voice_urls(voice_name)

    if onnx_path.exists() and onnx_path.stat().st_size > 0 and is_valid_json_file(config_path):
        size_mb = onnx_path.stat().st_size / (1024 * 1024)
        print(f"  [cache hit] {voice_name} ({size_mb:.2f} MiB)", flush=True)
        return onnx_path, config_path

    print(f"Downloading Piper voice model '{voice_name}' into {voices_dir}...", flush=True)
    if not (onnx_path.exists() and onnx_path.stat().st_size > 0):
        download_file_atomic(onnx_url, onnx_path, expect_json=False)
    if not is_valid_json_file(config_path):
        download_file_atomic(config_url, config_path, expect_json=True)
    return onnx_path, config_path


def run_ffmpeg(args: list[str]) -> None:
    cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *args]
    result = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if result.returncode != 0:
        raise RuntimeError(f"ffmpeg failed ({result.returncode}): {result.stderr.strip()}")


def normalize_to_mono_mp3(source_path: Path, dest_mp3_path: Path) -> None:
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
            str(dest_mp3_path),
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


def create_piper_synthesizer(
    voice_name: str,
    voices_dir: Path,
) -> Callable[[str, Path, Path], None]:
    """Lazily import piper_tts and return a segment synthesizer callable."""
    from piper_tts import PiperVoice

    onnx_path, config_path = ensure_voice_model(voice_name, voices_dir)
    print(f"Loading Piper model {onnx_path.name}...", flush=True)
    voice = PiperVoice.load(str(onnx_path), config_path=str(config_path))

    def synthesize(text: str, tmp_dir: Path, dest_mp3_path: Path) -> None:
        raw_wav = tmp_dir / f"{dest_mp3_path.stem}.wav"
        try:
            with wave.open(str(raw_wav), "wb") as wav_file:
                voice.synthesize_wav(text, wav_file)
            if not raw_wav.exists() or raw_wav.stat().st_size <= 44:
                raise RuntimeError(f"Piper produced empty WAV output for {dest_mp3_path.name}")
            normalize_to_mono_mp3(raw_wav, dest_mp3_path)
        finally:
            raw_wav.unlink(missing_ok=True)

    return synthesize


def create_edge_synthesizer(
    voice_name: str,
) -> Callable[[str, Path, Path], None]:
    """Lazily import edge_tts/asyncio and return a segment synthesizer with timeout and retries."""
    import asyncio
    import edge_tts

    async def _synthesize_once(text: str, raw_mp3_path: Path) -> None:
        communicator = edge_tts.Communicate(text=text, voice=voice_name)
        await asyncio.wait_for(
            communicator.save(str(raw_mp3_path)),
            timeout=EDGE_TTS_TIMEOUT_SECONDS,
        )
        if not raw_mp3_path.exists() or raw_mp3_path.stat().st_size == 0:
            raise RuntimeError(f"edge-tts produced empty output for {raw_mp3_path.name}")

    def synthesize(text: str, tmp_dir: Path, dest_mp3_path: Path) -> None:
        raw_mp3 = tmp_dir / f"{dest_mp3_path.stem}_raw.mp3"
        last_error: Exception | None = None
        try:
            for attempt in range(1, MAX_EDGE_RETRIES + 1):
                try:
                    raw_mp3.unlink(missing_ok=True)
                    asyncio.run(_synthesize_once(text, raw_mp3))
                    normalize_to_mono_mp3(raw_mp3, dest_mp3_path)
                    return
                except Exception as exc:  # noqa: BLE001
                    last_error = exc
                    if attempt < MAX_EDGE_RETRIES:
                        backoff = min(2 * attempt, 8)
                        print(
                            f"  [retry {attempt}/{MAX_EDGE_RETRIES}] edge-tts error ({exc}); waiting {backoff}s...",
                            file=sys.stderr,
                            flush=True,
                        )
                        time.sleep(backoff)
            raise RuntimeError(
                f"edge-tts failed for {dest_mp3_path.name} after {MAX_EDGE_RETRIES} attempts: {last_error}"
            )
        finally:
            raw_mp3.unlink(missing_ok=True)

    return synthesize


def build_pack_from_tts(
    pack: dict[str, Any],
    synthesize_segment: Callable[[str, Path, Path], None],
    voice_name: str,
    engine: str,
    out_dir: Path,
) -> Path:
    filename: str = pack["filename"]
    segments: list[dict[str, Any]] = pack["segments"]

    print(
        f"Building {filename} ({pack['questionCount']} questions, {len(segments)} segments, engine={engine}, voice={voice_name})...",
        flush=True,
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
                norm_mp3 = tmp_dir / f"seg_{idx:04d}.mp3"
                synthesize_segment(segment["text"], tmp_dir, norm_mp3)
                ordered_parts.append(norm_mp3)
            else:
                raise ValueError(f"Unsupported segment type: {seg_type}")

        output_path = out_dir / filename
        concat_mp3_segments(ordered_parts, output_path, tmp_dir)
        size_kb = output_path.stat().st_size / 1024
        print(f"  -> Wrote {output_path} ({size_kb:.1f} KiB)", flush=True)
        return output_path


def build_all_pack_from_domains(
    filename: str,
    domain_mp3_paths: list[Path],
    out_dir: Path,
) -> Path:
    """Concatenate already-synthesized domain MP3s with 2s silence between domains."""
    print(
        f"Concatenating {filename} from {len(domain_mp3_paths)} domain MP3 pack(s)...",
        flush=True,
    )
    with tempfile.TemporaryDirectory(prefix="cert_sim_concat_") as tmp:
        tmp_dir = Path(tmp)
        gap_path = tmp_dir / f"silence_{BETWEEN_DOMAINS_PAUSE_SECONDS}s.mp3"
        generate_silence_mp3(BETWEEN_DOMAINS_PAUSE_SECONDS, gap_path)

        ordered_parts: list[Path] = []
        for idx, domain_path in enumerate(domain_mp3_paths):
            if idx > 0:
                ordered_parts.append(gap_path)
            ordered_parts.append(domain_path)

        output_path = out_dir / filename
        concat_mp3_segments(ordered_parts, output_path, tmp_dir)
        size_kb = output_path.stat().st_size / 1024
        print(f"  -> Wrote {output_path} ({size_kb:.1f} KiB)", flush=True)
        return output_path


def domain_sort_key(pack: dict[str, Any]) -> tuple[int, str]:
    raw_code = str(pack.get("domainCode", ""))
    try:
        return (int(raw_code), pack.get("filename", ""))
    except ValueError:
        return (9999, pack.get("filename", ""))


def main(args: argparse.Namespace) -> int:
    engine: str = args.engine
    default_voice_en, default_voice_es = DEFAULT_VOICES[engine]
    voice_en = args.voice_en or default_voice_en
    voice_es = args.voice_es or default_voice_es
    exam_filter: str = args.exam

    manifest_path = Path(args.manifest)
    out_dir = Path(args.out_dir)
    voices_dir = Path(args.voices_dir)

    if not manifest_path.exists():
        print(f"Manifest not found: {manifest_path}", file=sys.stderr, flush=True)
        return 1

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    packs: list[dict[str, Any]] = manifest.get("packs", [])
    if exam_filter != "all":
        target_exam = int(exam_filter)
        packs = [
            p
            for p in packs
            if p.get("scope") == "domain"
            or (p.get("scope") == "exam" and p.get("examSet") == target_exam)
        ]

    if not packs:
        print("Manifest contains 0 matching packs; nothing to synthesize.", file=sys.stderr, flush=True)
        return 1

    out_dir.mkdir(parents=True, exist_ok=True)

    packs_by_locale: dict[str, list[dict[str, Any]]] = {}
    for pack in packs:
        locale = pack["locale"]
        packs_by_locale.setdefault(locale, []).append(pack)

    total_written = 0
    for locale, locale_packs in packs_by_locale.items():
        voice_name = voice_es if locale == "es" else voice_en
        print(
            f"\n=== Locale: {locale.upper()} (engine: {engine}, voice: {voice_name}, exam: {exam_filter}) ===",
            flush=True,
        )

        if engine == "piper":
            synthesize_segment = create_piper_synthesizer(voice_name, voices_dir)
        else:
            synthesize_segment = create_edge_synthesizer(voice_name)

        domain_packs = sorted(
            [p for p in locale_packs if p.get("scope") == "domain"],
            key=domain_sort_key,
        )
        exam_packs = [
            p for p in locale_packs if p.get("scope") in ("exam", "all")
        ]

        generated_domain_paths: list[Path] = []
        for domain_pack in domain_packs:
            domain_mp3 = build_pack_from_tts(
                domain_pack,
                synthesize_segment,
                voice_name,
                engine,
                out_dir,
            )
            generated_domain_paths.append(domain_mp3)
            total_written += 1

        # Reuse synthesized domain MP3s when a single exam pack matches the exact domain set
        can_concat_domains = (
            len(exam_packs) == 1
            and len(generated_domain_paths) > 0
            and sum(int(p.get("questionCount", 0)) for p in domain_packs)
            == int(exam_packs[0].get("questionCount", -1))
        )

        for exam_pack in exam_packs:
            if can_concat_domains:
                build_all_pack_from_domains(
                    exam_pack["filename"],
                    generated_domain_paths,
                    out_dir,
                )
            else:
                build_pack_from_tts(
                    exam_pack,
                    synthesize_segment,
                    voice_name,
                    engine,
                    out_dir,
                )
            total_written += 1

    print(
        f"\nCompleted synthesis of {total_written} MP3 pack(s) in {out_dir}.",
        flush=True,
    )
    return 0


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Synthesize cert-sim Audio Drill MP3 files from manifest JSON using Piper TTS or edge-tts."
    )
    parser.add_argument(
        "--engine",
        choices=("piper", "edge"),
        default=DEFAULT_ENGINE,
        help="TTS engine to use: 'piper' (offline CPU, default) or 'edge' (neural cloud voices)",
    )
    parser.add_argument(
        "--exam",
        choices=("all", "1", "2", "3"),
        default="all",
        help="Exam set to synthesize: 'all' (default) or a specific exam number (1, 2, 3)",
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
        "--voices-dir",
        default=DEFAULT_VOICES_DIR,
        help=f"Directory to cache downloaded Piper voice models (default: {DEFAULT_VOICES_DIR})",
    )
    parser.add_argument(
        "--voice-en",
        default=None,
        help="English voice name (default: en_US-lessac-medium for piper, en-US-AndrewNeural for edge)",
    )
    parser.add_argument(
        "--voice-es",
        default=None,
        help="Spanish voice name (default: es_MX-ald-medium for piper, es-MX-JorgeNeural for edge)",
    )
    return parser.parse_args()


if __name__ == "__main__":
    raise SystemExit(main(parse_args()))
