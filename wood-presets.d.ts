import type { BackgroundHandle, BackgroundPreset } from 'asciify-engine/backgrounds';
import type { FieldEffect } from 'asciify-engine/field';

export type WoodSpecies =
  | 'teak'
  | 'walnut'
  | 'whiteOak'
  | 'olivewood'
  | 'shouSugiBan'
  | 'zebrawood'
  | 'curlyMaple'
  | 'endGrain';

export type WoodColorMode = 'species' | 'monochrome';
export type WoodTheme = 'light' | 'dark';
export type WoodFinish = 'plain' | 'ascii' | 'hybrid' | 'grain' | 'bayer' | 'halftone';

export interface WoodMeta {
  id: WoodSpecies;
  name: string;
  latin: string;
  cut: string;
  note: string;
  swatch: string;
  accentLight: string;
  accentDark: string;
  preset: BackgroundPreset;
}

export type WoodClearTarget =
  | HTMLElement
  | { current: HTMLElement | null }
  | string
  | false;

export interface WoodBackgroundOptions {
  species?: WoodSpecies;
  colorMode?: WoodColorMode;
  theme?: WoodTheme;
  lightStrength?: number;
  grainScale?: number;
  finish?: WoodFinish;
  cellSize?: number;
  charset?: string;
  speed?: number;
  interactive?: boolean;
  clear?: WoodClearTarget;
  opacity?: number;
}

export interface WoodBackgroundHandle {
  readonly handle: BackgroundHandle | null;
  readonly species: WoodSpecies;
  setSpecies(species: WoodSpecies): void;
  setColorMode(mode: WoodColorMode): void;
  setTheme(theme: WoodTheme): void;
  setLightStrength(strength: number): void;
  setGrainScale(scale: number): void;
  update(options: Partial<WoodBackgroundOptions>): void;
  play(): void;
  pause(): void;
  destroy(): void;
}

export const woodKnockTap: FieldEffect<{ strength: number }>;

export const teak: BackgroundPreset;
export const walnut: BackgroundPreset;
export const whiteOak: BackgroundPreset;
export const olivewood: BackgroundPreset;
export const shouSugiBan: BackgroundPreset;
export const zebrawood: BackgroundPreset;
export const curlyMaple: BackgroundPreset;
export const endGrain: BackgroundPreset;

export const WOOD_PRESETS: Record<WoodSpecies, BackgroundPreset>;
export const WOOD_SPECIES: readonly WoodSpecies[];
export const WOOD_META: readonly WoodMeta[];

export function createWoodBackground(
  target: HTMLElement | { current: HTMLElement | null } | string,
  options?: WoodBackgroundOptions
): WoodBackgroundHandle;

export default createWoodBackground;
