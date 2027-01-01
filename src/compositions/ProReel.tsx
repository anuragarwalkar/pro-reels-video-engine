import React from 'react';
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { AudioMix } from '../components/AudioMix';
import { ColorGradeLayer } from '../components/ColorGradeLayer';
import { DynamicCaptionBar, TextOverlayItem } from '../components/KineticText';
import { ProgressBar } from '../components/ProgressBar';
import { SafeZones } from '../components/SafeZones';
import { getCameraTransform, getClipTransitionFX } from '../components/Transitions';
import { COLOR_GRADES } from '../presets/colorGrades';
import type { ClipConfig, ColorGradePreset, ReelBlueprint, TransitionType } from '../schema';

export interface ScheduledClip {
  clip: ClipConfig;
  startFrame: number;
  durationFrames: number;
  transitionIn: TransitionType;
  transitionInFrames: number;
  transitionOut: TransitionType;
  transitionOutFrames: number;
}

/**
 * Resolves exact overlapping frame ranges so every transition blends outgoing
 * and incoming clips with zero black gaps.
 */
export function buildTimeline(blueprint: ReelBlueprint): {
  scheduled: ScheduledClip[];
  totalFrames: number;
} {
  const fps = blueprint.fps;
  const scheduled: ScheduledClip[] = [];
  let cursor = 0;

  for (let i = 0; i < blueprint.clips.length; i++) {
    const clip = blueprint.clips[i];
    const nextClip = blueprint.clips[i + 1];
    const prevScheduled = scheduled[i - 1];

    const durationFrames = Math.max(12, Math.round(clip.durationInSeconds * fps));

    const transitionIn: TransitionType = prevScheduled ? prevScheduled.transitionOut : 'none';
    const transitionInFrames = prevScheduled ? prevScheduled.transitionOutFrames : 0;

    let transitionOut: TransitionType = nextClip ? clip.transitionOut : 'none';
    let transitionOutFrames =
      nextClip && transitionOut !== 'none'
        ? Math.round(clip.transitionDurationSeconds * fps)
        : 0;

    if (nextClip && transitionOutFrames > 0) {
      const nextDuration = Math.max(12, Math.round(nextClip.durationInSeconds * fps));
      transitionOutFrames = Math.min(
        transitionOutFrames,
        Math.floor(durationFrames * 0.4),
        Math.floor(nextDuration * 0.4)
      );
    } else {
      transitionOut = nextClip ? transitionOut : 'none';
      transitionOutFrames = 0;
    }

    scheduled.push({
      clip,
      startFrame: cursor,
      durationFrames,
      transitionIn,
      transitionInFrames,
      transitionOut,
      transitionOutFrames,
    });

    cursor += durationFrames - transitionOutFrames;
  }

  const totalFrames = scheduled.reduce(
    (maxEnd, item) => Math.max(maxEnd, item.startFrame + item.durationFrames),
    fps
  );

  return { scheduled, totalFrames };
}

interface ClipLayerProps {
  item: ScheduledClip;
  defaultColorGrade: ColorGradePreset;
}

const ClipLayer: React.FC<ClipLayerProps> = ({ item, defaultColorGrade }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { clip, durationFrames, transitionIn, transitionInFrames, transitionOut, transitionOutFrames } = item;

  const gradeKey = clip.colorGradeOverride ?? defaultColorGrade;
  const grade = COLOR_GRADES[gradeKey];

  const cameraStyle = getCameraTransform(
    clip.cameraMotion,
    frame,
    durationFrames,
    clip.speedRampPeak
  );

  const { containerStyle, overlayElement } = getClipTransitionFX(
    transitionIn,
    transitionInFrames,
    transitionOut,
    transitionOutFrames,
    frame,
    durationFrames
  );

  const mediaSrc = clip.src.startsWith('http') ? clip.src : staticFile(clip.src);
  const objectPosition = `${clip.focusX}% ${clip.focusY}%`;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', ...containerStyle }}>
      <AbsoluteFill style={{ ...cameraStyle, filter: grade.cssFilter !== 'none' ? grade.cssFilter : undefined }}>
        {clip.mediaType === 'image' ? (
          <Img
            src={mediaSrc}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition,
            }}
          />
        ) : (
          <OffthreadVideo
            src={mediaSrc}
            startFrom={Math.round(clip.startFromSeconds * fps)}
            playbackRate={clip.playbackRate}
            volume={clip.volume}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition,
            }}
          />
        )}
      </AbsoluteFill>
      {overlayElement}
    </AbsoluteFill>
  );
};

