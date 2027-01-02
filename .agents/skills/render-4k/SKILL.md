---
name: render-4k
description: >-
  Renders a Remotion composition to 4K 9:16 (2160x3840), masters audio to
  -14 LUFS / -1.0 dBTP with +faststart, extracts a 4K cover thumbnail, and
  verifies final output specs. Use when the user invokes /render-4k to export
  the final Instagram-ready reel.
---

# Render 4K Shortcut (`/render-4k`)

1. Run `npm run typecheck` to catch any composition errors before rendering.
2. Render the 4K 9:16 raw master via Remotion:

   ```bash
   npx remotion render <CompId4K> scratch/<slug>-raw-4k.mp4 \
     --codec=h264 --pixel-format=yuv420p --crf=17 \
     --props='{"showSafeZones":false}' --concurrency=4
   ```

3. Master audio to `-14 LUFS` / `-1.0 dBTP` and export a 4K cover thumbnail:

   ```bash
   bash .agents/skills/instagram-reel-editor/scripts/master-4k.sh \
     scratch/<slug>-raw-4k.mp4 \
     output/<slug>-reel-4k.mp4 \
     output/<slug>-cover-4k.jpg \
     <cover_sec_default_0.60>
   ```

4. Spot-check the output video specs (`2160×3840`, `yuv420p`, `48000Hz` stereo
   AAC, `~-14 LUFS`) and inspect the cover JPEG before reporting completion.
