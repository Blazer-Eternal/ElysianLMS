import type { CSSProperties, HTMLAttributes, ReactElement, ReactNode } from 'react';

export type ScrollExpandMediaType = 'image' | 'video';

export interface ScrollExpandProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  src?: string;
  mediaType?: ScrollExpandMediaType;
  poster?: string;
  alt?: string;
  title?: ReactNode;
  scrollHint?: ReactNode;
  startWidth?: number;
  startHeight?: number;
  startRadius?: number;
  endRadius?: number;
  mediaZoom?: number;
  scrollDistance?: number;
  holdDistance?: number;
  smoothing?: number;
  overlayScrim?: number;
  useWindowScroll?: boolean;
  enabled?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

declare const ScrollExpand: (props: ScrollExpandProps) => ReactElement;

export default ScrollExpand;
