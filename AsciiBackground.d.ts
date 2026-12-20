import type { CSSProperties, ForwardRefExoticComponent, ReactNode, RefAttributes } from 'react';
import type {
  WoodBackgroundOptions,
  WoodClearTarget,
  WoodColorMode,
  WoodFinish,
  WoodSpecies,
  WoodTheme,
} from './wood-presets';

export interface AsciiBackgroundProps {
  species?: WoodSpecies;
  colorMode?: WoodColorMode;
  theme?: WoodTheme | 'auto';
  finish?: WoodFinish;
  charset?: string;
  cellSize?: number;
  speed?: number;
  interactive?: boolean;
  lightStrength?: number;
  grainScale?: number;
  clear?: WoodClearTarget;
  opacity?: number;
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export interface AsciiBackgroundRef {
  setSpecies(species: WoodSpecies): void;
  setColorMode(mode: WoodColorMode): void;
  setTheme(theme: WoodTheme): void;
  update(options: Partial<WoodBackgroundOptions>): void;
  play(): void;
  pause(): void;
  pulse(options?: { x?: number; y?: number; element?: Element; strength?: number }): void;
}

declare const AsciiBackground: ForwardRefExoticComponent<
  AsciiBackgroundProps & RefAttributes<AsciiBackgroundRef>
>;

export default AsciiBackground;
