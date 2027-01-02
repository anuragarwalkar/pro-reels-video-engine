import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve(process.cwd(), 'public', 'media', 'pokeball');
fs.mkdirSync(OUT_DIR, { recursive: true });

// High-craft HDR HLG (bt2020nc / arib-std-b67) -> SDR BT.709 tone-mapping filter
// NOTE: desat=0 is essential in FFmpeg hable tonemap so reds stay vivid crimson (any positive desat washes out highlights!).
const HDR_TO_SDR_4K = [
  'zscale=t=linear:npl=100',
  'format=gbrpf32le',
  'zscale=p=bt709',
  'tonemap=tonemap=hable:desat=0',
  'zscale=t=bt709:m=bt709:r=tv',
  'scale=2160:3840:force_original_aspect_ratio=increase',
  'crop=2160:3840',
  'fps=30',
  'format=yuv420p',
].join(',');

// 4K SDR subclips — padded slightly (+0.45s tail) so Remotion overlapping transitions never run dry!
const CLIPS_4K = [
  // Beat 1: Hook ("Look at this!") — Clean untouched hero Poké Ball on stand, RGB pink backlit glow!
  { id: '01_hook_hero',      src: 'input/pokeball videos/IMG_6130.MOV', start: 0.0,  dur: 2.0 },
  // Beat 2: ("Our very own 3D-printed Poké Ball with a custom stand!") — Lifting off stand showing both!
  { id: '02_lift_reveal',    src: 'input/pokeball videos/IMG_6130.MOV', start: 2.8,  dur: 4.5 },
  // Beat 3a: ("आणि हो, हे दोन्ही आपण आपल्या 3D Printer वर print केलेत!") — Red shell on printer bed
  { id: '03a_printer_red',   src: 'input/pokemon/IMG_6106.MOV',         start: 0.4,  dur: 2.8 },
  // Beat 3b: Custom stand on printer bed
  { id: '03b_printer_stand', src: 'input/pokemon/IMG_6108.MOV',         start: 0.4,  dur: 2.8 },
  // Beat 6: ("वरचा red shell,") — Hand showing red top shell off printer
  { id: '06_part_red',       src: 'input/pokemon/IMG_6106.MOV',         start: 22.8, dur: 2.2 },
  // Beat 7: ("खालचा white part,") — White bottom shell on bed
  { id: '07_part_white',     src: 'input/pokemon/IMG_6105.MOV',         start: 0.5,  dur: 2.2 },
  // Beat 8: ("मधला black circle") — Black inner sphere/core held in hand
  { id: '08_part_black',     src: 'input/pokeball videos/IMG_6125.MOV', start: 18.2, dur: 2.2 },
  // Beat 9: ("आणि white button.") — Placing white button center shot (red on top!)
  { id: '09_part_button',    src: 'input/pokeball videos/IMG_6128.MOV', start: 13.5, dur: 2.2 },
  // Beat 10b: ("custom stand सुद्धा वेगळा print केलाय") — Painting emblem detail on stand
  { id: '10b_stand_detail',  src: 'input/pokeball videos/IMG_6124.MOV', start: 6.2,  dur: 2.2 },
  // Beat 10c: Clean finished stand emblem close-up
  { id: '10c_stand_emblem',  src: 'input/pokeball videos/IMG_6129.MOV', start: 3.3,  dur: 2.0 },
  // Beat 11a: ("आता सगळे parts print झालेत,") — Red shell & stand ready
  { id: '11a_parts_ready',   src: 'input/pokeball videos/IMG_6125.MOV', start: 10.2, dur: 2.6 },
  // Beat 11b: ("तर चला करूया याची assembly!") — Prepping glue on shell for assembly
  { id: '11b_prep_glue',     src: 'input/pokeball videos/IMG_6125.MOV', start: 27.3, dur: 3.0 },
  // Beat 12a: ("एकेक part व्यवस्थित fit करून घ्यायचा,") — Snapping white bottom onto black core
  { id: '12a_fit_white',     src: 'input/pokeball videos/IMG_6125.MOV', start: 37.8, dur: 2.2 },
  // Beat 12b: Snapping red top onto black core
  { id: '12b_fit_red',       src: 'input/pokeball videos/IMG_6127.MOV', start: 11.4, dur: 2.2 },
  // Beat 13: ("मधला button बसवायचा") — Pressing white button firmly in place (red on top!)
  { id: '13_press_button',   src: 'input/pokeball videos/IMG_6128.MOV', start: 14.3, dur: 2.2 },
  // Beat 14: ("आणि आपला Poké Ball is ready!") — Spinning finished Poké Ball in hand
  { id: '14_ball_ready',     src: 'input/pokeball videos/IMG_6131.MOV', start: 14.2, dur: 3.4 },
  // Beat 15: ("आता हा Poké Ball stand वर ठेवल्यावर त्याचा final look बघा!") — Placing ball onto stand hero!
  { id: '15_place_stand',    src: 'input/pokeball videos/IMG_6129.MOV', start: 11.2, dur: 4.9 },
  // Beat 16: ("एकदम भन्नाट दिसतोय ना?") — Untouched hero on stand, pink RGB glow!
  { id: '16_final_wow',      src: 'input/pokeball videos/IMG_6131.MOV', start: 7.4,  dur: 3.0 },
  // Beat 17: ("तुम्हालाही असा Poké Ball आणि custom stand हवा असेल... DM करा.") — 360° showcase spin
  { id: '17_showcase_cta',   src: 'input/pokeball videos/IMG_6131.MOV', start: 18.0, dur: 6.0 },
  // Beat 18: ("असेच भन्नाट 3D prints पाहण्यासाठी Follow करा!") — Lowering onto stand & glorious hero hold!
  { id: '18_outro_hero',     src: 'input/pokeball videos/IMG_6131.MOV', start: 33.0, dur: 6.6 },
];

