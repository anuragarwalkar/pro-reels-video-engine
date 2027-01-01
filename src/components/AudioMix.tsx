import React from 'react';
import { Audio, Sequence, interpolate, staticFile, useVideoConfig } from 'remotion';
import type { AudioTrackConfig, SfxTrigger } from '../schema';

export const SFX_FILES: Record<Exclude<SfxTrigger, 'none'>, string> = {
  whoosh: 'sfx/whoosh.wav',
  impact: 'sfx/impact.wav',
  pop: 'sfx/pop.wav',
  flash: 'sfx/flash.wav',
  riser: 'sfx/riser.wav',
  chime: 'sfx/chime.wav',
};

interface SfxCue {
  id: string;
  sfx: SfxTrigger;
  frame: number;
  volume?: number;
}

interface AudioMixProps {
  music?: AudioTrackConfig;
  sfxCues: SfxCue[];
  enableSfx: boolean;
  sfxVolume: number;
  speechWindows: Array<{ startFrame: number; endFrame: number }>;
}

/**
 * Senior-editor audio bus: background music with smooth fade-in/out + smart auto-ducking
 * during caption/speech windows, plus frame-accurate SFX cues on cuts and text reveals.
 */
export const AudioMix: React.FC<AudioMixProps> = ({
  music,
  sfxCues,
  enableSfx,
  sfxVolume,
  speechWindows,
}) => {
  const { fps, durationInFrames } = useVideoConfig();

  const resolveMusicVolume = (frame: number): number => {
    if (!music) return 0;

    const fadeInFrames = Math.max(1, Math.round(music.fadeInSeconds * fps));
    const fadeOutFrames = Math.max(1, Math.round(music.fadeOutSeconds * fps));

    const fadeIn = interpolate(frame, [0, fadeInFrames], [0, 1], { extrapolateRight: 'clamp' });
    const fadeOut = interpolate(
      frame,
      [Math.max(0, durationInFrames - fadeOutFrames), durationInFrames],
      [1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );

    let duckFactor = 1;
    if (music.duckDuringSpeech && speechWindows.length > 0) {
      const ramp = Math.round(0.2 * fps);
      for (const win of speechWindows) {
        if (frame >= win.startFrame - ramp && frame <= win.endFrame + ramp) {
          const dIn = interpolate(frame, [win.startFrame - ramp, win.startFrame], [1, 0.42], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const dOut = interpolate(frame, [win.endFrame, win.endFrame + ramp], [0.42, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const factor = frame < win.startFrame ? dIn : frame > win.endFrame ? dOut : 0.42;
          duckFactor = Math.min(duckFactor, factor);
        }
      }
    }

    return music.volume * fadeIn * fadeOut * duckFactor;
  };

  return (
    <>
      {music && (
        <Audio
          src={music.src.startsWith('http') ? music.src : staticFile(music.src)}
          startFrom={Math.round(music.startFromSeconds * fps)}
          volume={resolveMusicVolume}
          loop
        />
      )}

      {enableSfx &&
        sfxCues.map((cue) => {
          if (cue.sfx === 'none') return null;
          const file = SFX_FILES[cue.sfx];
          if (!file) return null;
          return (
            <Sequence key={cue.id} from={Math.max(0, Math.round(cue.frame))}>
              <Audio src={staticFile(file)} volume={(cue.volume ?? 1) * sfxVolume} />
            </Sequence>
          );
        })}
    </>
  );
};
