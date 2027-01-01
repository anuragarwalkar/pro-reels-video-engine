import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const INPUT_DIR = path.resolve(process.cwd(), 'input');
const PUBLIC_MEDIA_DIR = path.resolve(process.cwd(), 'public', 'media');
const PROJECTS_DIR = path.resolve(process.cwd(), 'projects');

const VIDEO_EXTS = new Set(['.mp4', '.mov', '.mkv', '.webm', '.m4v']);
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const AUDIO_EXTS = new Set(['.mp3', '.wav', '.m4a', '.aac', '.ogg']);

// Senior-editor variety pools so consecutive clips never look repetitive
const CAMERA_MOTIONS = ['punch-in', 'push-in', 'drift-right', 'pull-out', 'drift-left', 'handheld-subtle'];
const TRANSITIONS = ['whip-left', 'zoom-burst', 'light-leak', 'whip-right', 'flash-white', 'glitch-rgb', 'slide-up'];
const SFX_ON_CUT = ['whoosh', 'impact', 'flash', 'whoosh', 'pop'];

function parseArgs(argv) {
  const opts = {
    title: 'Pro Edited Reel',
    grade: 'cinematic',
    typography: 'bold-viral',
    accent: '#FF3B5C',
    hook: 'WAIT UNTIL THE END',
    cta: 'FOLLOW FOR MORE',
    watermark: '',
    fps: 30,
    maxClipSeconds: 4.0,
    output: path.join(PROJECTS_DIR, 'active-reel.json'),
  };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === '--title' && v) { opts.title = v; i++; }
    else if (k === '--grade' && v) { opts.grade = v; i++; }
    else if (k === '--typography' && v) { opts.typography = v; i++; }
    else if (k === '--accent' && v) { opts.accent = v; i++; }
    else if (k === '--hook' && v) { opts.hook = v; i++; }
    else if (k === '--cta' && v) { opts.cta = v; i++; }
    else if (k === '--watermark' && v) { opts.watermark = v; i++; }
    else if (k === '--fps' && v) { opts.fps = Number(v); i++; }
    else if (k === '--max-clip' && v) { opts.maxClipSeconds = Number(v); i++; }
    else if (k === '--out' && v) { opts.output = path.resolve(v); i++; }
  }
  return opts;
}

function probeMedia(filePath) {
  try {
    const raw = execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', filePath],
      { encoding: 'utf8' }
    );
    const data = JSON.parse(raw);
    const duration = Number(data.format?.duration ?? 3.5);
    const videoStream = (data.streams || []).find((s) => s.codec_type === 'video');
    const audioStream = (data.streams || []).find((s) => s.codec_type === 'audio');
    return {
      duration: Number.isFinite(duration) && duration > 0 ? duration : 3.5,
      width: videoStream?.width ?? 1080,
      height: videoStream?.height ?? 1920,
      hasAudio: Boolean(audioStream),
    };
  } catch {
    return { duration: 3.5, width: 1080, height: 1920, hasAudio: false };
  }
}

