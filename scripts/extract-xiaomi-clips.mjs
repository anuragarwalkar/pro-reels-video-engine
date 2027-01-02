import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve(process.cwd(), 'public', 'media', 'xiaomi');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Exact golden shot selections mapped to the 63.01s Marathi voiceover.
// Extra +0.6s padding is added to every clip for seamless overlapping transitions.
const SHOTS = [
  { id: '01_box_hero',        src: 'input/IMG_6013.MOV', start: 0.4,   dur: 3.6 },
  { id: '02_trimmer_reveal',  src: 'input/IMG_6014.MOV', start: 124.2, dur: 3.5 },
  { id: '03_unbox_open',      src: 'input/IMG_6014.MOV', start: 78.2,  dur: 2.0 },
  { id: '04_combs',           src: 'input/IMG_6014.MOV', start: 109.0, dur: 1.8 },
  { id: '05_typec_cable',     src: 'input/IMG_6014.MOV', start: 99.2,  dur: 1.8 },
  { id: '06_brush',           src: 'input/IMG_6014.MOV', start: 115.6, dur: 1.8 },
  { id: '07_manual',          src: 'input/IMG_6014.MOV', start: 225.2, dur: 1.8 },
  { id: '08_pouch_reveal',    src: 'input/IMG_6014.MOV', start: 300.0, dur: 2.0 },
  { id: '09_matte_black',     src: 'input/IMG_6014.MOV', start: 258.2, dur: 3.4 },
  { id: '10_grip_weight',     src: 'input/IMG_6014.MOV', start: 271.5, dur: 3.6 },
  { id: '11_comb_closeup',    src: 'input/IMG_6014.MOV', start: 128.8, dur: 3.5 },
  { id: '12_length_dial',     src: 'input/IMG_6014.MOV', start: 135.2, dur: 3.9 },
  { id: '13_led_indicator',   src: 'input/IMG_6014.MOV', start: 153.8, dur: 3.9 },
  { id: '14_typec_port',      src: 'input/IMG_6014.MOV', start: 169.2, dur: 3.5 },
  { id: '15_charging_hold',   src: 'input/IMG_6014.MOV', start: 171.8, dur: 3.1 },
  { id: '16_base_not_wp',     src: 'input/IMG_6014.MOV', start: 198.0, dur: 5.4 },
  { id: '17_flatlay_bg',      src: 'input/IMG_6014.MOV', start: 288.2, dur: 9.3 },
  { id: '18_inhand_demo',     src: 'input/IMG_6014.MOV', start: 265.2, dur: 4.5 },
  { id: '19_power_button',    src: 'input/IMG_6014.MOV', start: 145.0, dur: 4.2 },
  { id: '20_hero_verdict',    src: 'input/IMG_6014.MOV', start: 280.2, dur: 5.1 },
  { id: '21_pouch_outro',     src: 'input/IMG_6014.MOV', start: 337.2, dur: 4.8 },
];

console.log(`✂️  Extracting ${SHOTS.length} frame-accurate 4K 9:16 subclips from raw MOV footage...`);

for (const shot of SHOTS) {
  const out = path.join(OUT_DIR, `${shot.id}.mp4`);
  execFileSync(
    'ffmpeg',
    [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-hwaccel', 'videotoolbox',
      '-ss', String(shot.start),
      '-i', shot.src,
      '-t', String(shot.dur),
      '-map', '0:v:0',
      '-an',
      '-vf', 'scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,fps=30',
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-crf', '18',
      '-pix_fmt', 'yuv420p',
      '-color_primaries', 'bt709',
      '-color_trc', 'bt709',
      '-colorspace', 'bt709',
      '-movflags', '+faststart',
      out,
    ],
    { stdio: 'inherit' }
  );
  console.log(`  ✓ ${shot.id}.mp4 (${shot.start}s +${shot.dur}s)`);
}

// Polish the Marathi voiceover: subtle highpass + presence boost + loudnorm -14 LUFS
const voIn = 'input/ElevenLabs_2027-01-01T12_58_42_My Own Anurag_ivc_s100_sim100_v4.mp3';
const voOut = path.join(OUT_DIR, 'marathi-vo.wav');
execFileSync(
  'ffmpeg',
  [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-i', voIn,
    '-af',
    'highpass=f=80,acompressor=threshold=-20dB:ratio=2.8:attack=10:release=140,loudnorm=I=-14:TP=-1.0:LRA=8,aformat=sample_rates=48000:channel_layouts=stereo',
    voOut,
  ],
  { stdio: 'inherit' }
);
console.log('  ✓ marathi-vo.wav (48kHz stereo, mastered to -14 LUFS)');

// Synthesize a subtle, warm modern tech-review background music bed (64s, soft low pulse + ambient chord pad)
const bedOut = path.join(OUT_DIR, 'tech-bed.wav');
execFileSync(
  'ffmpeg',
  [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-f', 'lavfi',
    '-i',
    "aevalsrc=exprs='0.22*sin(2*PI*(55+40*exp(-24*mod(t\\,0.5)))*mod(t\\,0.5))*exp(-9*mod(t\\,0.5))+0.08*sin(2*PI*164.81*t)*(0.55+0.45*sin(2*PI*0.25*t))+0.06*sin(2*PI*220*t)*(0.5+0.5*sin(2*PI*0.5*t))+0.045*sin(2*PI*261.63*t)*(0.5+0.5*sin(2*PI*0.33*t))':d=64:s=48000",
    '-af',
    'lowpass=f=1800,aecho=0.45:0.35:320:0.25,afade=t=in:st=0:d=1.2,afade=t=out:st=61.5:d=2.5,alimiter=limit=0.85,aformat=channel_layouts=stereo',
    bedOut,
  ],
  { stdio: 'inherit' }
);
console.log('  ✓ tech-bed.wav (64s soft tech-review background bed)');

console.log('\n✅ All Xiaomi Beard Trimmer 2C 4K assets extracted cleanly!');
