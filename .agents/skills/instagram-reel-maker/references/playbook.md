# Instagram Reels Production Playbook (4K 9:16)

Hard-won quality standards for producing razor-sharp, high-retention 9:16 Reels
in this repository.

## 1. Instagram Safe Zones (1080×1920 baseline, ×2 at 4K `2160×3840`)
Keep **all** titles, pills, timelapse cards, captions, and CTAs strictly inside:
- **Top**: `>= 240u` (`480px` at 4K) — clears Reels header / camera UI
- **Bottom**: `>= 445u` (`890px` at 4K) — clears handle / caption / audio bar
- **Left**: `>= 64u` (`128px` at 4K)
- **Right**: `>= 158u` (`316px` at 4K) — clears Like / Comment / Share icons

Always verify key frames with `showSafeZones: true` before the full 4K render.

## 2. HDR HLG/PQ → SDR BT.709 Color Mapping (Critical)
iPhone 4K `.MOV` clips are typically `bt2020nc / arib-std-b67 / yuv420p10le`.
Without proper tone mapping, reds turn muddy/brown. With FFmpeg `hable`, **any
positive `desat` value washes out highlights to near-grayscale**.

Use this exact filter chain for vibrant true-to-life SDR BT.709:
```text
zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,fps=30,format=yuv420p
```

Always check one extracted frame before encoding the full timeline.

## 3. Low-Res or Sideways Timelapses (e.g., OctoPrint)
- Check contact sheets for rotation (`transpose=1` rotates 90° CW).
- Crop out corner watermarks, lightly denoise & sharpen
  (`hqdn3d=1.5:1.5:3:3,unsharp=5:5:0.7:5:5:0.0`), and scale to `1080×1440` (3:4).
- Present inside a **rounded studio card** strictly inside the safe zone over a
  blurred, dimmed 4K background rather than stretching full-screen.

## 4. Typography & Multilingual Captions
- Load Devanagari/Marathi fonts cleanly with `@remotion/google-fonts/NotoSansDevanagari`
  paired with `Montserrat` (display) and `Inter` (body).
- Watch for awkward line breaks on ranges like `5–6` (prefer `5 ते 6` or a
  non-breaking hyphen `\u2011`).
- Keep highlight colors to **1–2 power words** per caption line.

## 5. Audio Mastering & Vocal Clarity
- **Voiceover**: `highpass=f=75`, gentle presence boost (`3.2kHz`), soft
  compression, `loudnorm=I=-15.5:TP=-1.2:LRA=7`, `48kHz` stereo.
- **Lyrical Background Music**: Dip vocal mid-band so narration stays crisp:
  `equalizer=f=2200:t=q:w=1.1:g=-5.5,equalizer=f=1100:t=q:w=1.4:g=-3.0`.
  Dynamically duck music to `~0.10–0.12` during speech, lift slightly in breath
  pauses (`~0.17`), and swell cleanly on the outro tail after speech ends.
- **Final Pass**: `-14 LUFS`, `-1.0 dBTP` true peak, `48kHz` stereo AAC `256kbps`,
  `+faststart` (handled by `scripts/master-4k.sh`).

## 6. Editing Pacing & Motion
- Open straight into motion with a strong hook (no slow fade from black).
- Keep most cuts between **1.2s and 3.5s**; alternate camera motions and
  transitions so no two adjacent cuts repeat.
- Lead transition SFX by ~2 frames (`-0.07s`) for tighter editorial feel.
- Leave ~0.4–0.5s tail padding on extracted subclips so overlapping transitions
  never run dry.
- Position outro CTAs and badges away from the hero subject (e.g., over clean
  negative space below the product).