// OctoPrint 3D Printer Timelapses — rotated upright (transpose=1), cropped clean of watermark, sped up to match cuts!
// Output as crisp 1080x1440 (3:4) cards to sit inside our sleek dark studio frame inside the IG safe zone.
const TIMELAPSES = [
  { id: 'tl_red',       src: 'input/pokeball_making/pokeball_top_20261129184227.mp4',           start: 2.0, end: 7.8,  outDur: 1.9 },
  { id: 'tl_white',     src: 'input/pokeball_making/pokemon_bottom_top_red_white_20261129102716.mp4', start: 1.8, end: 7.8, outDur: 1.8 },
  { id: 'tl_black',     src: 'input/pokeball_making/pokeboll_center_black_20261129134710.mp4',  start: 3.5, end: 15.2, outDur: 1.7 },
  { id: 'tl_button',    src: 'input/pokeball_making/pokeball_connector_white_20261129132722.mp4', start: 0.0, end: 2.0, outDur: 1.5 },
  { id: 'tl_stand',     src: 'input/pokeball_making/pokeball_stand_20261129230325.mp4',         start: 0.2, end: 4.1,  outDur: 3.2 },
];

console.log(`🎬 Extracting ${CLIPS_4K.length} HDR->SDR 4K 9:16 subclips...`);
for (const clip of CLIPS_4K) {
  const out = path.join(OUT_DIR, `${clip.id}.mp4`);
  const args = [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-ss', String(clip.start),
    '-i', clip.src,
    '-t', String(clip.dur),
    '-map', '0:v:0',
    '-an',
    '-vf', HDR_TO_SDR_4K,
    '-c:v', 'libx264',
    '-preset', 'veryfast',
    '-crf', '17',
    '-pix_fmt', 'yuv420p',
    '-color_primaries', 'bt709',
    '-color_trc', 'bt709',
    '-colorspace', 'bt709',
    '-movflags', '+faststart',
    out,
  ];
  execFileSync('ffmpeg', args, { stdio: 'inherit' });
  console.log(`  ✓ ${clip.id}.mp4 (${clip.start}s +${clip.dur}s)`);
}

const skipExtras = process.argv.includes('--only-4k');
if (skipExtras) {
  console.log('\n✅ Re-extracted all 20 HDR->SDR 4K clips with vivid desat=0 tone mapping!');
  process.exit(0);
}

