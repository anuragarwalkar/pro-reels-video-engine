#!/usr/bin/env python3
"""Inspect all media in an input folder, detect VO silences, and generate timestamped contact sheets."""
import argparse
import json
import math
import os
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor

VIDEO_EXTS = (".mov", ".mp4", ".m4v", ".mkv", ".webm")
IMAGE_EXTS = (".heic", ".heif", ".jpg", ".jpeg", ".png", ".webp")
AUDIO_EXTS = (".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg")


def probe_file(path: str) -> dict:
    cmd = ["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", path]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        return {"error": r.stderr.strip()}
    return json.loads(r.stdout)


def format_media_line(rel: str, full_path: str, data: dict) -> tuple[str, bool]:
    if "error" in data:
        return f"ERR  {rel} | {data['error']}", False
    dur = float(data.get("format", {}).get("duration", 0) or 0)
    size_mb = os.path.getsize(full_path) / (1024 * 1024)
    vs = [s for s in data.get("streams", []) if s.get("codec_type") == "video"]
    aus = [s for s in data.get("streams", []) if s.get("codec_type") == "audio"]
    is_hdr = False
    vinfo = "-"
    if vs:
        v = vs[0]
        rot = 0
        for sd in v.get("side_data_list", []):
            if "rotation" in sd:
                rot = sd["rotation"]
        if "rotate" in v.get("tags", {}):
            rot = v["tags"]["rotate"]
        ct = v.get("color_transfer", "") or ""
        cp = v.get("color_primaries", "") or ""
        pix = v.get("pix_fmt", "") or ""
        if ct in ("arib-std-b67", "smpte2084") or cp == "bt2020":
            is_hdr = True
        hdr_flag = " [HDR!]" if is_hdr else ""
        vinfo = f"{v.get('width')}x{v.get('height')} {v.get('r_frame_rate')} rot={rot} {v.get('codec_name')} {pix} {ct}{hdr_flag}"
    ainfo = "-"
    if aus:
        a = aus[0]
        ainfo = f"{a.get('codec_name')} {a.get('sample_rate')}Hz ch={a.get('channels')}"
    return f"{rel} | {dur:6.2f}s | {size_mb:6.1f}MB | V: {vinfo} | A: {ainfo}", is_hdr


