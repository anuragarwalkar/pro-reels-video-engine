import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import type { CameraMotion, TransitionType } from '../schema';

/**
 * Computes senior-editor camera movement (Ken Burns, dynamic punch-in, subtle handheld)
 * so no frame ever feels flat or static.
 */
export function getCameraTransform(
  motion: CameraMotion,
  frame: number,
  durationInFrames: number,
  speedRampPeak: boolean
): React.CSSProperties {
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));
  const easeOut = Easing.out(Easing.cubic)(progress);
  const easeInOut = Easing.inOut(Easing.cubic)(progress);

  let scale = 1.03;
  let tx = 0;
  let ty = 0;
  let rotate = 0;

  switch (motion) {
    case 'push-in':
      scale = interpolate(easeInOut, [0, 1], [1.02, 1.14]);
      break;
    case 'pull-out':
      scale = interpolate(easeInOut, [0, 1], [1.16, 1.02]);
      break;
    case 'punch-in': {
      // Fast snap-zoom on beat at 25% of the clip, holds tight for energy
      const punch = interpolate(progress, [0, 0.14, 0.3, 1], [1.0, 1.17, 1.13, 1.18], {
        easing: Easing.out(Easing.cubic),
        extrapolateRight: 'clamp',
      });
      scale = punch;
      break;
    }
    case 'drift-left':
      scale = 1.12;
      tx = interpolate(easeInOut, [0, 1], [3.5, -3.5]);
      break;
    case 'drift-right':
      scale = 1.12;
      tx = interpolate(easeInOut, [0, 1], [-3.5, 3.5]);
      break;
    case 'handheld-subtle':
      scale = 1.09;
      tx = Math.sin(frame * 0.14) * 1.1 + Math.cos(frame * 0.07) * 0.6;
      ty = Math.cos(frame * 0.11) * 0.9 + Math.sin(frame * 0.05) * 0.5;
      rotate = Math.sin(frame * 0.08) * 0.45;
      break;
    case 'static':
    default:
      scale = 1.0;
      break;
  }

  if (speedRampPeak) {
    // Extra energy surge right in the first and last 12% of the clip
    const surge =
      interpolate(progress, [0, 0.12, 0.88, 1], [0.06, 0, 0, 0.08], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }) * (1 - easeOut * 0.1);
    scale += surge;
  }

  return {
    transform: `scale(${scale.toFixed(4)}) translate(${tx.toFixed(3)}%, ${ty.toFixed(3)}%) rotate(${rotate.toFixed(3)}deg)`,
    transformOrigin: 'center center',
    willChange: 'transform',
  };
}

interface TransitionEnvelope {
  containerStyle: React.CSSProperties;
  overlayElement: React.ReactNode;
}

/**
 * Computes custom high-impact entry and exit transition transforms + FX overlays
 * (whip-pan with motion blur, zoom burst, flash frames, organic light leak, RGB glitch, iris mask).
 */
