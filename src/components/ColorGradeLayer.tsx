import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLOR_GRADES } from '../presets/colorGrades';
import type { ColorGradePreset } from '../schema';

interface ColorGradeLayerProps {
  preset: ColorGradePreset;
  showFilmGrain: boolean;
  grainOpacity: number;
  vignetteIntensity: number;
  showCinematicBars: boolean;
}

export const ColorGradeLayer: React.FC<ColorGradeLayerProps> = ({
  preset,
  showFilmGrain,
  grainOpacity,
  vignetteIntensity,
  showCinematicBars,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const grade = COLOR_GRADES[preset];

  // Subtle shifting seed so film grain feels alive like 35mm celluloid
  const grainSeed = Math.floor(frame / 2) % 120;
  const barHeight = height * 0.065;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 20 }}>
      {/* Split-tone color wash */}
      {grade.tintOpacity > 0 && (
        <AbsoluteFill
          style={{
            background: grade.tintOverlay,
            mixBlendMode: grade.tintBlendMode,
            opacity: grade.tintOpacity,
          }}
        />
      )}

      {/* Subtle top/bottom highlight & shadow sculpting */}
      {grade.shadowTint !== 'transparent' && (
        <AbsoluteFill
          style={{
            background: `linear-gradient(180deg, ${grade.highlightColor} 0%, transparent 32%, transparent 65%, ${grade.shadowTint} 100%)`,
          }}
        />
      )}

      {/* Radial vignette to anchor eye toward center */}
      {vignetteIntensity > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse at 50% 48%, transparent 48%, rgba(0, 0, 0, ${vignetteIntensity}) 100%)`,
          }}
        />
      )}

      {/* Procedural SVG film grain */}
      {showFilmGrain && grainOpacity > 0 && (
        <AbsoluteFill style={{ opacity: grainOpacity, mixBlendMode: 'overlay' }}>
          <svg width={width} height={height} xmlns="http://www.w3.org/2000/svg">
            <filter id={`grain-${grainSeed}`}>
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.82"
                numOctaves="2"
                seed={grainSeed}
                stitchTiles="stitch"
              />
              <feColorMatrix type="saturate" values="0" />
            </filter>
            <rect width="100%" height="100%" filter={`url(#grain-${grainSeed})`} />
          </svg>
        </AbsoluteFill>
      )}

      {/* Optional subtle cinematic letterbox mattes */}
      {showCinematicBars && (
        <>
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: barHeight,
              background: '#000',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: barHeight,
              background: '#000',
            }}
          />
        </>
      )}
    </AbsoluteFill>
  );
};
