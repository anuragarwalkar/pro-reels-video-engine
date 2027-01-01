# Senior Video Editor Playbook — Instagram Reels (4K 9:16)

This engine encodes the craft rules used by senior short-form editors to maximize retention, polish, and visual impact.

## 1. The 3-Second Hook Rule
- Open immediately with motion (`cameraMotion: "punch-in"` + `speedRampPeak: true`) and a bold `kind: "hook"` overlay using `animation: "slam-zoom"` or `"kinetic-words"`.
- Trigger `sfx: "impact"` at `0.08s` to interrupt the scroll pattern.
- Never start with a slow fade from black.

## 2. Pacing & Visual Variety
- Keep most cuts between **1.8s and 3.5s**.
- Never repeat the same camera motion or transition twice in a row. Alternate:
  - `punch-in` → `whip-left` (with `whoosh`)
  - `push-in` → `zoom-burst` (with `impact`)
  - `drift-right` → `light-leak` (with `flash`)
  - `pull-out` → `glitch-rgb` or `flash-white`
- Lead transition SFX by ~2–3 frames (`-0.08s`) for a tighter editorial feel.

## 3. Instagram Reels 9:16 Safe Zones
Toggle `"showSafeZones": true` in Studio while designing. All text overlays and dynamic captions in this engine automatically stay clear of:
- **Top UI header / camera bar**: top `220px` (on 1080×1920 baseline; `440px` at 4K)
- **Bottom handle / caption / audio bar**: bottom `420px` (`840px` at 4K)
- **Right action icons (like/comment/share)**: right `150px` (`300px` at 4K)

## 4. Typography & Readability
- **Viral / High-Energy**: `bold-viral` or `neon-hype`
- **Luxury / Fashion / Travel**: `editorial-luxury`
- **Tech / SaaS / Minimal**: `minimal-clean`
- **Story / Breakdown**: `documentary`
- Highlight **only 1–2 power words** per overlay using `emphasisWords`.

## 5. Audio Mastering Standards
- Music auto-ducks to **42%** whenever captions/speech are active (`duckDuringSpeech: true`).
- Final FFmpeg mastering pass normalizes audio to **`-14 LUFS`**, **`-1.0 dBTP` true peak**, `48kHz` stereo AAC `256kbps`.

## 6. 4K Export Specifications
- **Master 4K 30fps**: `2160 × 3840`, H.264 High Profile, `yuv420p`, `bt709`, CRF 17, `+faststart`.
- **Master 4K 60fps**: `2160 × 3840`, 60fps, CRF 18 — ideal for sports, travel, and fast transitions.
- **Note on Instagram Upload**: Instagram compresses uploads above 1080p, **but uploading a razor-sharp 4K 9:16 master** preserves significantly more detail, cleaner gradients, and sharper text after Instagram's re-encoding (enable *"Upload at highest quality"* in IG settings).
