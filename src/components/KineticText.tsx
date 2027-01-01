import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { TYPOGRAPHY_PRESETS } from '../presets/typography';
import type { CaptionCue, TextOverlayConfig, TextOverlayPosition, TypographyPreset } from '../schema';

function getPositionStyle(position: TextOverlayPosition, u: number): React.CSSProperties {
  // Respects Instagram Reels 9:16 safe zones (top >= 220u, bottom >= 420u, right >= 136u)
  const sidePadding = { paddingLeft: 96 * u, paddingRight: 136 * u };

  switch (position) {
    case 'top-safe':
      return { top: 240 * u, left: 0, right: 0, ...sidePadding, alignItems: 'center' };
    case 'upper-third':
      return { top: 430 * u, left: 0, right: 0, ...sidePadding, alignItems: 'center' };
    case 'center':
      return { top: 0, bottom: 160 * u, left: 0, right: 0, ...sidePadding, justifyContent: 'center', alignItems: 'center' };
    case 'lower-third':
      return { bottom: 520 * u, left: 0, right: 0, ...sidePadding, alignItems: 'flex-start' };
    case 'bottom-safe':
      return { bottom: 450 * u, left: 0, right: 0, ...sidePadding, alignItems: 'center' };
  }
}

function normalizeWord(word: string): string {
  return word.toLowerCase().replace(/[^a-z0-9]/g, '');
}

interface TextOverlayItemProps {
  overlay: TextOverlayConfig;
  typography: TypographyPreset;
  globalAccent: string;
}