def detect_silences(vo_path: str, noise_db: str, min_dur: float) -> list[str]:
    r = subprocess.run(
        ["ffmpeg", "-i", vo_path, "-af", f"silencedetect=noise={noise_db}:d={min_dur}", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    lines = []
    for line in r.stderr.splitlines():
        if "Duration:" in line or "silence_" in line:
            lines.append(line.strip())
    return lines


def safe_tag(rel: str) -> str:
    stem = os.path.splitext(rel)[0]
    return re.sub(r"[^a-zA-Z0-9_-]+", "_", stem).strip("_")


def make_sheet(job: tuple[str, str, str, str]) -> str:
    kind, inp, outp, label = job
    if kind == "image":
        if inp.lower().endswith((".heic", ".heif")):
            r = subprocess.run(["magick", inp, "-auto-orient", "-resize", "1200x", "-quality", "90", outp], capture_output=True)
            if r.returncode != 0:
                subprocess.run(["sips", "-s", "format", "jpeg", inp, "--out", outp], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        else:
            subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", inp, "-vf", "scale=960:-2", "-q:v", "3", outp], check=False)
        return f"IMG   {label} -> {outp}"

    dur_out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", inp]
    ).decode().strip()
    dur = float(dur_out or 0)
    if dur <= 0:
        return f"SKIP  {label} (0s)"

    if dur <= 2.5:
        nframes = 4
    elif dur <= 10:
        nframes = 8
    elif dur <= 22:
        nframes = 12
    else:
        nframes = 16
    cols = 4
    rows = math.ceil(nframes / cols)

    tmp_dir = outp + "_tmp"
    os.makedirs(tmp_dir, exist_ok=True)
    font_opt = ""
    if os.path.exists("/System/Library/Fonts/Helvetica.ttc"):
        font_opt = "fontfile=/System/Library/Fonts/Helvetica.ttc:"

    frame_paths = []
    for i in range(nframes):
        t = (i + 0.5) * dur / nframes
        fp = os.path.join(tmp_dir, f"f_{i:02d}.jpg")
        ts = f"{t:05.1f}s"
        vf = f"scale=270:-2,drawtext={font_opt}text='{ts}':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.75"
        subprocess.run(
            ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-ss", f"{t:.3f}", "-i", inp, "-frames:v", "1", "-vf", vf, "-q:v", "4", fp],
            check=False,
        )
        if os.path.exists(fp) and os.path.getsize(fp) > 0:
            frame_paths.append(fp)

    if not frame_paths:
        try:
            os.rmdir(tmp_dir)
        except OSError:
            pass
        return f"ERR   {label}: no frames extracted"

    inputs = []
    for fp in frame_paths:
        inputs += ["-i", fp]
    fc = f"concat=n={len(frame_paths)}:v=1:a=0,tile={cols}x{rows}"
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error"] + inputs + ["-filter_complex", fc, "-frames:v", "1", "-q:v", "3", outp],
        check=False,
    )
    for fp in frame_paths:
        try:
            os.remove(fp)
        except OSError:
            pass
    try:
        os.rmdir(tmp_dir)
    except OSError:
        pass
    return f"SHEET {label} ({dur:.2f}s, {len(frame_paths)}f) -> {outp}"


def main() -> None:
    parser = argparse.ArgumentParser(description="Inspect raw reel media and build timestamped contact sheets.")
    parser.add_argument("--input", default="input", help="Input folder containing videos, images, and audio")
    parser.add_argument("--out", default="scratch/inspect", help="Output folder for contact sheets")
    parser.add_argument("--vo", default="", help="Optional voiceover file path for silence detection")
    parser.add_argument("--noise", default="-32dB", help="Silence threshold (default: -32dB)")
    parser.add_argument("--min-silence", type=float, default=0.18, help="Minimum silence duration in seconds")
    parser.add_argument("--no-sheets", action="store_true", help="Only print metadata, skip contact sheets")
    parser.add_argument("--workers", type=int, default=4, help="Parallel worker count")
    args = parser.parse_args()

    sheet_dir = os.path.join(args.out, "sheets")
    os.makedirs(sheet_dir, exist_ok=True)

    jobs = []
    hdr_count = 0
    print("=== MEDIA INVENTORY ===")
    for root, dirs, files in os.walk(args.input):
        dirs.sort()
        for f in sorted(files):
            if f.startswith("."):
                continue
            full = os.path.join(root, f)
            rel = os.path.relpath(full, args.input)
            ext = os.path.splitext(f)[1].lower()
            if ext not in VIDEO_EXTS + IMAGE_EXTS + AUDIO_EXTS:
                continue
            line, is_hdr = format_media_line(rel, full, probe_file(full))
            print(line)
            if is_hdr:
                hdr_count += 1
            if not args.no_sheets:
                outp = os.path.join(sheet_dir, f"{safe_tag(rel)}.jpg")
                if ext in VIDEO_EXTS:
                    jobs.append(("video", full, outp, rel))
                elif ext in IMAGE_EXTS:
                    jobs.append(("image", full, outp, rel))

    if hdr_count > 0:
        print(f"\n[!] Detected {hdr_count} HDR clip(s). Use tonemap=tonemap=hable:desat=0 when converting to SDR BT.709!")

    if args.vo:
        print(f"\n=== VOICEOVER SILENCE TIMESTAMPS ({args.vo}) ===")
        for line in detect_silences(args.vo, args.noise, args.min_silence):
            print(line)

    if jobs:
        print(f"\n=== GENERATING {len(jobs)} CONTACT SHEET(S) ===")
        with ThreadPoolExecutor(max_workers=max(1, args.workers)) as ex:
            for res in ex.map(make_sheet, jobs):
                print(res, flush=True)


if __name__ == "__main__":
    main()
