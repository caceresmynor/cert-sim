#!/usr/bin/env python3
"""Synthesizes Audio Drill MP3 packs from dist-audio/manifest.json using Piper TTS or edge-tts and ffmpeg."""

from __future__ import annotations

import argparse
import json
import os
import random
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
    "edge": ("en-US-AndrewNeural", "es-US-AlonsoNeural"),
}
DEFAULT_VOICES_DIR = ".piper-voices"
DEFAULT_RATE = "+0%"
DEFAULT_BITRATE = "96k"
DEFAULT_EDGE_DELAY_SECONDS = 0.45
AUDIO_SAMPLE_RATE = 44100
AUDIO_CHANNELS = 1
CHIME_GAP_AFTER_SECONDS = 0.25
MASTERING_FILTER_CHAIN = "highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11"
PIPER_HF_BASE_URL = "https://huggingface.co/rhasspy/piper-voices/resolve/main"
BETWEEN_DOMAINS_PAUSE_SECONDS = 2
MAX_DOWNLOAD_RETRIES = 3
DOWNLOAD_TIMEOUT_SECONDS = 120
EDGE_TTS_TIMEOUT_SECONDS = 30
MAX_EDGE_RETRIES = 7
EDGE_BACKOFF_SCHEDULE = (2, 5, 10, 20, 30, 45)
MIN_EDGE_MP3_BYTES = 128
MIN_RESUME_MP3_BYTES = 10 * 1024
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


def convert_to_wav(source_path: Path, dest_wav_path: Path) -> None:
    """Convert any audio source to uncompressed 44.1 kHz mono PCM WAV."""
    run_ffmpeg(
        [
            "-i",
            str(source_path),
            "-ac",
            str(AUDIO_CHANNELS),
            "-ar",
            str(AUDIO_SAMPLE_RATE),
            "-c:a",
            "pcm_s16le",
            str(dest_wav_path),
        ]
    )


def generate_silence_wav(seconds: float, dest_wav_path: Path) -> None:
    """Generate exact uncompressed 44.1 kHz mono PCM silence WAV."""
    run_ffmpeg(
        [
            "-f",
            "lavfi",
            "-i",
            f"anullsrc=r={AUDIO_SAMPLE_RATE}:cl=mono",
            "-t",
            f"{seconds:g}",
            "-ac",
            str(AUDIO_CHANNELS),
            "-ar",
            str(AUDIO_SAMPLE_RATE),
            "-c:a",
            "pcm_s16le",
            str(dest_wav_path),
        ]
    )


def generate_chime_wav(dest_wav_path: Path) -> None:
    """Synthesize a soft ~0.35s double-tone active-recall chime (523.25 Hz -> 659.25 Hz, ~-18 dB)."""
    filter_complex = (
        f"sine=frequency=523.25:sample_rate={AUDIO_SAMPLE_RATE}:duration=0.16,"
        "volume=0.125,afade=t=in:st=0:d=0.015,afade=t=out:st=0.13:d=0.03[t1];"
        f"sine=frequency=659.25:sample_rate={AUDIO_SAMPLE_RATE}:duration=0.19,"
        "volume=0.125,afade=t=in:st=0:d=0.015,afade=t=out:st=0.14:d=0.05[t2];"
        "[t1][t2]concat=n=2:v=0:a=1[out]"
    )
    run_ffmpeg(
        [
            "-filter_complex",
            filter_complex,
            "-map",
            "[out]",
            "-ac",
            str(AUDIO_CHANNELS),
            "-ar",
            str(AUDIO_SAMPLE_RATE),
            "-c:a",
            "pcm_s16le",
            str(dest_wav_path),
        ]
    )


def generate_silence_mp3(seconds: float, dest_path: Path, bitrate: str) -> None:
    """Generate silence MP3 matching the exact mastered domain MP3 parameters."""
    run_ffmpeg(
        [
            "-f",
            "lavfi",
            "-i",
            f"anullsrc=r={AUDIO_SAMPLE_RATE}:cl=mono",
            "-t",
            f"{seconds:g}",
            "-ac",
            str(AUDIO_CHANNELS),
            "-ar",
            str(AUDIO_SAMPLE_RATE),
            "-b:a",
            bitrate,
            "-codec:a",
            "libmp3lame",
            str(dest_path),
        ]
    )


def write_concat_list(segment_paths: list[Path], concat_file: Path) -> None:
    lines = [f"file '{path.resolve().as_posix()}'" for path in segment_paths]
    concat_file.write_text("\n".join(lines) + "\n", encoding="utf-8")