export const TextOverlayItem: React.FC<TextOverlayItemProps> = ({
  overlay,
  typography,
  globalAccent,
}) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const u = width / 1080;
  const stylePreset = TYPOGRAPHY_PRESETS[typography];
  const accent = overlay.accentColor || globalAccent;

  const durationFrames = Math.max(1, Math.round(overlay.durationSeconds * fps));
  const exitFrames = Math.min(10, Math.floor(durationFrames * 0.25));
  const exitStart = durationFrames - exitFrames;

  const enterSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 165, mass: 0.7 },
  });

  const exitProgress =
    frame >= exitStart
      ? interpolate(frame, [exitStart, durationFrames], [0, 1], {
          easing: Easing.in(Easing.cubic),
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  let containerOpacity = 1 - exitProgress;
  let containerTransform = '';
  let containerFilter = '';

  switch (overlay.animation) {
    case 'pop-spring': {
      const s = interpolate(enterSpring, [0, 1], [0.65, 1]);
      const y = interpolate(enterSpring, [0, 1], [28 * u, 0]) - exitProgress * 22 * u;
      containerTransform = `translateY(${y}px) scale(${s})`;
      containerOpacity *= interpolate(frame, [0, 4], [0, 1], { extrapolateRight: 'clamp' });
      break;
    }
    case 'slide-up': {
      const y = interpolate(enterSpring, [0, 1], [95 * u, 0]) - exitProgress * 40 * u;
      containerTransform = `translateY(${y}px)`;
      containerOpacity *= interpolate(frame, [0, 6], [0, 1], { extrapolateRight: 'clamp' });
      break;
    }
    case 'slam-zoom': {
      const s = interpolate(enterSpring, [0, 1], [2.15, 1]) + exitProgress * 0.12;
      const blur = interpolate(enterSpring, [0, 1], [16 * u, 0]);
      containerTransform = `scale(${s})`;
      containerFilter = blur > 0.3 ? `blur(${blur}px)` : '';
      containerOpacity *= interpolate(frame, [0, 3], [0, 1], { extrapolateRight: 'clamp' });
      break;
    }
    case 'blur-reveal': {
      const blur = interpolate(frame, [0, 12], [18 * u, 0], { extrapolateRight: 'clamp' }) + exitProgress * 10 * u;
      const y = interpolate(enterSpring, [0, 1], [18 * u, 0]);
      containerTransform = `translateY(${y}px)`;
      containerFilter = `blur(${blur}px)`;
      containerOpacity *= interpolate(frame, [0, 10], [0, 1], { extrapolateRight: 'clamp' });
      break;
    }
    case 'typewriter':
    case 'kinetic-words':
    default: {
      const y = -exitProgress * 20 * u;
      containerTransform = `translateY(${y}px)`;
      break;
    }
  }

  const words = overlay.text.split(' ');
  const emphasisSet = new Set(overlay.emphasisWords.map(normalizeWord));

  const renderedText =
    overlay.animation === 'typewriter' ? (
      <span>
        {overlay.text.slice(
          0,
          Math.max(1, Math.floor(interpolate(frame, [0, Math.min(28, durationFrames * 0.55)], [0, overlay.text.length], { extrapolateRight: 'clamp' })))
        )}
        <span style={{ color: accent, opacity: frame % 16 < 8 ? 1 : 0 }}>|</span>
      </span>
    ) : overlay.animation === 'kinetic-words' ? (
      <span style={{ display: 'inline-flex', flexWrap: 'wrap', justifyContent: 'center', gap: `${14 * u}px` }}>
        {words.map((word, idx) => {
          const wordDelay = idx * 4;
          const wordSpring = spring({
            frame: Math.max(0, frame - wordDelay),
            fps,
            config: { damping: 12, stiffness: 200, mass: 0.6 },
          });
          const isEmph = emphasisSet.has(normalizeWord(word));
          return (
            <span
              key={`${word}-${idx}`}
              style={{
                display: 'inline-block',
                transform: `translateY(${interpolate(wordSpring, [0, 1], [34 * u, 0])}px) scale(${interpolate(wordSpring, [0, 1], [0.7, 1])})`,
                opacity: frame >= wordDelay ? interpolate(wordSpring, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }) : 0,
                color: isEmph ? accent : '#FFFFFF',
                backgroundColor: isEmph ? 'rgba(0,0,0,0.62)' : undefined,
                padding: isEmph ? `${4 * u}px ${16 * u}px` : undefined,
                borderRadius: isEmph ? `${stylePreset.badgeRadius * 0.6 * u}px` : undefined,
              }}
            >
              {word}
            </span>
          );
        })}
      </span>
    ) : (
      words.map((word, idx) => {
        const isEmph = emphasisSet.has(normalizeWord(word));
        return (
          <React.Fragment key={`${word}-${idx}`}>
            <span
              style={
                isEmph
                  ? {
                      color: accent,
                      textShadow: `0 0 ${24 * u}px ${accent}88, ${stylePreset.textShadow}`,
                    }
                  : undefined
              }
            >
              {word}
            </span>
            {idx < words.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })
    );

  const posStyle = getPositionStyle(overlay.position, u);

  return (
    <div
      style={{
        position: 'absolute',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 50,
        pointerEvents: 'none',
        ...posStyle,
      }}
    >
      <div
        style={{
          opacity: containerOpacity,
          transform: containerTransform,
          filter: containerFilter || undefined,
          display: 'flex',
          flexDirection: 'column',
          alignItems: overlay.position === 'lower-third' ? 'flex-start' : 'center',
          textAlign: overlay.position === 'lower-third' ? 'left' : 'center',
          maxWidth: '100%',
        }}
      >
        {overlay.kind === 'hook' && (
          <>
            <div
              style={{
                background: accent,
                color: '#FFFFFF',
                fontFamily: stylePreset.bodyFont,
                fontSize: 24 * u,
                fontWeight: 800,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                padding: `${8 * u}px ${22 * u}px`,
                borderRadius: 999,
                marginBottom: 20 * u,
                boxShadow: `0 ${10 * u}px ${28 * u}px ${accent}66`,
              }}
            >
              {overlay.subtext || 'WATCH THIS'}
            </div>
            <div
              style={{
                fontFamily: stylePreset.headlineFont,
                fontSize: 92 * u,
                lineHeight: 1.02,
                fontWeight: stylePreset.headlineWeight,
                textTransform: stylePreset.headlineTransform,
                letterSpacing: stylePreset.headlineLetterSpacing,
                color: '#FFFFFF',
                textShadow: stylePreset.textShadow,
                paintOrder: 'stroke fill',
                WebkitTextStroke: `${Math.max(1, 3 * u)}px rgba(0,0,0,0.42)`,
              }}
            >
              {renderedText}
            </div>
          </>
        )}

        {overlay.kind === 'headline' && (
          <>
            <div
              style={{
                fontFamily: stylePreset.headlineFont,
                fontSize: 78 * u,
                lineHeight: 1.05,
                fontWeight: stylePreset.headlineWeight,
                textTransform: stylePreset.headlineTransform,
                letterSpacing: stylePreset.headlineLetterSpacing,
                color: '#FFFFFF',
                textShadow: stylePreset.textShadow,
              }}
            >
              {renderedText}
            </div>
            {overlay.subtext && (
              <div
                style={{
                  marginTop: 18 * u,
                  fontFamily: stylePreset.bodyFont,
                  fontSize: 32 * u,
                  fontWeight: 600,
                  color: 'rgba(255,255,255,0.92)',
                  textShadow: '0 4px 16px rgba(0,0,0,0.8)',
                }}
              >
                {overlay.subtext}
              </div>
            )}
          </>
        )}

        {overlay.kind === 'lower-third' && (
          <div
            style={{
              display: 'flex',
              alignItems: 'stretch',
              background: stylePreset.captionBg,
              backdropFilter: `blur(${16 * u}px)`,
              border: stylePreset.captionBorder,
              borderRadius: stylePreset.badgeRadius * u,
              overflow: 'hidden',
              boxShadow: `0 ${18 * u}px ${48 * u}px rgba(0,0,0,0.48)`,
            }}
          >
            <div style={{ width: 10 * u, background: accent }} />
            <div style={{ padding: `${20 * u}px ${32 * u}px` }}>
              <div
                style={{
                  fontFamily: stylePreset.headlineFont,
                  fontSize: 44 * u,
                  fontWeight: stylePreset.headlineWeight,
                  color: '#FFFFFF',
                  lineHeight: 1.1,
                }}
              >
                {renderedText}
              </div>
              {overlay.subtext && (
                <div
                  style={{
                    fontFamily: stylePreset.bodyFont,
                    fontSize: 24 * u,
                    fontWeight: 600,
                    color: 'rgba(255,255,255,0.82)',
                    marginTop: 6 * u,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                  }}
                >
                  {overlay.subtext}
                </div>
              )}
            </div>
          </div>
        )}

        {overlay.kind === 'callout' && (
          <div
            style={{
              background: stylePreset.captionBg,
              backdropFilter: `blur(${14 * u}px)`,
              border: `${Math.max(1, 2 * u)}px solid ${accent}`,
              borderRadius: stylePreset.badgeRadius * u,
              padding: `${18 * u}px ${34 * u}px`,
              boxShadow: `0 ${12 * u}px ${36 * u}px rgba(0,0,0,0.45), 0 0 ${24 * u}px ${accent}33`,
            }}
          >
            <div
              style={{
                fontFamily: stylePreset.bodyFont,
                fontSize: 40 * u,
                fontWeight: 800,
                color: '#FFFFFF',
                letterSpacing: '0.01em',
              }}
            >
              {renderedText}
            </div>
          </div>
        )}

        {overlay.kind === 'stat' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                fontFamily: stylePreset.headlineFont,
                fontSize: 168 * u,
                lineHeight: 0.92,
                fontWeight: 900,
                color: accent,
                textShadow: `0 0 ${48 * u}px ${accent}66, ${stylePreset.textShadow}`,
              }}
            >
              {renderedText}
            </div>
            {overlay.subtext && (
              <div
                style={{
                  marginTop: 14 * u,
                  fontFamily: stylePreset.bodyFont,
                  fontSize: 34 * u,
                  fontWeight: 800,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: '#FFFFFF',
                  textShadow: stylePreset.textShadow,
                }}
              >
                {overlay.subtext}
              </div>
            )}
          </div>
        )}

        {overlay.kind === 'cta' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 20 * u,
            }}
          >
            <div
              style={{
                fontFamily: stylePreset.headlineFont,
                fontSize: 66 * u,
                lineHeight: 1.05,
                fontWeight: stylePreset.headlineWeight,
                textTransform: stylePreset.headlineTransform,
                color: '#FFFFFF',
                textShadow: stylePreset.textShadow,
              }}
            >
              {renderedText}
            </div>
            <div
              style={{
                background: `linear-gradient(135deg, ${accent}, #FF7B54)`,
                color: '#FFFFFF',
                fontFamily: stylePreset.bodyFont,
                fontSize: 34 * u,
                fontWeight: 800,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                padding: `${20 * u}px ${48 * u}px`,
                borderRadius: 999,
                boxShadow: `0 ${16 * u}px ${42 * u}px ${accent}88`,
              }}
            >
              {overlay.subtext || 'FOLLOW FOR MORE'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface DynamicCaptionBarProps {
  cue: CaptionCue;
  typography: TypographyPreset;
  accentColor: string;
}

/**
 * Word-level animated viral caption pill locked inside the Instagram Reels bottom safe zone.
 */
export const DynamicCaptionBar: React.FC<DynamicCaptionBarProps> = ({
  cue,
  typography,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const u = width / 1080;
  const stylePreset = TYPOGRAPHY_PRESETS[typography];

  const totalFrames = Math.max(1, Math.round((cue.endSeconds - cue.startSeconds) * fps));
  const words = cue.text.split(' ');
  const activeIdx = Math.min(
    words.length - 1,
    Math.floor((frame / Math.max(1, totalFrames)) * words.length)
  );
  const highlightTarget = cue.highlightWord ? normalizeWord(cue.highlightWord) : '';

  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 220 } });

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 455 * u,
        left: 96 * u,
        right: 136 * u,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 55,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          background: stylePreset.captionBg,
          backdropFilter: `blur(${16 * u}px)`,
          border: stylePreset.captionBorder,
          borderRadius: stylePreset.badgeRadius * u,
          padding: `${16 * u}px ${30 * u}px`,
          transform: `scale(${interpolate(pop, [0, 1], [0.9, 1])})`,
          boxShadow: `0 ${12 * u}px ${34 * u}px rgba(0,0,0,0.55)`,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: `${10 * u}px ${14 * u}px`,
          maxWidth: '100%',
        }}
      >
        {words.map((word, idx) => {
          const isCurrent = idx === activeIdx;
          const isExplicitHighlight = highlightTarget && normalizeWord(word) === highlightTarget;
          return (
            <span
              key={`${word}-${idx}`}
              style={{
                fontFamily: stylePreset.headlineFont,
                fontSize: 44 * u,
                fontWeight: 900,
                textTransform: 'uppercase',
                letterSpacing: '-0.01em',
                color: isExplicitHighlight || isCurrent ? accentColor : '#FFFFFF',
                transform: isCurrent ? 'scale(1.12)' : 'scale(1)',
                transition: 'transform 80ms ease',
                textShadow: isCurrent ? `0 0 ${16 * u}px ${accentColor}99, 0 2px 8px rgba(0,0,0,0.9)` : '0 2px 8px rgba(0,0,0,0.9)',
                display: 'inline-block',
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
