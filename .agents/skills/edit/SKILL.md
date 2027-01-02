---
name: edit
description: >-
  Edits, re-cuts, or refines an existing Instagram Reel in this repo based on a
  user prompt — swaps clips, adjusts timing, captions, colors, audio ducking,
  transitions, or adds custom intro/outro animations. Use when the user invokes
  /edit or asks for changes to an already-built reel.
---

# Edit Reel Shortcut (`/edit`)

Follow the quality standards in
[instagram-reel-editor playbook](../instagram-reel-editor/references/playbook.md).

## Steps

1. Identify the target composition in `src/compositions/` (or blueprint in
   `projects/`) and its media extraction script in `scripts/`.
2. Apply the requested edits cleanly (swap/trim clips, adjust captions, change
   colors/grade, modify BGM ducking, or add intro/outro motion FX).
   - If re-extracting any HDR `.MOV` clip, always use `tonemap=hable:desat=0`
     to preserve rich reds and highlights.
   - Keep all text, badges, cards, and CTAs strictly inside the Instagram safe
     zone (`top >= 240u`, `bottom >= 445u`, `left >= 64u`, `right >= 158u` on
     1080×1920 baseline).
3. Run `npm run typecheck`, then render draft verification stills at the edited
   timestamps (`showSafeZones: false`, plus `true` if layout/text changed) and
   visually inspect them.
4. Re-render the 4K 9:16 master and run the `-14 LUFS` mastering pass:

   ```bash
   bash .agents/skills/instagram-reel-editor/scripts/master-4k.sh \
     scratch/<slug>-raw-4k.mp4 \
     output/<slug>-reel-4k.mp4 \
     output/<slug>-cover-4k.jpg \
     0.60
   ```
