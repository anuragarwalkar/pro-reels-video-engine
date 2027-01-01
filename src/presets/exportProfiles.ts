export interface ExportProfile {
  id: string;
  label: string;
  width: number;
  height: number;
  fps: number;
  crf: number;
  videoBitrate: string;
  audioBitrate: string;
  x264Preset: string;
  notes: string;
}

export const EXPORT_PROFILES: Record<string, ExportProfile> = {
  'reels-4k-30': {
    id: 'reels-4k-30',
    label: 'Instagram Reels 4K 30fps (9:16)',
    width: 2160,
    height: 3840,
    fps: 30,
    crf: 17,
    videoBitrate: '32M',
    audioBitrate: '256k',
    x264Preset: 'slow',
    notes: 'Master archive & ultra-crisp 4K upload. Clean yuv420p bt709 + -14 LUFS loudness.',
  },
  'reels-4k-60': {
    id: 'reels-4k-60',
    label: 'Instagram Reels 4K 60fps (9:16)',
    width: 2160,
    height: 3840,
    fps: 60,
    crf: 18,
    videoBitrate: '45M',
    audioBitrate: '256k',
    x264Preset: 'medium',
    notes: 'Ultra-smooth 60fps motion master for action, travel, and fast transitions.',
  },
  'reels-1080-60': {
    id: 'reels-1080-60',
    label: 'Instagram Reels 1080p 60fps (9:16)',
    width: 1080,
    height: 1920,
    fps: 60,
    crf: 18,
    videoBitrate: '18M',
    audioBitrate: '256k',
    x264Preset: 'slow',
    notes: 'Fast render matching Instagram native playback cap.',
  },
  draft: {
    id: 'draft',
    label: 'Fast Draft Preview 540p (9:16)',
    width: 540,
    height: 960,
    fps: 30,
    crf: 26,
    videoBitrate: '4M',
    audioBitrate: '128k',
    x264Preset: 'veryfast',
    notes: 'Quick review render to check pacing, cuts, and transitions in seconds.',
  },
};
