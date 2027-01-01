import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const MEDIA_DIR = path.resolve(process.cwd(), 'public', 'media');
fs.mkdirSync(MEDIA_DIR, { recursive: true });
fs.mkdirSync(path.resolve(process.cwd(), 'input'), { recursive: true });
fs.mkdirSync(path.resolve(process.cwd(), 'output'), { recursive: true });

function runFfmpeg(args, label) {
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], {
    stdio: 'inherit',
  });
  console.log(`  ✓ ${label}`);
}

console.log('🎬 Generating 9:16 sample clips & beat track for demo reel...');

// Generate 4 dynamic, colorful 1080x1920 30fps motion clips using FFmpeg mandelbrot/life/gradients + geq
const scenes = [
  {
    name: 'sample-01.mp4',
    color1: '0x0f172a',
    color2: '0xff3b5c',
    hue: 't*42',
    freq: '0.015',
  },
  {
    name: 'sample-02.mp4',
    color1: '0x042f2e',
    color2: '0x00d4ff',
    hue: '160+t*36',
    freq: '0.022',
  },
  {
    name: 'sample-03.mp4',
    color1: '0x2d142c',
    color2: '0xffb800',
    hue: '280+t*50',
    freq: '0.018',
  },
  {
    name: 'sample-04.mp4',
    color1: '0x0b1026',
    color2: '0x8b5cf6',
    hue: '220+t*38',
    freq: '0.012',
  },
];

for (let i = 0; i < scenes.length; i++) {
  const s = scenes[i];
  const out = path.join(MEDIA_DIR, s.name);
  runFfmpeg(
    [
      '-f', 'lavfi',
      '-i', `testsrc2=size=1080x1920:rate=30:duration=3.6`,
      '-f', 'lavfi',
      '-i', `color=c=${s.color1}:s=1080x1920:r=30:d=3.6`,
      '-f', 'lavfi',
      '-i', `color=c=${s.color2}:s=1080x1920:r=30:d=3.6`,
      '-filter_complex',
      [
        `[0:v]gblur=sigma=32,hue=h=${s.hue}:s=1.45,eq=contrast=1.22:brightness=-0.12[tex]`,
        `[1:v][2:v]blend=all_expr='A*(1-Y/H)+B*(Y/H)'[grad]`,
        `[grad][tex]blend=all_mode=screen:all_opacity=0.62,vignette=PI/3.8[v]`,
      ].join(';'),
      '-map', '[v]',
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-crf', '20',
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      out,
    ],
    `media/${s.name}`
  );
}

// Generate an energetic 12.5-second 120 BPM electronic pulse beat track (48kHz stereo WAV)
const beatOut = path.join(MEDIA_DIR, 'demo-beat.wav');
runFfmpeg(
  [
    '-f', 'lavfi',
    '-i',
    "aevalsrc=exprs='0.42*sin(2*PI*(55+65*exp(-22*mod(t\\,0.5)))*mod(t\\,0.5))*exp(-7*mod(t\\,0.5))+0.14*sin(2*PI*220*t)*(0.5+0.5*sin(2*PI*1*t))+0.10*sin(2*PI*330*t)*(0.5+0.5*sin(2*PI*2*t))+0.07*sin(2*PI*440*t)*(0.5+0.5*sin(2*PI*0.5*t))':d=12.5:s=48000",
    '-af',
    'lowpass=f=3200,aecho=0.5:0.35:250:0.22,alimiter=limit=0.92,aformat=channel_layouts=stereo',
    beatOut,
  ],
  'media/demo-beat.wav'
);

console.log('✅ Sample clips & beat track generated.');
