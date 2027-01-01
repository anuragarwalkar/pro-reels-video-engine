import { z } from 'zod';

export const TransitionTypeSchema = z.enum([
  'none',
  'crossfade',
  'whip-left',
  'whip-right',
  'zoom-burst',
  'slide-up',
  'slide-left',
  'flash-white',
  'flash-black',
  'light-leak',
  'glitch-rgb',
  'iris-circle',
]);

export const ColorGradePresetSchema = z.enum([
  'none',
  'cinematic',
  'teal-orange',
  'moody-dark',
  'crisp-editorial',
  'vintage-35mm',
  'vibrant-pop',
]);

export const TypographyPresetSchema = z.enum([
  'bold-viral',
  'editorial-luxury',
  'minimal-clean',
  'neon-hype',
  'documentary',
]);

export const TextAnimationSchema = z.enum([
  'pop-spring',
  'slide-up',
  'slam-zoom',
  'typewriter',
  'blur-reveal',
  'kinetic-words',
]);

export const TextOverlayPositionSchema = z.enum([
  'top-safe',
  'upper-third',
  'center',
  'lower-third',
  'bottom-safe',
]);

export const CameraMotionSchema = z.enum([
  'static',
  'push-in',
  'pull-out',
  'punch-in',
  'drift-left',
  'drift-right',
  'handheld-subtle',
]);

export const SfxTriggerSchema = z.enum([
  'none',
  'whoosh',
  'impact',
  'pop',
  'flash',
  'riser',
  'chime',
]);

export const ClipSchema = z.object({
  id: z.string(),
  src: z.string().describe('Path relative to public/ (e.g. media/clip1.mp4) or URL'),
  mediaType: z.enum(['video', 'image']).default('video'),
  durationInSeconds: z.number().positive(),
  startFromSeconds: z.number().min(0).default(0),
  playbackRate: z.number().positive().max(4).default(1),
  volume: z.number().min(0).max(2).default(1),
  cameraMotion: CameraMotionSchema.default('push-in'),
  focusX: z.number().min(0).max(100).default(50),
  focusY: z.number().min(0).max(100).default(50),
  transitionOut: TransitionTypeSchema.default('whip-left'),
  transitionDurationSeconds: z.number().min(0).max(1.5).default(0.35),
  sfxOnCut: SfxTriggerSchema.default('whoosh'),
  speedRampPeak: z.boolean().default(false),
  colorGradeOverride: ColorGradePresetSchema.optional(),
});

export const TextOverlaySchema = z.object({
  id: z.string(),
  kind: z.enum(['hook', 'headline', 'lower-third', 'callout', 'stat', 'cta']).default('headline'),
  text: z.string(),
  subtext: z.string().optional(),
  startSeconds: z.number().min(0),
  durationSeconds: z.number().positive(),
  position: TextOverlayPositionSchema.default('center'),
  animation: TextAnimationSchema.default('pop-spring'),
  accentColor: z.string().default('#FF3B5C'),
  sfx: SfxTriggerSchema.default('none'),
  emphasisWords: z.array(z.string()).default([]),
});

export const CaptionCueSchema = z.object({
  startSeconds: z.number().min(0),
  endSeconds: z.number().positive(),
  text: z.string(),
  highlightWord: z.string().optional(),
});

export const AudioTrackSchema = z.object({
  src: z.string(),
  volume: z.number().min(0).max(1.5).default(0.32),
  startFromSeconds: z.number().min(0).default(0),
  duckDuringSpeech: z.boolean().default(true),
  fadeInSeconds: z.number().min(0).default(0.4),
  fadeOutSeconds: z.number().min(0).default(0.8),
});

export const ReelBlueprintSchema = z.object({
  title: z.string().default('Untitled Pro Reel'),
  fps: z.number().int().min(24).max(60).default(30),
  colorGrade: ColorGradePresetSchema.default('cinematic'),
  typography: TypographyPresetSchema.default('bold-viral'),
  accentColor: z.string().default('#FF3B5C'),
  showFilmGrain: z.boolean().default(true),
  grainOpacity: z.number().min(0).max(0.25).default(0.06),
  vignetteIntensity: z.number().min(0).max(1).default(0.38),
  showProgressBar: z.boolean().default(true),
  showSafeZones: z.boolean().default(false),
  showCinematicBars: z.boolean().default(false),
  enableSfx: z.boolean().default(true),
  sfxVolume: z.number().min(0).max(1).default(0.45),
  music: AudioTrackSchema.optional(),
  clips: z.array(ClipSchema).min(1),
  overlays: z.array(TextOverlaySchema).default([]),
  captions: z.array(CaptionCueSchema).default([]),
  watermark: z.string().optional(),
});

export type TransitionType = z.infer<typeof TransitionTypeSchema>;
export type ColorGradePreset = z.infer<typeof ColorGradePresetSchema>;
export type TypographyPreset = z.infer<typeof TypographyPresetSchema>;
export type TextAnimation = z.infer<typeof TextAnimationSchema>;
export type TextOverlayPosition = z.infer<typeof TextOverlayPositionSchema>;
export type CameraMotion = z.infer<typeof CameraMotionSchema>;
export type SfxTrigger = z.infer<typeof SfxTriggerSchema>;
export type ClipConfig = z.infer<typeof ClipSchema>;
export type TextOverlayConfig = z.infer<typeof TextOverlaySchema>;
export type CaptionCue = z.infer<typeof CaptionCueSchema>;
export type AudioTrackConfig = z.infer<typeof AudioTrackSchema>;
export type ReelBlueprint = z.infer<typeof ReelBlueprintSchema>;
