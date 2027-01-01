#!/usr/bin/env python3
"""
Optional word-level caption generator using faster-whisper.
Outputs Instagram Reels caption cues matching src/schema.ts (CaptionCueSchema).

Usage:
  python3 python/transcribe.py input/talking_head.mp4 --out projects/captions.json
"""
import argparse
import json
import sys


def chunk_words(words, max_words=5, max_gap=0.45):
    cues = []
    bucket = []
    for w in words:
        if bucket and (len(bucket) >= max_words or (w["start"] - bucket[-1]["end"]) > max_gap):
            cues.append(bucket)
            bucket = []
        bucket.append(w)
    if bucket:
        cues.append(bucket)

    result = []
    for b in cues:
        text = " ".join(item["word"].strip() for item in b).strip()
        # Highlight the longest meaningful word in each phrase for punchy emphasis
        longest = max(b, key=lambda x: len(x["word"].strip()))["word"].strip().strip(".,!?")
        result.append(
            {
                "startSeconds": round(b[0]["start"], 2),
                "endSeconds": round(max(b[-1]["end"], b[0]["start"] + 0.4), 2),
                "text": text,
                "highlightWord": longest,
            }
        )
    return result


def main():
    parser = argparse.ArgumentParser(description="Generate viral Reels captions via faster-whisper")
    parser.add_argument("input", help="Path to audio or video file")
    parser.add_argument("--model", default="base", help="Whisper model size (tiny, base, small, medium)")
    parser.add_argument("--out", default="projects/captions.json", help="Output JSON file")
    args = parser.parse_args()

    try:
        from faster_whisper import WhisperModel
    except ImportError:
        print(
            "faster-whisper is not installed.\n"
            "Install optional AI tools with:\n"
            "  python3 -m venv .venv && source .venv/bin/activate && pip install -r python/requirements.txt",
            file=sys.stderr,
        )
        sys.exit(1)

    model = WhisperModel(args.model, device="auto", compute_type="int8")
    segments, _ = model.transcribe(args.input, word_timestamps=True)

    words = []
    for seg in segments:
        if seg.words:
            for w in seg.words:
                words.append({"start": w.start, "end": w.end, "word": w.word})

    cues = chunk_words(words)
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(cues, f, indent=2)

    print(f"Wrote {len(cues)} caption cues to {args.out}")


if __name__ == "__main__":
    main()