export const ProReel: React.FC<ReelBlueprint> = (blueprint) => {
  const { fps, width } = useVideoConfig();
  const u = width / 1080;
  const { scheduled } = buildTimeline(blueprint);

  // Build synchronized SFX cue list for cuts & text hits
  const sfxCues: Array<{ id: string; sfx: ClipConfig['sfxOnCut']; frame: number; volume?: number }> = [];

  for (let i = 0; i < scheduled.length; i++) {
    const item = scheduled[i];
    if (i > 0 && item.clip.sfxOnCut !== 'none') {
      // Trigger slightly before the cut for a tighter editorial feel (L-cut sound lead)
      sfxCues.push({
        id: `cut-${item.clip.id}`,
        sfx: item.clip.sfxOnCut,
        frame: Math.max(0, item.startFrame - Math.round(0.08 * fps)),
        volume: 0.9,
      });
    }
  }

  for (const overlay of blueprint.overlays) {
    if (overlay.sfx !== 'none') {
      sfxCues.push({
        id: `txt-${overlay.id}`,
        sfx: overlay.sfx,
        frame: Math.max(0, Math.round(overlay.startSeconds * fps)),
        volume: 0.72,
      });
    }
  }

  const speechWindows = blueprint.captions.map((cue) => ({
    startFrame: Math.round(cue.startSeconds * fps),
    endFrame: Math.round(cue.endSeconds * fps),
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: '#050507', overflow: 'hidden' }}>
      {/* Base Video & Photo Timeline with Overlapping Pro Transitions */}
      {scheduled.map((item) => (
        <Sequence
          key={item.clip.id}
          from={item.startFrame}
          durationInFrames={item.durationFrames}
          name={`Clip: ${item.clip.id}`}
        >
          <ClipLayer item={item} defaultColorGrade={blueprint.colorGrade} />
        </Sequence>
      ))}

      {/* Unified Color Grade, Vignette, Film Grain & Optional Letterbox */}
      <ColorGradeLayer
        preset={blueprint.colorGrade}
        showFilmGrain={blueprint.showFilmGrain}
        grainOpacity={blueprint.grainOpacity}
        vignetteIntensity={blueprint.vignetteIntensity}
        showCinematicBars={blueprint.showCinematicBars}
      />

      {/* Editorial Text Overlays (Hooks, Headlines, Lower Thirds, Callouts, Stats, CTAs) */}
      {blueprint.overlays.map((overlay) => {
        const from = Math.round(overlay.startSeconds * fps);
        const dur = Math.max(6, Math.round(overlay.durationSeconds * fps));
        return (
          <Sequence key={overlay.id} from={from} durationInFrames={dur} name={`Text: ${overlay.text}`}>
            <TextOverlayItem
              overlay={overlay}
              typography={blueprint.typography}
              globalAccent={blueprint.accentColor}
            />
          </Sequence>
        );
      })}

      {/* Word-level Viral Captions */}
      {blueprint.captions.map((cue, idx) => {
        const from = Math.round(cue.startSeconds * fps);
        const dur = Math.max(4, Math.round((cue.endSeconds - cue.startSeconds) * fps));
        return (
          <Sequence key={`cap-${idx}`} from={from} durationInFrames={dur} name={`Caption ${idx + 1}`}>
            <DynamicCaptionBar
              cue={cue}
              typography={blueprint.typography}
              accentColor={blueprint.accentColor}
            />
          </Sequence>
        );
      })}

      {/* Optional subtle handle watermark inside top-left safe zone */}
      {blueprint.watermark && (
        <div
          style={{
            position: 'absolute',
            top: 66 * u,
            left: 52 * u,
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: 24 * u,
            fontWeight: 700,
            color: 'rgba(255,255,255,0.72)',
            letterSpacing: '0.04em',
            textShadow: '0 2px 12px rgba(0,0,0,0.8)',
            zIndex: 65,
            pointerEvents: 'none',
          }}
        >
          {blueprint.watermark}
        </div>
      )}

      {/* Retention Progress Bar */}
      <ProgressBar accentColor={blueprint.accentColor} visible={blueprint.showProgressBar} />

      {/* Toggleable Instagram Reels 9:16 Safe Zone Guide */}
      <SafeZones visible={blueprint.showSafeZones} />

      {/* Audio Bus: Music with Auto-Ducking + Synchronized SFX */}
      <AudioMix
        music={blueprint.music}
        sfxCues={sfxCues}
        enableSfx={blueprint.enableSfx}
        sfxVolume={blueprint.sfxVolume}
        speechWindows={speechWindows}
      />
    </AbsoluteFill>
  );
};
