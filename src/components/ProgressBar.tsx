import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

interface ProgressBarProps {
  accentColor: string;
  visible: boolean;
}

/**
 * Sleek top retention progress bar used by top Reels creators to boost watch-through rate.
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({ accentColor, visible }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width } = useVideoConfig();

  if (!visible) return null;

  const u = width / 1080;
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));

  return (
    <div
      style={{
        position: 'absolute',
        top: 26 * u,
        left: 36 * u,
        right: 36 * u,
        height: 6 * u,
        borderRadius: 999,
        backgroundColor: 'rgba(255, 255, 255, 0.22)',
        overflow: 'hidden',
        zIndex: 60,
        boxShadow: '0 2px 10px rgba(0,0,0,0.4)',
      }}
    >
      <div
        style={{
          width: `${progress * 100}%`,
          height: '100%',
          borderRadius: 999,
          background: `linear-gradient(90deg, ${accentColor}, #ffffff)`,
          boxShadow: `0 0 ${14 * u}px ${accentColor}`,
        }}
      />
    </div>
  );
};
