import type { ColorGradePreset } from '../schema';

export interface ColorGradeConfig {
  label: string;
  cssFilter: string;
  tintOverlay: string;
  tintBlendMode: 'soft-light' | 'overlay' | 'screen' | 'color' | 'multiply';
  tintOpacity: number;
  highlightColor: string;
  shadowTint: string;
}

export const COLOR_GRADES: Record<ColorGradePreset, ColorGradeConfig> = {
  none: {
    label: 'Natural (None)',
    cssFilter: 'none',
    tintOverlay: 'transparent',
    tintBlendMode: 'soft-light',
    tintOpacity: 0,
    highlightColor: 'transparent',
    shadowTint: 'transparent',
  },
  cinematic: {
    label: 'Cinematic Gold',
    cssFilter: 'contrast(1.12) saturate(1.14) brightness(0.98) sepia(0.08)',
    tintOverlay: 'linear-gradient(160deg, rgba(255,190,115,0.22) 0%, rgba(16,42,67,0.28) 100%)',
    tintBlendMode: 'soft-light',
    tintOpacity: 0.72,
    highlightColor: 'rgba(255,214,153,0.12)',
    shadowTint: 'rgba(10,24,42,0.28)',
  },
  'teal-orange': {
    label: 'Teal & Orange Blockbuster',
    cssFilter: 'contrast(1.18) saturate(1.25) brightness(0.99)',
    tintOverlay: 'linear-gradient(180deg, rgba(255,138,56,0.24) 0%, rgba(0,138,158,0.30) 100%)',
    tintBlendMode: 'overlay',
    tintOpacity: 0.55,
    highlightColor: 'rgba(255,168,88,0.14)',
    shadowTint: 'rgba(0,68,84,0.32)',
  },
  'moody-dark': {
    label: 'Moody Dark Luxury',
    cssFilter: 'contrast(1.22) saturate(0.76) brightness(0.86)',
    tintOverlay: 'linear-gradient(180deg, rgba(24,28,38,0.28) 0%, rgba(6,8,14,0.52) 100%)',
    tintBlendMode: 'multiply',
    tintOpacity: 0.58,
    highlightColor: 'rgba(210,220,240,0.06)',
    shadowTint: 'rgba(6,8,14,0.45)',
  },
  'crisp-editorial': {
    label: 'Crisp Editorial Clean',
    cssFilter: 'contrast(1.08) saturate(1.06) brightness(1.03)',
    tintOverlay: 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(220,232,245,0.10) 100%)',
    tintBlendMode: 'soft-light',
    tintOpacity: 0.4,
    highlightColor: 'rgba(255,255,255,0.08)',
    shadowTint: 'rgba(18,22,28,0.15)',
  },
  'vintage-35mm': {
    label: 'Vintage 35mm Film',
    cssFilter: 'contrast(0.96) saturate(0.88) brightness(1.01) sepia(0.22)',
    tintOverlay: 'linear-gradient(135deg, rgba(255,208,145,0.20) 0%, rgba(120,88,62,0.18) 100%)',
    tintBlendMode: 'soft-light',
    tintOpacity: 0.65,
    highlightColor: 'rgba(255,232,190,0.15)',
    shadowTint: 'rgba(42,28,18,0.28)',
  },
  'vibrant-pop': {
    label: 'Vibrant Viral Pop',
    cssFilter: 'contrast(1.14) saturate(1.36) brightness(1.04)',
    tintOverlay: 'linear-gradient(160deg, rgba(255,64,129,0.12) 0%, rgba(0,210,255,0.12) 100%)',
    tintBlendMode: 'screen',
    tintOpacity: 0.25,
    highlightColor: 'rgba(255,255,255,0.08)',
    shadowTint: 'rgba(20,10,36,0.20)',
  },
};
