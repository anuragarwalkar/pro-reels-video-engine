import React from 'react';
import { Composition } from 'remotion';
import demoReelJson from '../projects/demo-reel.json';
import { ProReel, buildTimeline } from './compositions/ProReel';
import { XiaomiTrimmerReel, XIAOMI_REEL_FPS, XIAOMI_REEL_FRAMES } from './compositions/XiaomiTrimmerReel';
import { PokeballReel, POKEBALL_REEL_FPS, POKEBALL_REEL_FRAMES } from './compositions/PokeballReel';
import { ReelBlueprintSchema, type ReelBlueprint } from './schema';

const defaultBlueprint = ReelBlueprintSchema.parse(demoReelJson);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Master 4K 9:16 Instagram Reels Composition (2160 x 3840) */}
      <Composition
        id="ProReel4K"
        component={ProReel}
        schema={ReelBlueprintSchema}
        defaultProps={defaultBlueprint}
        width={2160}
        height={3840}
        fps={defaultBlueprint.fps}
        durationInFrames={buildTimeline(defaultBlueprint).totalFrames}
        calculateMetadata={({ props }) => {
          const parsed = ReelBlueprintSchema.parse(props as ReelBlueprint);
          const { totalFrames } = buildTimeline(parsed);
          return {
            fps: parsed.fps,
            durationInFrames: totalFrames,
            width: 2160,
            height: 3840,
          };
        }}
      />

      {/* Full HD 1080x1920 9:16 Fast Export / Studio Preview */}
      <Composition
        id="ProReel1080"
        component={ProReel}
        schema={ReelBlueprintSchema}
        defaultProps={defaultBlueprint}
        width={1080}
        height={1920}
        fps={defaultBlueprint.fps}
        durationInFrames={buildTimeline(defaultBlueprint).totalFrames}
        calculateMetadata={({ props }) => {
          const parsed = ReelBlueprintSchema.parse(props as ReelBlueprint);
          const { totalFrames } = buildTimeline(parsed);
          return {
            fps: parsed.fps,
            durationInFrames: totalFrames,
            width: 1080,
            height: 1920,
          };
        }}
      />

      {/* Draft 540x960 Preview */}
      <Composition
        id="ProReelDraft"
        component={ProReel}
        schema={ReelBlueprintSchema}
        defaultProps={{ ...defaultBlueprint, showSafeZones: true }}
        width={540}
        height={960}
        fps={defaultBlueprint.fps}
        durationInFrames={buildTimeline(defaultBlueprint).totalFrames}
        calculateMetadata={({ props }) => {
          const parsed = ReelBlueprintSchema.parse(props as ReelBlueprint);
          const { totalFrames } = buildTimeline(parsed);
          return {
            fps: parsed.fps,
            durationInFrames: totalFrames,
            width: 540,
            height: 960,
          };
        }}
      />

      {/* Bespoke Xiaomi Beard Trimmer 2C Marathi Review — 4K 9:16 Master */}
      <Composition
        id="XiaomiTrimmer2C4K"
        component={XiaomiTrimmerReel}
        defaultProps={{ showSafeZones: false }}
        width={2160}
        height={3840}
        fps={XIAOMI_REEL_FPS}
        durationInFrames={XIAOMI_REEL_FRAMES}
      />

      {/* Bespoke Xiaomi Beard Trimmer 2C Marathi Review — Draft Preview */}
      <Composition
        id="XiaomiTrimmer2CDraft"
        component={XiaomiTrimmerReel}
        defaultProps={{ showSafeZones: false }}
        width={540}
        height={960}
        fps={XIAOMI_REEL_FPS}
        durationInFrames={XIAOMI_REEL_FRAMES}
      />

      {/* Bespoke 3D-Printed Poké Ball + Custom Stand Marathi Reel — 4K 9:16 Master */}
      <Composition
        id="PokeballReel4K"
        component={PokeballReel}
        defaultProps={{ showSafeZones: false }}
        width={2160}
        height={3840}
        fps={POKEBALL_REEL_FPS}
        durationInFrames={POKEBALL_REEL_FRAMES}
      />

      {/* Bespoke 3D-Printed Poké Ball Reel — Safe-Zone Draft Preview */}
      <Composition
        id="PokeballReelDraft"
        component={PokeballReel}
        defaultProps={{ showSafeZones: false }}
        width={540}
        height={960}
        fps={POKEBALL_REEL_FPS}
        durationInFrames={POKEBALL_REEL_FRAMES}
      />
    </>
  );
};
