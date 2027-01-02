---
name: instagram-reel-editor
description: >-
  Creates studio-grade 4K 9:16 Instagram Reels in Remotion from raw clips,
  voiceover, script, and background music. Use when the user asks to create,
  edit, assemble, or re-cut a vertical Instagram Reel, Shorts video, product
  review, or maker showcase with synced captions, HDR color mapping, safe
  zones, and loudness mastering.
---

# Instagram Reel Editor (4K 9:16)

Repeatable workflow for turning raw footage + voiceover + script + background
music in `input/` into a broadcast-mastered `2160×3840` Instagram Reel in
`output/`.

For safe-zone dimensions, HDR tone-mapping rules, audio EQ/ducking targets, and
typography tips, read [references/playbook.md](./references/playbook.md).

## Workflow

1. **Inspect all input media & detect voiceover pauses**
   Run the media inspection helper to probe every file (duration, resolution,
   rotation, HDR tags), generate timestamped JPEG contact sheets, and detect
   speech pauses on the voiceover:

   ```bash
   python3 .agents/skills/instagram-reel-editor/scripts/inspect-media.py \
     --input input \
     --out scratch/inspect \
     --vo "<path-to-voiceover-audio>"
   ```

   Review the printed table and visually inspect **every** generated contact
   sheet in `scratch/inspect/sheets/` before planning cuts. Flag any clips marked
   `HDR` (needs `desat=0` tone mapping) and any sideways timelapses.

2. **Map the script to exact clip cuts**
   Align each spoken phrase (using the silence timestamps from Step 1) to the
   strongest visual clip and timestamp window. Add ~0.4–0.5s tail padding per
   extracted subclip so overlapping transitions never run dry.

3. **Extract & prepare clips + audio assets**
   Create a per-reel extraction script at `scripts/extract-<slug>.mjs`
   (gitignored) outputting into `public/media/<slug>/`:
   - Convert **HDR HLG/PQ** clips → `2160×3840` 30fps SDR BT.709 with
     `zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p`
     (**always `desat=0`** — any positive value washes out reds/highlights).
   - Rotate sideways printer/camera timelapses upright, crop watermarks, speed
     up to fit the beat, and frame as `1080×1440` cards instead of stretching.
   - Normalize voiceover (`48kHz` stereo, gentle highpass + presence EQ +
     `-15.5 LUFS`).
   - EQ-dip vocal midrange (`1.1kHz` / `2.2kHz`) on lyrical background music and
     trim with a clean fade-out to match the reel duration.

4. **Build the composition**
   - For standard blueprint-driven reels, edit a JSON file in `projects/` and
     render `ProReel4K`.
   - For bespoke reels with custom themes or animations, add a local
     composition at `src/compositions/<Name>Reel.tsx` (gitignored) and register
     `<Name>Reel4K` (`2160×3840`) + `<Name>ReelDraft` (`540×960`) in
     `src/Root.tsx`. Keep **every** header pill, badge, card, caption, and CTA
     strictly inside the Instagram safe zone (`top >= 240u`, `bottom >= 445u`,
     `left >= 64u`, `right >= 158u` on 1080×1920 baseline).

5. **Typecheck & inspect draft verification stills**
   Run `npm run typecheck`, then render draft stills at key beats (hook,
   timelapse/card, mid-reel callout, hero reveal, outro) with
   `showSafeZones: true` and `false`:

   ```bash
   npx remotion still <Name>ReelDraft scratch/draft_01.png --frame=<N> --props='{"showSafeZones":true}'
   ```

   Inspect every still visually to confirm true colors, clean typography/wrapping
   (especially Devanagari/Marathi), unobstructed subject framing, and zero UI
   overlap inside the safe-zone guide.

6. **Render 4K 9:16 master**
   ```bash
   npx remotion render <Name>Reel4K scratch/<slug>-raw-4k.mp4 \
     --codec=h264 --pixel-format=yuv420p --crf=17 \
     --props='{"showSafeZones":false}' --concurrency=4
   ```

7. **Master audio & export cover thumbnail**
   Run the mastering helper to produce the final Instagram-ready MP4
   (`-14 LUFS`, `-1.0 dBTP`, `48kHz` stereo AAC `256kbps`, `+faststart`) and a
   4K cover JPEG:

   ```bash
   bash .agents/skills/instagram-reel-editor/scripts/master-4k.sh \
     scratch/<slug>-raw-4k.mp4 \
     output/<slug>-reel-4k.mp4 \
     output/<slug>-cover-4k.jpg \
     0.60
   ```

   Spot-check the exported file's frames and verify the printed `ebur128`
   loudness summary before delivering.
