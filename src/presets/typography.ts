import { loadFont as loadMontserrat } from '@remotion/google-fonts/Montserrat';
import { loadFont as loadBebasNeue } from '@remotion/google-fonts/BebasNeue';
import { loadFont as loadPlayfair } from '@remotion/google-fonts/PlayfairDisplay';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadSpaceGrotesk } from '@remotion/google-fonts/SpaceGrotesk';
import type { TypographyPreset } from '../schema';

const montserrat = loadMontserrat('normal', { weights: ['700', '800', '900'], subsets: ['latin'] });
const bebas = loadBebasNeue('normal', { weights: ['400'], subsets: ['latin'] });
const playfair = loadPlayfair('normal', { weights: ['600', '700', '800'], subsets: ['latin'] });
const inter = loadInter('normal', { weights: ['500', '600', '700', '800', '900'], subsets: ['latin'] });
const spaceGrotesk = loadSpaceGrotesk('normal', { weights: ['500', '700'], subsets: ['latin'] });

export interface TypographyStyle {
  label: string;
  headlineFont: string;
  bodyFont: string;
  headlineTransform: 'uppercase' | 'none';
  headlineLetterSpacing: string;
  headlineWeight: number;
  captionBg: string;
  captionBorder: string;
  textShadow: string;
  badgeRadius: number;
}

export const TYPOGRAPHY_PRESETS: Record<TypographyPreset, TypographyStyle> = {
  'bold-viral': {
    label: 'Bold Viral (Reels Standard)',
    headlineFont: montserrat.fontFamily,
    bodyFont: inter.fontFamily,
    headlineTransform: 'uppercase',
    headlineLetterSpacing: '-0.02em',
    headlineWeight: 900,
    captionBg: 'rgba(0, 0, 0, 0.58)',
    captionBorder: '1px solid rgba(255, 255, 255, 0.14)',
    textShadow: '0 8px 32px rgba(0,0,0,0.65), 0 2px 6px rgba(0,0,0,0.85)',
    badgeRadius: 20,
  },
  'editorial-luxury': {
    label: 'Editorial Luxury',
    headlineFont: playfair.fontFamily,
    bodyFont: inter.fontFamily,
    headlineTransform: 'none',
    headlineLetterSpacing: '-0.01em',
    headlineWeight: 700,
    captionBg: 'rgba(12, 12, 14, 0.62)',
    captionBorder: '1px solid rgba(255, 224, 166, 0.32)',
    textShadow: '0 10px 36px rgba(0,0,0,0.72)',
    badgeRadius: 6,
  },
  'minimal-clean': {
    label: 'Minimal Clean',
    headlineFont: inter.fontFamily,
    bodyFont: inter.fontFamily,
    headlineTransform: 'none',
    headlineLetterSpacing: '-0.03em',
    headlineWeight: 800,
    captionBg: 'rgba(15, 17, 22, 0.48)',
    captionBorder: '1px solid rgba(255, 255, 255, 0.18)',
    textShadow: '0 6px 24px rgba(0,0,0,0.52)',
    badgeRadius: 28,
  },
  'neon-hype': {
    label: 'Neon Hype / Sports',
    headlineFont: bebas.fontFamily,
    bodyFont: spaceGrotesk.fontFamily,
    headlineTransform: 'uppercase',
    headlineLetterSpacing: '0.04em',
    headlineWeight: 400,
    captionBg: 'rgba(8, 10, 18, 0.70)',
    captionBorder: '2px solid rgba(255, 255, 255, 0.25)',
    textShadow: '0 0 28px rgba(255, 59, 92, 0.55), 0 4px 12px rgba(0,0,0,0.9)',
    badgeRadius: 12,
  },
  documentary: {
    label: 'Documentary Storyteller',
    headlineFont: spaceGrotesk.fontFamily,
    bodyFont: inter.fontFamily,
    headlineTransform: 'uppercase',
    headlineLetterSpacing: '0.06em',
    headlineWeight: 700,
    captionBg: 'rgba(0, 0, 0, 0.72)',
    captionBorder: '1px solid rgba(255, 255, 255, 0.2)',
    textShadow: '0 4px 18px rgba(0,0,0,0.85)',
    badgeRadius: 8,
  },
};
