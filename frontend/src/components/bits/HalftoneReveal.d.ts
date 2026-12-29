import type { CSSProperties, ReactElement } from 'react';

export type HalftoneRevealFit = 'cover' | 'contain';

export type HalftoneRevealMode = 'mono' | 'duotone' | 'color';

export type HalftoneRevealShape = 'dot' | 'ellipse' | 'square' | 'diamond' | 'line' | 'cross';

export interface HalftoneRevealProps {
  src?: string;
  fit?: HalftoneRevealFit;
  mode?: HalftoneRevealMode;
  shape?: HalftoneRevealShape;
  cellSize?: number;
  angle?: number;
  dotScale?: number;
  inkColor?: string;
  accentColor?: string;
  paperColor?: string;
  contrast?: number;
  brightness?: number;
  invert?: boolean;
  roughness?: number;
  misregistration?: number;
  revealRadius?: number;
  softness?: number;
  linger?: number;
  reverse?: boolean;
  wander?: boolean;
  clickBurst?: boolean;
  intro?: boolean;
  className?: string;
  style?: CSSProperties;
}

declare const HalftoneReveal: (props: HalftoneRevealProps) => ReactElement;

export default HalftoneReveal;
