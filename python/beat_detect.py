#!/usr/bin/env python3
"""
Optional BPM & beat timestamp detector using librosa.
Helps senior editors lock whip-pans, zoom-bursts, and flash cuts directly onto the beat.

Usage:
  python3 python/beat_detect.py input/music.mp3 --out projects/beats.json
"""
import argparse
import json
import sys


def main():
    parser = argparse.ArgumentParser(description="Extract BPM and beat timestamps from a music track")
    parser.add_argument("input", help="Path to audio file")
    parser.add_argument("--out", default="projects/beats.json", help="Output JSON path")
    args = parser.parse_args()

    try:
        import librosa
    except ImportError:
        print(
            "librosa is not installed.\n"
            "Install optional audio tools with:\n"
            "  python3 -m venv .venv && source .venv/bin/activate && pip install -r python/requirements.txt",
            file=sys.stderr,
        )
        sys.exit(1)

    y, sr = librosa.load(args.input)
    tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)
    beat_times = librosa.frames_to_time(beat_frames, sr=sr)
    bpm = float(tempo[0] if hasattr(tempo, "__len__") else tempo)

    data = {
        "bpm": round(bpm, 1),
        "beats": [round(float(t), 3) for t in beat_times],
    }
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

    print(f"Detected {data['bpm']} BPM ({len(data['beats'])} beats) → {args.out}")


if __name__ == "__main__":
    main()