def master_wav_segments_to_mp3(
    segment_wav_paths: list[Path],
    output_mp3_path: Path,
    tmp_dir: Path,
    bitrate: str,
) -> None:
    """Losslessly join WAV segments, then apply podcast mastering in a single MP3 encode."""
    concat_file = tmp_dir / "concat_wav.txt"
    assembled_wav = tmp_dir / "assembled.wav"
    write_concat_list(segment_wav_paths, concat_file)

    run_ffmpeg(
        [
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_file),
            "-c",
            "copy",
            str(assembled_wav),
        ]
    )

    run_ffmpeg(
        [
            "-i",
            str(assembled_wav),
            "-af",
            MASTERING_FILTER_CHAIN,
            "-ac",
            str(AUDIO_CHANNELS),
            "-ar",
            str(AUDIO_SAMPLE_RATE),
            "-b:a",
            bitrate,
            "-codec:a",
            "libmp3lame",
            str(output_mp3_path),
        ]
    )


def concat_mp3_stream_copy(
    segment_paths: list[Path],
    output_path: Path,
    tmp_dir: Path,
) -> None:
    """Concatenate identically encoded MP3 files without re-encoding (-c copy)."""
    concat_file = tmp_dir / "concat_mp3.txt"
    write_concat_list(segment_paths, concat_file)
    run_ffmpeg(
        [
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_file),
            "-c",
            "copy",
            str(output_path),
        ]
    )


def is_active_recall_silence(index: int, segments: list[dict[str, Any]]) -> bool:
    """Return True when segment[index] is the active-recall pause after a question.

    Manifest layout per pack:
      [0] intro speech, [1] gap silence,
      then per question (4-segment cycle starting at index 2):
      [2+4k] question speech, [3+4k] recall silence, [4+4k] answer speech, [5+4k] gap silence.
    """
    return (
        index >= 3
        and (index - 2) % 4 == 1
        and segments[index].get("type") == "silence"
        and index + 1 < len(segments)
        and segments[index + 1].get("type") == "speech"
    )


def create_piper_synthesizer(
    voice_name: str,
    voices_dir: Path,
) -> Callable[[str, Path, Path], None]:
    """Lazily import piper_tts and return a segment synthesizer callable writing 44.1 kHz WAV."""
    from piper_tts import PiperVoice

    onnx_path, config_path = ensure_voice_model(voice_name, voices_dir)
    print(f"Loading Piper model {onnx_path.name}...", flush=True)
    voice = PiperVoice.load(str(onnx_path), config_path=str(config_path))

    def synthesize(text: str, tmp_dir: Path, dest_wav_path: Path) -> None:
        raw_wav = tmp_dir / f"{dest_wav_path.stem}_raw.wav"
        try:
            with wave.open(str(raw_wav), "wb") as wav_file:
                voice.synthesize_wav(text, wav_file)
            if not raw_wav.exists() or raw_wav.stat().st_size <= 44:
                raise RuntimeError(f"Piper produced empty WAV output for {dest_wav_path.name}")
            convert_to_wav(raw_wav, dest_wav_path)
        finally:
            raw_wav.unlink(missing_ok=True)

    return synthesize


