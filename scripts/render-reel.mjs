import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PROFILES = {
  'reels-4k-30': { comp: 'ProReel4K', width: 2160, height: 3840, fps: 30, crf: '17', audioBitrate: '256k', preset: 'medium' },
  'reels-4k-60': { comp: 'ProReel4K', width: 2160, height: 3840, fps: 60, crf: '18', audioBitrate: '256k', preset: 'medium' },
  'reels-1080-60': { comp: 'ProReel1080', width: 1080, height: 1920, fps: 60, crf: '18', audioBitrate: '256k', preset: 'medium' },
  draft: { comp: 'ProReelDraft', width: 540, height: 960, fps: 30, crf: '26', audioBitrate: '128k', preset: 'veryfast' },
};

function parseArgs(argv) {
  const activePath = path.resolve(process.cwd(), 'projects', 'active-reel.json');
  const demoPath = path.resolve(process.cwd(), 'projects', 'demo-reel.json');
  const opts = {
    profile: 'reels-4k-30',
    project: fs.existsSync(activePath) ? activePath : demoPath,
    skipMaster: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === '--profile' && v) { opts.profile = v; i++; }
    else if (k === '--project' && v) { opts.project = path.resolve(v); i++; }
    else if (k === '--skip-master') { opts.skipMaster = true; }
  }
  return opts;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const profile = PROFILES[opts.profile];
  if (!profile) {
    console.error(`Unknown profile "${opts.profile}". Choose one of: ${Object.keys(PROFILES).join(', ')}`);
    process.exit(1);
  }
  if (!fs.existsSync(opts.project)) {
    console.error(`Project blueprint not found: ${opts.project}`);
    process.exit(1);
  }

  const blueprint = JSON.parse(fs.readFileSync(opts.project, 'utf8'));
  // Override fps to match selected profile
  blueprint.fps = profile.fps;

  const slug = (blueprint.title || 'reel')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'reel';

  const outputDir = path.resolve(process.cwd(), 'output');
  fs.mkdirSync(outputDir, { recursive: true });

  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const rawOut = path.join(outputDir, `${slug}-${opts.profile}-raw.mp4`);
  const finalOut = path.join(outputDir, `${slug}-${opts.profile}-${stamp}.mp4`);
  const coverOut = path.join(outputDir, `${slug}-${opts.profile}-${stamp}-cover.png`);
  const propsTmp = path.join(outputDir, `.props-${stamp}.json`);

  fs.writeFileSync(propsTmp, JSON.stringify(blueprint));

  console.log(`\n🚀 Rendering "${blueprint.title}"`);
  console.log(`   Profile : ${opts.profile} (${profile.width}×${profile.height} @ ${profile.fps}fps, 9:16)`);
  console.log(`   Project : ${path.relative(process.cwd(), opts.project)}`);

  try {
    execFileSync(
      'npx',
      [
        'remotion',
        'render',
        'src/index.ts',
        profile.comp,
        rawOut,
        `--props=${propsTmp}`,
        '--codec=h264',
        '--pixel-format=yuv420p',
        `--crf=${profile.crf}`,
        '--color-space=bt709',
        '--audio-codec=aac',
        `--audio-bitrate=${profile.audioBitrate}`,
      ],
      { stdio: 'inherit' }
    );

    if (opts.skipMaster) {
      fs.renameSync(rawOut, finalOut);
    } else {
      console.log('\n🎚️  Mastering for Instagram Reels (-14 LUFS loudness, faststart, BT.709)...');
      execFileSync(
        'ffmpeg',
        [
          '-y', '-hide_banner', '-loglevel', 'error',
          '-i', rawOut,
          '-c:v', 'copy',
          '-af', 'loudnorm=I=-14:TP=-1.0:LRA=11',
          '-c:a', 'aac',
          '-b:a', profile.audioBitrate,
          '-ar', '48000',
          '-movflags', '+faststart',
          finalOut,
        ],
        { stdio: 'inherit' }
      );
      fs.rmSync(rawOut, { force: true });
    }

    // Extract sharp cover frame thumbnail (~0.8s into the hook)
    execFileSync(
      'ffmpeg',
      [
        '-y', '-hide_banner', '-loglevel', 'error',
        '-ss', '0.8',
        '-i', finalOut,
        '-frames:v', '1',
        coverOut,
      ],
      { stdio: 'inherit' }
    );

    // Report output specs
    const probe = JSON.parse(
      execFileSync(
        'ffprobe',
        ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', finalOut],
        { encoding: 'utf8' }
      )
    );
    const vStream = (probe.streams || []).find((s) => s.codec_type === 'video') || {};
    const sizeMb = (Number(probe.format?.size || 0) / (1024 * 1024)).toFixed(2);
    const dur = Number(probe.format?.duration || 0).toFixed(2);

    console.log('\n✅ EXPORT COMPLETE');
    console.log(`   Video : ${finalOut}`);
    console.log(`   Specs : ${vStream.width}×${vStream.height} • ${vStream.r_frame_rate} fps • ${vStream.codec_name} (${vStream.pix_fmt})`);
    console.log(`   Stats : ${dur}s • ${sizeMb} MB`);
    console.log(`   Cover : ${coverOut}\n`);
  } finally {
    fs.rmSync(propsTmp, { force: true });
  }
}

main();
