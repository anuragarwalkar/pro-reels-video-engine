#!/usr/bin/env bash
set -euo pipefail

# Master a rendered Remotion 4K 9:16 MP4 for Instagram Reels:
# - Generation-zero video stream copy (-c:v copy)
# - Broadcast loudness normalization (-14 LUFS, -1.0 dBTP, 48kHz stereo AAC 256kbps)
# - Fast-start MP4 atom for instant mobile streaming & IG upload
# - Optional 4K cover thumbnail extraction
#
# Usage:
#   bash master-4k.sh <raw_mp4> <out_mp4> [cover_jpg] [cover_sec]

if [[ $# -lt 2 ]]; then
  echo "Usage: $0 <raw_mp4> <out_mp4> [cover_jpg] [cover_sec]" >&2
  exit 1
fi

RAW="$1"
OUT="$2"
COVER="${3:-}"
COVER_SEC="${4:-0.60}"

mkdir -p "$(dirname "$OUT")"

echo "Mastering audio to -14 LUFS / -1.0 dBTP -> $OUT"
ffmpeg -y -hide_banner -loglevel error -i "$RAW" \
  -c:v copy \
  -af "loudnorm=I=-14:TP=-1.0:LRA=8,aformat=sample_rates=48000:channel_layouts=stereo" \
  -c:a aac -b:a 256k -ar 48000 -ac 2 \
  -movflags +faststart \
  "$OUT"

if [[ -n "$COVER" ]]; then
  mkdir -p "$(dirname "$COVER")"
  echo "Extracting cover thumbnail at ${COVER_SEC}s -> $COVER"
  ffmpeg -y -hide_banner -loglevel error -ss "$COVER_SEC" -i "$OUT" -frames:v 1 -q:v 2 "$COVER"
fi

echo ""
echo "=== FINAL OUTPUT SPECS ==="
ffprobe -v error \
  -show_entries stream=codec_name,profile,width,height,pix_fmt,r_frame_rate,color_space,color_transfer,color_primaries,sample_rate,channels \
  -show_entries format=duration,size \
  "$OUT"

echo ""
echo "=== LOUDNESS SUMMARY ==="
ffmpeg -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -A 8 "Summary:" || true
