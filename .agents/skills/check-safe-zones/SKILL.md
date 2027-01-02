---
name: check-safe-zones
description: >-
  Renders draft verification stills with Instagram Reels safe-zone guides
  enabled across key timestamps and checks for UI overlap, caption wrapping, and
  color issues. Use when the user invokes /check-safe-zones before a 4K render.
---

# Check Safe Zones Shortcut (`/check-safe-zones`)

Safe-zone targets and color rules are defined in
[instagram-reel-editor playbook](../instagram-reel-editor/references/playbook.md).

## Steps

1. Identify the draft composition in `src/Root.tsx` (e.g., `<Name>ReelDraft` or
   `ProReelDraft`) and pick 4–6 key frame numbers (hook, mid-reel card/callout,
   hero reveal, CTA/outro).
2. Render draft stills with `showSafeZones: true`:

   ```bash
   npx remotion still <DraftCompId> scratch/safezone_check/f_<N>.png \
     --frame=<N> --props='{"showSafeZones":true}'
   ```

3. Visually inspect **every** rendered still and report:
   - Any pill, title, card, caption, or CTA touching the red Instagram danger
     zones (top `480px`, bottom `890px`, left `128px`, right `316px` at 4K).
   - Awkward caption line breaks (especially Devanagari/Marathi or hyphenated
     ranges).
   - Color/exposure issues (e.g., washed-out HDR clips) or text covering the
     main subject.
4. Suggest exact layout/coordinate fixes if any issue is spotted.
