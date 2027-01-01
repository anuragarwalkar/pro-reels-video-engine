import React from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';

/**
 * Instagram Reels 9:16 Safe Zone Guide (calibrated for 1080x1920 & scaled to 4K 2160x3840).
 * Keep critical text, faces, and CTAs inside the green inner zone so they are never covered
 * by the Reels header, right-side action buttons, or bottom handle/caption/audio bar.
 */
export const SafeZones: React.FC<{ visible: boolean }> = ({ visible }) => {
  const { width, height } = useVideoConfig();
  if (!visible) return null;

  const u = width / 1080;
  // Standard Instagram Reels UI dead zones on 1080x1920:
  const topDead = 220 * u;
  const bottomDead = 420 * u;
  const rightDead = 150 * u;
  const leftMargin = 60 * u;

  const dangerStyle: React.CSSProperties = {
    position: 'absolute',
    background: 'rgba(255, 59, 92, 0.16)',
    border: `${Math.max(1, 2 * u)}px dashed rgba(255, 59, 92, 0.75)`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'rgba(255, 255, 255, 0.9)',
    fontFamily: 'system-ui, sans-serif',
    fontWeight: 700,
    fontSize: 24 * u,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    pointerEvents: 'none',
  };

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 90 }}>
      {/* Top header UI zone */}
      <div style={{ ...dangerStyle, top: 0, left: 0, right: 0, height: topDead }}>
        IG Top Header / Camera UI
      </div>

      {/* Bottom caption/handle/audio zone */}
      <div style={{ ...dangerStyle, bottom: 0, left: 0, right: 0, height: bottomDead }}>
        IG Handle / Caption / Audio Bar
      </div>

      {/* Right-side like/comment/share buttons */}
      <div
        style={{
          ...dangerStyle,
          top: topDead,
          bottom: bottomDead,
          right: 0,
          width: rightDead,
          writingMode: 'vertical-rl',
          textOrientation: 'mixed',
        }}
      >
        Like / Comment / Share
      </div>

      {/* Safe central action frame */}
      <div
        style={{
          position: 'absolute',
          top: topDead,
          bottom: bottomDead,
          left: leftMargin,
          right: rightDead,
          border: `${Math.max(2, 3 * u)}px solid rgba(52, 211, 153, 0.85)`,
          boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.35)',
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: 12 * u,
            left: 14 * u,
            background: 'rgba(16, 185, 129, 0.9)',
            color: '#062018',
            padding: `${4 * u}px ${12 * u}px`,
            borderRadius: 6 * u,
            fontSize: 18 * u,
            fontWeight: 800,
            fontFamily: 'system-ui, sans-serif',
            letterSpacing: '0.06em',
          }}
        >
          SAFE TEXT ZONE ({width}×{height})
        </span>
      </div>
    </AbsoluteFill>
  );
};
