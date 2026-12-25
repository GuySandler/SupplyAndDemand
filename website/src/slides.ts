export interface Slide {
  kicker?: string;
  title?: string;
  body?: string;
  visual?: string;
  theme?: 'demand' | 'supply' | 'neutral';
}

const slideCount = 19;

export const slides: Slide[] = Array.from({ length: slideCount }, () => ({}));
