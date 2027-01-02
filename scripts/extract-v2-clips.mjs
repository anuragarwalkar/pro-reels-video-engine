import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve(process.cwd(), 'public', 'media', 'xiaomi');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Upgraded v2 shots from input/more videos + fixed in-hand matte black shot from IMG_6014
// Shots marked keepAudio=true preserve clean filtered natural diegetic sound (trimmer buzz, box slide, water wash).
const V2_SHOTS = [
  // Real person trimming hook (with real trimmer buzz audio!)
  { id: 'v2_01_hook_trim',      src: 'input/more videos/IMG_6975.MOV', start: 16.5,  dur: 3.6, keepAudio: true,  audioFilter: 'highpass=f=120,lowpass=f=6500,volume=2.2,alimiter=limit=0.85' },
  // Box hero moved to second half of hook
  { id: 'v2_02_box_hero',       src: 'input/IMG_6013.MOV',             start: 0.4,   dur: 3.5, keepAudio: true,  audioFilter: 'highpass=f=180,lowpass=f=5500,volume=1.6,alimiter=limit=0.8' },
  // Unboxing with natural cardboard slide ASMR audio
  { id: 'v2_03_unbox_open',     src: 'input/IMG_6014.MOV',             start: 78.2,  dur: 2.0, keepAudio: true,  audioFilter: 'highpass=f=180,lowpass=f=6000,volume=1.8,alimiter=limit=0.8' },
  // Fixed matte black shot — 100% IN THE HAND (never laid down!)
  { id: 'v2_09_matte_inhand',   src: 'input/IMG_6014.MOV',             start: 268.5, dur: 3.5, keepAudio: false },
  // Real blade washing under running tap water (with gentle water audio!)
  { id: 'v2_16b_blade_wash',    src: 'input/more videos/IMG_6976.MOV', start: 17.0,  dur: 3.1, keepAudio: true,  audioFilter: 'highpass=f=220,lowpass=f=6000,volume=1.4,alimiter=limit=0.75' },
  // Real person live trimming demo (with real trimmer buzz audio!)
  { id: 'v2_18_live_trim',      src: 'input/more videos/IMG_6975.MOV', start: 36.0,  dur: 4.5, keepAudio: true,  audioFilter: 'highpass=f=120,lowpass=f=6500,volume=2.2,alimiter=limit=0.85' },
  // Crisp close-up of power button on trimmer
  { id: 'v2_19_power_btn',      src: 'input/more videos/IMG_6974.MOV', start: 32.0,  dur: 4.1, keepAudio: false },
  // Real person checking freshly trimmed clean beard for Verdict!
  { id: 'v2_20_result_check',   src: 'input/more videos/IMG_6975.MOV', start: 139.5, dur: 5.1, keepAudio: false },
  // Sleek in-hand matte black hero turn for Outro CTA
  { id: 'v2_21_hero_outro',     src: 'input/IMG_6014.MOV',             start: 277.0, dur: 4.9, keepAudio: false },
];

console.log(`🎬 Extracting ${V2_SHOTS.length} upgraded v2 4K 9:16 subclips...`);

for (const shot of V2_SHOTS) {
  const out = path.join(OUT_DIR, `${shot.id}.mp4`);
  const args = [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-ss', String(shot.start),
    '-i', shot.src,
    '-t', String(shot.dur),
    '-map', '0:v:0',
  ];

  if (shot.keepAudio) {
    args.push('-map', '0:a:0', '-af', `${shot.audioFilter},aformat=sample_rates=48000:channel_layouts=stereo`, '-c:a', 'aac', '-b:a', '192k');
  } else {
    args.push('-an');
  }

  args.push(
    '-vf', 'scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,fps=30',
    '-c:v', 'libx264',
    '-preset', 'veryfast',
    '-crf', '18',
    '-pix_fmt', 'yuv420p',
    '-color_primaries', 'bt709',
    '-color_trc', 'bt709',
    '-colorspace', 'bt709',
    '-movflags', '+faststart',
    out
  );

  execFileSync('ffmpeg', args, { stdio: 'inherit' });
  console.log(`  ✓ ${shot.id}.mp4 (${shot.start}s +${shot.dur}s${shot.keepAudio ? ' • natural audio' : ''})`);
}

// Convert the best Xiaomi Beard Trimmer 2 photo (63% glowing LED display + IPX7 box!) to crisp JPG
execFileSync(
  'magick',
  ['input/more videos/IMG_0999.HEIC', '-auto-orient', '-resize', '1600x', '-quality', '94', path.join(OUT_DIR, 'trimmer2_hero.jpg')],
  { stdio: 'inherit' }
);
console.log('  ✓ trimmer2_hero.jpg (Real Xiaomi Beard Trimmer 2 with 63% LED display!)');

// Also convert IMG_0998.HEIC just in case for studio reference
execFileSync(
  'magick',
  ['input/more videos/IMG_0998.HEIC', '-auto-orient', '-resize', '1600x', '-quality', '92', path.join(OUT_DIR, 'trimmer2_alt.jpg')],
  { stdio: 'inherit' }
);
console.log('  ✓ trimmer2_alt.jpg');

console.log('\n✅ All v2 upgraded clips & Trimmer 2 photos ready!');
