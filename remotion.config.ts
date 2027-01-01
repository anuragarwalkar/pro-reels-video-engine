import { Config } from '@remotion/cli/config';

// High-quality frame extraction for crisp 4K 9:16 Instagram Reels output
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);
Config.setConcurrency(4);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
