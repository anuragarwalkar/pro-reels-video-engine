import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SFX_DIR = path.resolve(process.cwd(), 'public', 'sfx');
fs.mkdirSync(SFX_DIR, { recursive: true });

function runFfmpeg(args, label) {
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], {
    stdio: 'inherit',
  });
  console.log(`  ✓ ${label}`);
}

console.log('🔊 Synthesizing studio transition SFX (48kHz stereo WAV)...');

// 1. Whoosh — filtered pink noise sweep for whip pans & zooms
runFfmpeg(
  [
    '-f', 'lavfi', '-i', 'anoisesrc=color=pink:duration=0.45:sample_rate=48000',
    '-af',
    "bandpass=f=900:width_type=h:w=1600,afade=t=in:st=0:d=0.14,afade=t=out:st=0.2:d=0.25,aecho=0.6:0.4:35:0.2,volume=1.35,aformat=channel_layouts=stereo",
    path.join(SFX_DIR, 'whoosh.wav'),
  ],
  'sfx/whoosh.wav'
);

// 2. Impact — cinematic sub-bass drop + tight transient hit for hooks & big cuts
runFfmpeg(
  [
    '-f', 'lavfi', '-i', "aevalsrc=sin(2*PI*(120-95*t)*t)*exp(-4.5*t)+0.25*sin(2*PI*240*t)*exp(-18*t):d=0.65:s=48000",
    '-af', 'lowpass=f=600,volume=0.85,afade=t=out:st=0.42:d=0.23,aformat=channel_layouts=stereo',
    path.join(SFX_DIR, 'impact.wav'),
  ],
  'sfx/impact.wav'
);

// 3. Pop — snappy UI/text reveal pop
runFfmpeg(
  [
    '-f', 'lavfi', '-i', "aevalsrc=sin(2*PI*(320+700*exp(-30*t))*t)*exp(-24*t):d=0.18:s=48000",
    '-af', 'volume=0.75,aformat=channel_layouts=stereo',
    path.join(SFX_DIR, 'pop.wav'),
  ],
  'sfx/pop.wav'
);

// 4. Flash — bright camera shutter/light-leak shimmer
runFfmpeg(
  [
    '-f', 'lavfi', '-i', 'anoisesrc=color=white:duration=0.35:sample_rate=48000',
    '-af', 'highpass=f=2200,lowpass=f=9000,afade=t=in:st=0:d=0.02,afade=t=out:st=0.04:d=0.31,volume=0.55,aformat=channel_layouts=stereo',
    path.join(SFX_DIR, 'flash.wav'),
  ],
  'sfx/flash.wav'
);

// 5. Riser — short tension sweep before stats/reveals
runFfmpeg(
  [
    '-f', 'lavfi', '-i', 'anoisesrc=color=pink:duration=0.75:sample_rate=48000',
    '-af', 'highpass=f=450,lowpass=f=6500,afade=t=in:st=0:d=0.62,afade=t=out:st=0.66:d=0.09,volume=0.85,aformat=channel_layouts=stereo',
    path.join(SFX_DIR, 'riser.wav'),
  ],
  'sfx/riser.wav'
);

// 6. Chime — crisp harmonic end-card / CTA sting
runFfmpeg(
  [
    '-f', 'lavfi', '-i',
    "aevalsrc=0.45*sin(2*PI*587.33*t)*exp(-4.2*t)+0.35*sin(2*PI*880*t)*exp(-3.6*t)+0.25*sin(2*PI*1174.66*t)*exp(-3.2*t):d=0.9:s=48000",
    '-af', 'aecho=0.5:0.4:90:0.25,afade=t=out:st=0.6:d=0.3,volume=0.65,aformat=channel_layouts=stereo',
    path.join(SFX_DIR, 'chime.wav'),
  ],
  'sfx/chime.wav'
);

console.log('✅ Studio SFX library ready.');