def create_edge_synthesizer(
    voice_name: str,
    rate: str,
    edge_delay: float = DEFAULT_EDGE_DELAY_SECONDS,
) -> Callable[[str, Path, Path], None]:
    """Lazily import edge_tts/asyncio and return a resilient segment synthesizer writing 44.1 kHz WAV."""
    import asyncio
    import edge_tts

    has_completed_call = False

    async def _synthesize_once(text: str, raw_mp3_path: Path) -> None:
        communicator = edge_tts.Communicate(text=text, voice=voice_name, rate=rate)
        await asyncio.wait_for(
            communicator.save(str(raw_mp3_path)),
            timeout=EDGE_TTS_TIMEOUT_SECONDS,
        )
        if not raw_mp3_path.exists() or raw_mp3_path.stat().st_size < MIN_EDGE_MP3_BYTES:
            size = raw_mp3_path.stat().st_size if raw_mp3_path.exists() else 0
            raise RuntimeError(
                f"edge-tts produced empty or truncated output ({size} bytes) for {raw_mp3_path.name}"
            )

    def synthesize(text: str, tmp_dir: Path, dest_wav_path: Path) -> None:
        nonlocal has_completed_call
        if has_completed_call and edge_delay > 0:
            pause = edge_delay + random.uniform(0.0, 0.25)
            time.sleep(pause)

        raw_mp3 = tmp_dir / f"{dest_wav_path.stem}_raw.mp3"
        last_error: Exception | None = None
        try:
            for attempt in range(1, MAX_EDGE_RETRIES + 1):
                try:
                    raw_mp3.unlink(missing_ok=True)
                    dest_wav_path.unlink(missing_ok=True)
                    asyncio.run(_synthesize_once(text, raw_mp3))
                    convert_to_wav(raw_mp3, dest_wav_path)
                    if not dest_wav_path.exists() or dest_wav_path.stat().st_size <= 44:
                        raise RuntimeError(
                            f"Decoded WAV output was empty or truncated for {dest_wav_path.name}"
                        )
                    has_completed_call = True
                    return
                except Exception as exc:  # noqa: BLE001
                    last_error = exc
                    if attempt < MAX_EDGE_RETRIES:
                        base_backoff = EDGE_BACKOFF_SCHEDULE[
                            min(attempt - 1, len(EDGE_BACKOFF_SCHEDULE) - 1)
                        ]
                        backoff = base_backoff + random.uniform(0.0, 1.5)
                        print(
                            f"  [retry {attempt}/{MAX_EDGE_RETRIES}] edge-tts error ({exc}); waiting {backoff:.1f}s...",
                            file=sys.stderr,
                            flush=True,
                        )
                        time.sleep(backoff)
            raise RuntimeError(
                f"edge-tts failed for {dest_wav_path.name} after {MAX_EDGE_RETRIES} attempts: {last_error}"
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
    bitrate: str,
    chime_wav_path: Path | None,
) -> Path:
    filename: str = pack["filename"]
    segments: list[dict[str, Any]] = pack["segments"]

    print(
        f"Building {filename} ({pack['questionCount']} questions, {len(segments)} segments, engine={engine}, voice={voice_name}, bitrate={bitrate}, chime={'on' if chime_wav_path else 'off'})...",
        flush=True,
    )

    with tempfile.TemporaryDirectory(prefix="cert_sim_audio_") as tmp:
        tmp_dir = Path(tmp)
        silence_cache: dict[float, Path] = {}
        ordered_parts: list[Path] = []

        def get_silence_wav(seconds: float) -> Path:
            if seconds not in silence_cache:
                silence_path = tmp_dir / f"silence_{seconds:g}s.wav"
                generate_silence_wav(seconds, silence_path)
                silence_cache[seconds] = silence_path
            return silence_cache[seconds]

        for idx, segment in enumerate(segments):
            seg_type = segment["type"]
            if seg_type == "silence":
                seconds = float(segment["seconds"])
                ordered_parts.append(get_silence_wav(seconds))
                if chime_wav_path is not None and is_active_recall_silence(idx, segments):
                    ordered_parts.append(chime_wav_path)
                    ordered_parts.append(get_silence_wav(CHIME_GAP_AFTER_SECONDS))
            elif seg_type == "speech":
                seg_wav = tmp_dir / f"seg_{idx:04d}.wav"
                synthesize_segment(segment["text"], tmp_dir, seg_wav)
                ordered_parts.append(seg_wav)
            else:
                raise ValueError(f"Unsupported segment type: {seg_type}")

        output_path = out_dir / filename
        master_wav_segments_to_mp3(ordered_parts, output_path, tmp_dir, bitrate)
        size_kb = output_path.stat().st_size / 1024
        print(f"  -> Wrote {output_path} ({size_kb:.1f} KiB)", flush=True)
        return output_path


