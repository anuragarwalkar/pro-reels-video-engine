# Pro Reels Video Engine (4K 9:16)

A studio-grade local video engine built specifically for **Instagram Reels (9:16, up to 4K 2160×3840)** using **Remotion**, **FFmpeg 7.1**, **TypeScript**, and senior-editor directorial blueprints.

## What's Included

- **4K 9:16 Master Output** (`2160×3840` @ 30fps or 60fps, H.264 `yuv420p` BT.709, `+faststart`, `-14 LUFS` loudness mastered + auto-extracted cover thumbnail).
- **12 Pro Transitions** with zero black gaps: `whip-left`, `whip-right`, `zoom-burst`, `slide-up`, `slide-left`, `flash-white`, `flash-black`, `light-leak`, `glitch-rgb`, `iris-circle`, `crossfade`, `none`.
- **7 Camera Motions** so clips never feel static: `push-in`, `pull-out`, `punch-in`, `drift-left`, `drift-right`, `handheld-subtle`, `static` + optional `speedRampPeak`.
- **Kinetic Overlay Text & Viral Captions**: `hook`, `headline`, `lower-third`, `callout`, `stat`, `cta` with 6 animations (`pop-spring`, `slide-up`, `slam-zoom`, `typewriter`, `blur-reveal`, `kinetic-words`) and word-by-word highlighted caption bars.
- **Instagram Safe Zone Guide**: toggleable visual overlay so no text is ever hidden behind IG buttons, captions, or headers.
- **7 Color Grade Presets**: `cinematic`, `teal-orange`, `moody-dark`, `crisp-editorial`, `vintage-35mm`, `vibrant-pop`, `none` + animated 35mm film grain & vignette.
- **Built-in Studio SFX Library** (6 synthesized 48kHz stereo WAVs: `whoosh`, `impact`, `pop`, `flash`, `riser`, `chime`) + smart music auto-ducking.
- **Visual Studio Editor** (`npm run studio`) with live schema controls for every transition, color grade, font preset, text overlay, and safe zone.
- **One-Command Auto-Editor CLI** (`npm run auto-edit` / `npm run reel`) that probes raw clips in `input/`, builds a paced edit blueprint, and exports 4K 9:16 to `output/`.

## Quick Start

```bash
# 1. Check all installed tools
npm run doctor

# 2. Open the live visual Studio editor to inspect/tweak the demo reel
npm run studio

# 3. Render a fast 540p draft preview
npm run render:draft

# 4. Render the master 4K 9:16 Instagram Reel (2160x3840)
npm run render:4k

# 5. Edit your own footage: drop .mp4/.mov/.jpg/.png + optional .mp3/.wav into input/, then:
npm run auto-edit -- --title "My Viral Reel" --grade teal-orange --hook "3 TIPS THAT CHANGED EVERYTHING"
npm run render:4k
```

## Optional AI Captions & Beat Detection

If you want automatic word-level transcription (`faster-whisper`) or BPM beat detection (`librosa`):

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r python/requirements.txt

python3 python/transcribe.py input/voice.mp4 --out projects/captions.json
python3 python/beat_detect.py input/music.mp3 --out projects/beats.json
```

See [EDITOR_PLAYBOOK.md](EDITOR_PLAYBOOK.md) for senior-editor pacing, transition, typography, and safe-zone guidelines.
