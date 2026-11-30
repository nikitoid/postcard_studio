export type CardOrientation = 'portrait' | 'landscape' | 'square';

export type CardTemplate = {
  id: string;
  name: string;
  src: string;
};

export type Position = {
  xPct: number; // 0..100, левый край блока относительно ширины открытки
  yPct: number; // 0..100, верхний край блока относительно высоты открытки
};

export type PresetPosition =
  | 'top-left' | 'top-center' | 'top-right'
  | 'center-left' | 'center' | 'center-right'
  | 'bottom-left' | 'bottom-center' | 'bottom-right';

export type SignatureTextAlign = 'left' | 'center' | 'right';

export type SignatureState = {
  to: string;
  from: string;
  fontId: string;
  fontSizePct: number; // 2.5 .. 9 (% от ширины открытки)
  color: string;
  textShadow: boolean;
  textAlign: SignatureTextAlign;
  xPct: number; // 0..100
  yPct: number; // 0..100
};

export type FontCategory = 'sans' | 'serif' | 'script' | 'display';

export type FontOption = {
  id: string;
  name: string;
  fontFamily: string;
  category: FontCategory;
};

export type ColorSwatch = {
  id: string;
  name: string;
  value: string;
};