console.log(`\n🖨️ Extracting ${TIMELAPSES.length} upright OctoPrint timelapses...`);
for (const tl of TIMELAPSES) {
  const out = path.join(OUT_DIR, `${tl.id}.mp4`);
  const rawDur = tl.end - tl.start;
  const speed = rawDur / tl.outDur;
  // transpose=1 rotates 90° CW -> bed horizontal at bottom!
  // Crop out top-left OctoPrint watermark (original 480x640 -> crop 420x560 starting x=58,y=65)
  const vf = [
    `setpts=PTS/${speed.toFixed(4)}`,
    'transpose=1',
    'crop=420:560:58:65',
    'hqdn3d=1.5:1.5:3:3',
    'scale=1080:1440:flags=lanczos',
    'unsharp=5:5:0.7:5:5:0.0',
    'eq=contrast=1.08:saturation=1.18',
    'fps=30',
    'format=yuv420p',
  ].join(',');
  const args = [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-ss', String(tl.start),
    '-t', String(rawDur),
    '-i', tl.src,
    '-an',
    '-vf', vf,
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '18',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    out,
  ];
  execFileSync('ffmpeg', args, { stdio: 'inherit' });
  console.log(`  ✓ ${tl.id}.mp4 (${speed.toFixed(1)}x speed -> ${tl.outDur}s)`);
}

// Convert hero bokeh photo IMG_6107.HEIC -> crisp JPG
execFileSync('magick', [
  'input/pokemon/IMG_6107.HEIC',
  '-auto-orient',
  '-resize', '2160x3840^',
  '-gravity', 'center',
  '-extent', '2160x3840',
  '-quality', '94',
  path.join(OUT_DIR, 'hero_photo.jpg'),
], { stdio: 'inherit' });
console.log('  ✓ hero_photo.jpg (2160x3840 crisp bokeh hero!)');

// Master ElevenLabs Marathi voiceover (48kHz stereo, clean broadcast presence)
execFileSync('ffmpeg', [
  '-y', '-hide_banner', '-loglevel', 'error',
  '-i', 'input/ElevenLabs_2027-01-02T12_38_35_My Own Anurag_ivc_s100_sim100_v4.mp3',
  '-af', 'highpass=f=75,equalizer=f=3200:t=q:w=1.2:g=2.2,acompressor=threshold=-20dB:ratio=2.8:attack=10:release=140,loudnorm=I=-15.5:TP=-1.2:LRA=7,aformat=sample_rates=48000:channel_layouts=stereo',
  path.join(OUT_DIR, 'pokeball-vo.wav'),
], { stdio: 'inherit' });
console.log('  ✓ pokeball-vo.wav (broadcast-polished Marathi VO)');

// Locate Pokémon BGM MP3 (NFD filename safe!)
const inputFiles = fs.readdirSync('input');
const bgmName = inputFiles.find((f) => f.includes('Indigo') && f.endsWith('.mp3'));
if (!bgmName) throw new Error('Pokémon BGM MP3 not found in input/');

// Sculpt Pokémon theme song: gentle dip in voiceover mid-band (1.6k–3.2kHz) so Marathi VO cuts right through clearly!
// Trim to 53.5s with clean musical fade-out at the end.
execFileSync('ffmpeg', [
  '-y', '-hide_banner', '-loglevel', 'error',
  '-i', path.join('input', bgmName),
  '-t', '53.5',
  '-af', 'equalizer=f=2200:t=q:w=1.1:g=-5.5,equalizer=f=1100:t=q:w=1.4:g=-3.0,loudnorm=I=-16.0:TP=-1.5:LRA=8,afade=t=in:st=0:d=0.18,afade=t=out:st=52.1:d=1.4,aformat=sample_rates=48000:channel_layouts=stereo',
  path.join(OUT_DIR, 'pokeball-bgm.wav'),
], { stdio: 'inherit' });
console.log('  ✓ pokeball-bgm.wav (EQ-sculpted Pokémon Indigo League theme, 53.5s)');

console.log('\n✅ All Poké Ball reel assets extracted and ready in public/media/pokeball/!');