function safeCopyToPublic(srcPath) {
  fs.mkdirSync(PUBLIC_MEDIA_DIR, { recursive: true });
  const base = path.basename(srcPath).replace(/[^a-zA-Z0-9._-]/g, '_');
  const dest = path.join(PUBLIC_MEDIA_DIR, `active_${base}`);
  fs.copyFileSync(srcPath, dest);
  return `media/active_${base}`;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  fs.mkdirSync(INPUT_DIR, { recursive: true });
  fs.mkdirSync(PROJECTS_DIR, { recursive: true });

  const entries = fs
    .readdirSync(INPUT_DIR)
    .filter((f) => !f.startsWith('.'))
    .sort();

  const mediaFiles = entries.filter((f) => {
    const ext = path.extname(f).toLowerCase();
    return VIDEO_EXTS.has(ext) || IMAGE_EXTS.has(ext);
  });

  const audioFiles = entries.filter((f) => AUDIO_EXTS.has(path.extname(f).toLowerCase()));

  if (mediaFiles.length === 0) {
    console.log('ℹ️  No raw clips found in input/. Falling back to projects/demo-reel.json.');
    console.log('   Drop your .mp4, .mov, .jpg, or .png files into input/ and re-run: npm run auto-edit');
    process.exit(0);
  }

  console.log(`🎬 Pro Auto-Editor found ${mediaFiles.length} visual file(s) and ${audioFiles.length} audio file(s).`);

  const clips = [];
  let estimatedCursor = 0;

  for (let i = 0; i < mediaFiles.length; i++) {
    const file = mediaFiles[i];
    const fullPath = path.join(INPUT_DIR, file);
    const ext = path.extname(file).toLowerCase();
    const isImage = IMAGE_EXTS.has(ext);
    const publicRel = safeCopyToPublic(fullPath);
    const meta = isImage ? { duration: 2.8, width: 1080, height: 1920, hasAudio: false } : probeMedia(fullPath);

    // Pacing rule: keep clips tight (2.2s–4.0s) for high Reels retention
    const targetDuration = isImage
      ? 2.8
      : Math.max(1.8, Math.min(opts.maxClipSeconds, meta.duration));

    const isLast = i === mediaFiles.length - 1;
    const transitionOut = isLast ? 'none' : TRANSITIONS[i % TRANSITIONS.length];
    const transitionDur = isLast ? 0 : 0.36;

    clips.push({
      id: `clip-${String(i + 1).padStart(2, '0')}`,
      src: publicRel,
      mediaType: isImage ? 'image' : 'video',
      durationInSeconds: Number(targetDuration.toFixed(2)),
      startFromSeconds: 0,
      playbackRate: 1,
      volume: meta.hasAudio ? 1 : 0,
      cameraMotion: CAMERA_MOTIONS[i % CAMERA_MOTIONS.length],
      focusX: 50,
      focusY: 50,
      transitionOut,
      transitionDurationSeconds: transitionDur,
      sfxOnCut: i === 0 ? 'impact' : SFX_ON_CUT[i % SFX_ON_CUT.length],
      speedRampPeak: i === 0 || i % 2 === 1,
    });

    estimatedCursor += targetDuration - transitionDur;
    console.log(
      `  ✓ Clip ${i + 1}: ${file} (${targetDuration.toFixed(2)}s, ${CAMERA_MOTIONS[i % CAMERA_MOTIONS.length]} → ${transitionOut})`
    );
  }

  const overlays = [
    {
      id: 'ov-hook',
      kind: 'hook',
      text: opts.hook,
      subtext: 'WATCH THIS',
      startSeconds: 0.08,
      durationSeconds: Math.min(2.4, estimatedCursor * 0.45),
      position: 'center',
      animation: 'slam-zoom',
      accentColor: opts.accent,
      sfx: 'impact',
      emphasisWords: opts.hook.split(' ').slice(-1),
    },
  ];

  if (estimatedCursor >= 5.5) {
    overlays.push({
      id: 'ov-cta',
      kind: 'cta',
      text: 'LIKE & SAVE THIS',
      subtext: opts.cta,
      startSeconds: Number(Math.max(2.6, estimatedCursor - 2.3).toFixed(2)),
      durationSeconds: 2.2,
      position: 'center',
      animation: 'kinetic-words',
      accentColor: opts.accent,
      sfx: 'chime',
      emphasisWords: ['SAVE'],
    });
  }

  let music;
  if (audioFiles.length > 0) {
    const musicRel = safeCopyToPublic(path.join(INPUT_DIR, audioFiles[0]));
    music = {
      src: musicRel,
      volume: 0.3,
      startFromSeconds: 0,
      duckDuringSpeech: true,
      fadeInSeconds: 0.35,
      fadeOutSeconds: 0.85,
    };
    console.log(`  🎵 Music bed attached: ${audioFiles[0]}`);
  }

  const blueprint = {
    title: opts.title,
    fps: opts.fps,
    colorGrade: opts.grade,
    typography: opts.typography,
    accentColor: opts.accent,
    showFilmGrain: true,
    grainOpacity: 0.055,
    vignetteIntensity: 0.38,
    showProgressBar: true,
    showSafeZones: false,
    showCinematicBars: false,
    enableSfx: true,
    sfxVolume: 0.45,
    ...(opts.watermark ? { watermark: opts.watermark } : {}),
    ...(music ? { music } : {}),
    clips,
    overlays,
    captions: [],
  };

  fs.writeFileSync(opts.output, JSON.stringify(blueprint, null, 2));
  console.log(`\n✅ Smart edit blueprint written to: ${path.relative(process.cwd(), opts.output)}`);
  console.log(`   Next: run "npm run studio" to tweak visually, or "npm run render:4k" to export 2160×3840.`);
}

main();