def build_all_pack_from_domains(
    filename: str,
    domain_mp3_paths: list[Path],
    out_dir: Path,
    bitrate: str,
) -> Path:
    """Concatenate mastered domain MP3s with matching silence MP3 using -c copy (zero re-encoding)."""
    print(
        f"Concatenating {filename} from {len(domain_mp3_paths)} mastered domain MP3 pack(s) (-c copy, {bitrate})...",
        flush=True,
    )
    with tempfile.TemporaryDirectory(prefix="cert_sim_concat_") as tmp:
        tmp_dir = Path(tmp)
        gap_path = tmp_dir / f"silence_{BETWEEN_DOMAINS_PAUSE_SECONDS}s.mp3"
        generate_silence_mp3(BETWEEN_DOMAINS_PAUSE_SECONDS, gap_path, bitrate)

        ordered_parts: list[Path] = []
        for idx, domain_path in enumerate(domain_mp3_paths):
            if idx > 0:
                ordered_parts.append(gap_path)
            ordered_parts.append(domain_path)

        output_path = out_dir / filename
        concat_mp3_stream_copy(ordered_parts, output_path, tmp_dir)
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
    rate: str = args.rate
    bitrate: str = args.bitrate
    edge_delay: float = max(0.0, float(args.edge_delay))
    resume: bool = bool(args.resume)
    no_chime: bool = bool(args.no_chime)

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
    total_reused = 0
    with tempfile.TemporaryDirectory(prefix="cert_sim_chime_") as chime_tmp:
        chime_wav_path: Path | None = None
        if not no_chime:
            chime_wav_path = Path(chime_tmp) / "recall_chime.wav"
            print("Generating synthetic active-recall chime WAV (44.1 kHz mono)...", flush=True)
            generate_chime_wav(chime_wav_path)

        for locale, locale_packs in packs_by_locale.items():
            voice_name = voice_es if locale == "es" else voice_en
            print(
                f"\n=== Locale: {locale.upper()} (engine: {engine}, voice: {voice_name}, rate: {rate}, bitrate: {bitrate}, edge_delay: {edge_delay:.2f}s, resume: {'on' if resume else 'off'}, exam: {exam_filter}) ===",
                flush=True,
            )

            synthesizer: Callable[[str, Path, Path], None] | None = None

            def get_synthesizer() -> Callable[[str, Path, Path], None]:
                nonlocal synthesizer
                if synthesizer is None:
                    if engine == "piper":
                        synthesizer = create_piper_synthesizer(voice_name, voices_dir)
                    else:
                        synthesizer = create_edge_synthesizer(
                            voice_name,
                            rate=rate,
                            edge_delay=edge_delay,
                        )
                return synthesizer

            domain_packs = sorted(
                [p for p in locale_packs if p.get("scope") == "domain"],
                key=domain_sort_key,
            )
            exam_packs = [
                p for p in locale_packs if p.get("scope") in ("exam", "all")
            ]

            generated_domain_paths: list[Path] = []
            for domain_pack in domain_packs:
                existing_domain_mp3 = out_dir / domain_pack["filename"]
                if (
                    resume
                    and existing_domain_mp3.exists()
                    and existing_domain_mp3.stat().st_size >= MIN_RESUME_MP3_BYTES
                ):
                    size_kb = existing_domain_mp3.stat().st_size / 1024
                    print(
                        f"[resume] Skipping existing {existing_domain_mp3.name} ({size_kb:.1f} KiB)",
                        flush=True,
                    )
                    generated_domain_paths.append(existing_domain_mp3)
                    total_reused += 1
                    continue

                domain_mp3 = build_pack_from_tts(
                    domain_pack,
                    get_synthesizer(),
                    voice_name,
                    engine,
                    out_dir,
                    bitrate,
                    chime_wav_path,
                )
                generated_domain_paths.append(domain_mp3)
                total_written += 1

            # Reuse mastered domain MP3s when a single exam pack matches the exact domain set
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
                        bitrate,
                    )
                else:
                    build_pack_from_tts(
                        exam_pack,
                        get_synthesizer(),
                        voice_name,
                        engine,
                        out_dir,
                        bitrate,
                        chime_wav_path,
                    )
                total_written += 1

    print(
        f"\nCompleted: wrote {total_written} MP3 pack(s), reused {total_reused} existing domain pack(s) in {out_dir}.",
        flush=True,
    )
    return 0


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Synthesize mastered cert-sim Audio Drill MP3 files from manifest JSON using Piper TTS or edge-tts."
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
        "--rate",
        default=DEFAULT_RATE,
        help=f"Speech rate for edge-tts, e.g. '+0%%', '-5%%', '+5%%' (default: {DEFAULT_RATE}; ignored by piper)",
    )
    parser.add_argument(
        "--bitrate",
        default=DEFAULT_BITRATE,
        help=f"CBR mono MP3 bitrate (default: {DEFAULT_BITRATE})",
    )
    parser.add_argument(
        "--edge-delay",
        type=float,
        default=DEFAULT_EDGE_DELAY_SECONDS,
        help=f"Base pacing delay in seconds between edge-tts requests (+0..0.25s jitter, default: {DEFAULT_EDGE_DELAY_SECONDS})",
    )
    parser.add_argument(
        "--resume",
        action="store_true",
        help="Skip existing valid domain MP3 packs (>= 10 KiB) in --out-dir and reuse them for exam concatenation",
    )
    parser.add_argument(
        "--no-chime",
        action="store_true",
        help="Disable the synthetic active-recall chime cue after the thinking pause",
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
        help="Spanish voice name (default: es_MX-ald-medium for piper, es-US-AlonsoNeural for edge)",
    )
    return parser.parse_args()


if __name__ == "__main__":
    raise SystemExit(main(parse_args()))
