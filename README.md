# Pro Reels Video Engine (4K 9:16)

A studio-grade local video engine built specifically for **Instagram Reels (9:16, up to 4K 2160×3840)** using **Remotion**, **FFmpeg 7.1**, **TypeScript**, and reusable agent skills.

## Agent Skills & Slash Shortcuts

This repository ships ready-to-use workspace skills under `.agents/skills/`. Type any shortcut below in your AI chat (or invoke naturally) to run the matching workflow:

| Slash Shortcut | Skill | What It Does | Example Prompt |
| :--- | :--- | :--- | :--- |
| **`/instagram-reel-editor`** | `.agents/skills/instagram-reel-editor/` | Full end-to-end reel workflow: inspect raw media → map script to cuts → HDR→SDR prep → build composition → safe-zone check → 4K render → `-14 LUFS` master | `/instagram-reel-editor Create a 4K 9:16 reel from input/ using this script and voiceover` |
| **`/edit`** | `.agents/skills/edit/` | Edit, re-cut, or refine an existing reel (swap clips, adjust captions, colors, ducking, transitions, or custom intro/outro animations) | `/edit Add a shutter transition and sparkle burst when the product lands` |
| **`/inspect-footage`** | `.agents/skills/inspect-footage/` | Probe all files in `input/`, flag HDR/rotation tags, detect VO pauses, and generate timestamped contact sheets | `/inspect-footage Review all videos and voiceover in input/` |
| **`/check-safe-zones`** | `.agents/skills/check-safe-zones/` | Render draft stills with Instagram safe-zone guides (`top >= 480px`, `bottom >= 890px`, `right >= 316px` at 4K) and spot overlap/wrapping/color issues | `/check-safe-zones Check framing and Marathi caption wrapping` |
| **`/render-4k`** | `.agents/skills/render-4k/` | Typecheck, render `2160×3840` 4K master, run `-14 LUFS` / `-1.0 dBTP` mastering pass, and export a 4K cover thumbnail | `/render-4k Export the final master and cover at 0.6s` |

## What's Included

- **4K 9:16 Master Output** (`2160×3840` @ 30fps or 60fps, H.264 High Profile, `yuv420p` BT.709, `+faststart`, `-14 LUFS` loudness mastered + auto-extracted cover thumbnail).
- **12 Pro Transitions** with zero black gaps: `whip-left`, `whip-right`, `zoom-burst`, `slide-up`, `slide-left`, `flash-white`, `flash-black`, `light-leak`, `glitch-rgb`, `iris-circle`, `crossfade`, `none`.
- **7 Camera Motions** so clips never feel static: `push-in`, `pull-out`, `punch-in`, `drift-left`, `drift-right`, `handheld-subtle`, `static` + optional `speedRampPeak`.
- **Kinetic Overlay Text & Multilingual Captions**: `hook`, `headline`, `lower-third`, `callout`, `stat`, `cta` with 6 animations and word-by-word highlight bars (supports Devanagari/Marathi via `NotoSansDevanagari` + `Montserrat` + `Inter`).
- **Instagram Safe Zone Guide**: toggleable visual overlay so no text is ever hidden behind IG buttons, captions, or headers.
- **7 Color Grade Presets**: `cinematic`, `teal-orange`, `moody-dark`, `crisp-editorial`, `vintage-35mm`, `vibrant-pop`, `none` + animated 35mm film grain & vignette.
- **Built-in Studio SFX Library** (6 synthesized 48kHz stereo WAVs: `whoosh`, `impact`, `pop`, `flash`, `riser`, `chime`) + smart music auto-ducking.
- **Reusable Skill Helpers**:
  - `.agents/skills/instagram-reel-editor/scripts/inspect-media.py` — ffprobe inventory, HDR/rotation detection, VO silence timestamps, parallel contact sheets.
  - `.agents/skills/instagram-reel-editor/scripts/master-4k.sh` — lossless video copy, `-14 LUFS` audio master, `+faststart`, 4K cover JPEG.
  - `.agents/skills/instagram-reel-editor/references/playbook.md` — production standards (HDR `desat=0` fix, safe zones, timelapse cards, audio EQ & ducking).
- **Visual Studio Editor** (`npm run studio`) and **One-Command Auto-Editor CLI** (`npm run auto-edit` / `npm run reel`).

## Prerequisites

- **Node.js 18+** (`npm install`)
- **FFmpeg** compiled with `libzimg` (`zscale`) and `tonemap` for HDR HLG/PQ → SDR BT.709 conversion (`brew install ffmpeg` on macOS)
- **Python 3** (standard library only for `inspect-media.py`)
- **ImageMagick** (`brew install imagemagick`) for `.HEIC` photo conversion (optional — falls back to `sips` on macOS)

## Quick Start

```bash
# 1. Check all installed tools
npm run doctor

# 2. Drop raw clips, voiceover (.mp3/.wav), and BGM into input/, then inspect
python3 .agents/skills/instagram-reel-editor/scripts/inspect-media.py --input input --out scratch/inspect

# 3. Open the live visual Studio editor to inspect/tweak compositions
npm run studio

# 4. Render a fast 540p draft preview
npm run render:draft

# 5. Render the master 4K 9:16 Instagram Reel (2160x3840)
npm run render:4k

# Or use the quick auto-editor CLI:
npm run auto-edit -- --title "My Viral Reel" --grade teal-orange --hook "3 TIPS THAT CHANGED EVERYTHING"
npm run render:4k
```

## Keeping Custom Reels Private (Git Hygiene)

This repo is structured so the **engine + skills** are shared while your **personal footage, custom compositions, and renders stay local** via `.gitignore`:

- Ignored automatically: `input/*`, `output/`, `scratch/`, `public/media/*` (except bundled samples), `scripts/extract-*.mjs`, `projects/*.json` (except `demo-reel.json`), bespoke `src/compositions/*.tsx` (except `ProReel.tsx`), and custom FX components (`*FX*.tsx`, `*Custom*.tsx`).

## Optional AI Captions & Beat Detection

If you want automatic word-level transcription (`faster-whisper`) or BPM beat detection (`librosa`):

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r python/requirements.txt

python3 python/transcribe.py input/voice.mp4 --out projects/captions.json
python3 python/beat_detect.py input/music.mp3 --out projects/beats.json
```

See [EDITOR_PLAYBOOK.md](EDITOR_PLAYBOOK.md) and [.agents/skills/instagram-reel-editor/references/playbook.md](.agents/skills/instagram-reel-editor/references/playbook.md) for senior-editor pacing, HDR tone-mapping, transition, typography, and safe-zone guidelines.
