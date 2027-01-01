import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function check(label, fn) {
  try {
    const info = fn();
    console.log(`  ✓ ${label}: ${info}`);
    return true;
  } catch (err) {
    console.log(`  ✗ ${label}: ${err.message || 'missing'}`);
    return false;
  }
}

console.log('\n🩺 Pro Reels Video Engine — Tool Diagnostics\n');

check('Node.js', () => process.version);
check('FFmpeg', () => execFileSync('ffmpeg', ['-version'], { encoding: 'utf8' }).split('\n')[0]);
check('FFprobe', () => execFileSync('ffprobe', ['-version'], { encoding: 'utf8' }).split('\n')[0]);
check('ImageMagick', () => execFileSync('magick', ['-version'], { encoding: 'utf8' }).split('\n')[0]);
check('Google Chrome', () => {
  const p = '/Applications/Google Chrome.app';
  if (!fs.existsSync(p)) throw new Error('Not found at /Applications/Google Chrome.app');
  return p;
});
check('Remotion CLI', () => {
  const pkg = JSON.parse(fs.readFileSync(path.resolve('node_modules/remotion/package.json'), 'utf8'));
  return `v${pkg.version}`;
});
check('Studio SFX Library', () => {
  const dir = path.resolve('public/sfx');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.wav')) : [];
  if (files.length === 0) throw new Error('Run "npm run setup:sfx"');
  return `${files.length} WAV files ready`;
});
check('Sample Demo Media', () => {
  const dir = path.resolve('public/media');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.startsWith('sample-')) : [];
  if (files.length === 0) throw new Error('Run "npm run setup:samples"');
  return `${files.length} sample clips ready`;
});
check('Python 3', () => execFileSync('python3', ['--version'], { encoding: 'utf8' }).trim());
check('faster-whisper (optional AI captions)', () => {
  execFileSync('python3', ['-c', 'import faster_whisper'], { stdio: 'ignore' });
  return 'installed';
});
check('librosa (optional beat sync)', () => {
  execFileSync('python3', ['-c', 'import librosa'], { stdio: 'ignore' });
  return 'installed';
});

console.log('\n');