export function getClipTransitionFX(
  transitionIn: TransitionType,
  transitionInFrames: number,
  transitionOut: TransitionType,
  transitionOutFrames: number,
  frame: number,
  durationInFrames: number
): TransitionEnvelope {
  const safeIn = Math.min(transitionInFrames, Math.floor(durationInFrames * 0.45));
  const safeOut = Math.min(transitionOutFrames, Math.floor(durationInFrames * 0.45));

  const inProgress =
    transitionIn !== 'none' && safeIn > 0 && frame < safeIn
      ? interpolate(frame, [0, safeIn], [0, 1], { extrapolateRight: 'clamp' })
      : 1;

  const outStart = durationInFrames - safeOut;
  const outProgress =
    transitionOut !== 'none' && safeOut > 0 && frame >= outStart
      ? interpolate(frame, [outStart, durationInFrames], [0, 1], { extrapolateLeft: 'clamp' })
      : 0;

  const easeIn = Easing.out(Easing.cubic)(inProgress);
  const easeOut = Easing.in(Easing.cubic)(outProgress);

  let opacity = 1;
  let tx = 0;
  let ty = 0;
  let scale = 1;
  let blur = 0;
  let brightness = 1;
  let clipPath: string | undefined;
  let overlayElement: React.ReactNode = null;

  // Apply IN transition
  if (inProgress < 1) {
    switch (transitionIn) {
      case 'crossfade':
        opacity *= easeIn;
        break;
      case 'whip-left':
        tx += (1 - easeIn) * 105;
        blur += (1 - easeIn) * 26;
        scale *= 1 + (1 - easeIn) * 0.08;
        break;
      case 'whip-right':
        tx -= (1 - easeIn) * 105;
        blur += (1 - easeIn) * 26;
        scale *= 1 + (1 - easeIn) * 0.08;
        break;
      case 'zoom-burst':
        scale *= interpolate(easeIn, [0, 1], [1.65, 1]);
        blur += (1 - easeIn) * 18;
        opacity *= interpolate(easeIn, [0, 0.35, 1], [0, 0.85, 1]);
        break;
      case 'slide-up':
        ty += (1 - easeIn) * 100;
        blur += (1 - easeIn) * 10;
        break;
      case 'slide-left':
        tx += (1 - easeIn) * 100;
        break;
      case 'flash-white': {
        const flashOpacity = Math.pow(1 - easeIn, 2);
        brightness *= 1 + flashOpacity * 0.85;
        overlayElement = (
          <AbsoluteFill
            style={{
              backgroundColor: '#ffffff',
              opacity: flashOpacity,
              pointerEvents: 'none',
              zIndex: 15,
            }}
          />
        );
        break;
      }
      case 'flash-black': {
        const darkOpacity = Math.pow(1 - easeIn, 1.8);
        overlayElement = (
          <AbsoluteFill
            style={{
              backgroundColor: '#000000',
              opacity: darkOpacity,
              pointerEvents: 'none',
              zIndex: 15,
            }}
          />
        );
        break;
      }
      case 'light-leak': {
        const leakStrength = Math.sin(inProgress * Math.PI);
        brightness *= 1 + leakStrength * 0.35;
        overlayElement = (
          <AbsoluteFill
            style={{
              background:
                'radial-gradient(circle at 20% 30%, rgba(255,145,45,0.92) 0%, rgba(255,60,110,0.55) 40%, transparent 78%)',
              mixBlendMode: 'screen',
              opacity: leakStrength * 0.95,
              pointerEvents: 'none',
              zIndex: 15,
            }}
          />
        );
        break;
      }
      case 'glitch-rgb': {
        const jitter = Math.sin(frame * 3.7) * (1 - easeIn);
        tx += jitter * 6;
        const gOpacity = (1 - easeIn) * 0.6;
        overlayElement = (
          <>
            <AbsoluteFill
              style={{
                background: 'linear-gradient(90deg, rgba(255,0,80,0.45), transparent 50%, rgba(0,240,255,0.45))',
                mixBlendMode: 'screen',
                opacity: gOpacity,
                transform: `translateX(${jitter * 3}%)`,
                pointerEvents: 'none',
                zIndex: 15,
              }}
            />
            <AbsoluteFill
              style={{
                background:
                  'repeating-linear-gradient(0deg, rgba(255,255,255,0.12) 0px, rgba(255,255,255,0.12) 2px, transparent 2px, transparent 10px)',
                opacity: gOpacity * 0.7,
                pointerEvents: 'none',
                zIndex: 16,
              }}
            />
          </>
        );
        break;
      }
      case 'iris-circle': {
        const radius = interpolate(easeIn, [0, 1], [0, 120]);
        clipPath = `circle(${radius}% at 50% 50%)`;
        break;
      }
      case 'none':
      default:
        break;
    }
  }

  // Apply OUT transition
  if (outProgress > 0) {
    switch (transitionOut) {
      case 'crossfade':
        opacity *= 1 - easeOut;
        break;
      case 'whip-left':
        tx -= easeOut * 105;
        blur += easeOut * 26;
        scale *= 1 + easeOut * 0.08;
        break;
      case 'whip-right':
        tx += easeOut * 105;
        blur += easeOut * 26;
        scale *= 1 + easeOut * 0.08;
        break;
      case 'zoom-burst':
        scale *= interpolate(easeOut, [0, 1], [1, 1.55]);
        blur += easeOut * 20;
        opacity *= interpolate(easeOut, [0, 0.7, 1], [1, 0.8, 0]);
        break;
      case 'slide-up':
        ty -= easeOut * 100;
        blur += easeOut * 10;
        break;
      case 'slide-left':
        tx -= easeOut * 100;
        break;
      case 'flash-white': {
        const flashOpacity = Math.pow(easeOut, 2);
        brightness *= 1 + flashOpacity * 0.9;
        overlayElement = (
          <AbsoluteFill
            style={{
              backgroundColor: '#ffffff',
              opacity: flashOpacity,
              pointerEvents: 'none',
              zIndex: 15,
            }}
          />
        );
        break;
      }
      case 'flash-black': {
        const darkOpacity = Math.pow(easeOut, 1.8);
        overlayElement = (
          <AbsoluteFill
            style={{
              backgroundColor: '#000000',
              opacity: darkOpacity,
              pointerEvents: 'none',
              zIndex: 15,
            }}
          />
        );
        break;
      }
      case 'light-leak': {
        const leakStrength = Math.sin(outProgress * Math.PI);
        brightness *= 1 + leakStrength * 0.35;
        overlayElement = (
          <AbsoluteFill
            style={{
              background:
                'radial-gradient(circle at 80% 70%, rgba(255,195,65,0.95) 0%, rgba(255,70,130,0.5) 42%, transparent 78%)',
              mixBlendMode: 'screen',
              opacity: leakStrength * 0.95,
              pointerEvents: 'none',
              zIndex: 15,
            }}
          />
        );
        break;
      }
      case 'glitch-rgb': {
        const jitter = Math.cos(frame * 4.2) * easeOut;
        tx += jitter * 7;
        overlayElement = (
          <AbsoluteFill
            style={{
              background: 'linear-gradient(270deg, rgba(0,255,220,0.5), transparent 50%, rgba(255,0,100,0.5))',
              mixBlendMode: 'screen',
              opacity: easeOut * 0.72,
              transform: `translateX(${jitter * 3}%)`,
              pointerEvents: 'none',
              zIndex: 15,
            }}
          />
        );
        break;
      }
      case 'iris-circle': {
        const radius = interpolate(easeOut, [0, 1], [120, 0]);
        clipPath = `circle(${radius}% at 50% 50%)`;
        break;
      }
      case 'none':
      default:
        break;
    }
  }

  const filters: string[] = [];
  if (blur > 0.2) filters.push(`blur(${blur.toFixed(1)}px)`);
  if (Math.abs(brightness - 1) > 0.01) filters.push(`brightness(${brightness.toFixed(2)})`);

  return {
    containerStyle: {
      opacity,
      transform: `translate(${tx.toFixed(2)}%, ${ty.toFixed(2)}%) scale(${scale.toFixed(4)})`,
      filter: filters.length > 0 ? filters.join(' ') : undefined,
      clipPath,
      willChange: 'transform, opacity, filter',
    },
    overlayElement,
  };
}
