---
name: inspect-footage
description: >-
  Probes all raw videos, images, and audio in input/, flags HDR and rotation
  tags, detects voiceover silence timestamps, and builds timestamped JPEG
  contact sheets. Use when the user invokes /inspect-footage or wants to review
  raw media before editing a reel.
---

# Inspect Footage Shortcut (`/inspect-footage`)

1. Run the media inspection script against `input/` (pass `--vo "<path>"` if a
   voiceover audio file is present):

   ```bash
   python3 .agents/skills/instagram-reel-editor/scripts/inspect-media.py \
     --input input \
     --out scratch/inspect \
     --vo "<path-to-voiceover-if-present>"
   ```

2. Visually inspect the generated contact sheets in `scratch/inspect/sheets/`.
3. Summarize:
   - Total clips, durations, resolutions, and orientations (note any sideways
     timelapses needing rotation).
   - Any `[HDR!]` clips requiring `tonemap=hable:desat=0` SDR conversion.
   - Voiceover duration + exact pause/phrase windows.
   - Recommended hero shots for hook, build/process, reveal, and outro.
