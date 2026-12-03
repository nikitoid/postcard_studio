import type { FontOption, ColorSwatch } from '../types/postcard';

export const FONTS: FontOption[] = [
  {
    id: 'inter',
    name: 'Inter',
    fontFamily: "'Inter', sans-serif",
    category: 'sans',
  },
  {
    id: 'montserrat',
    name: 'Montserrat',
    fontFamily: "'Montserrat', sans-serif",
    category: 'sans',
  },
  {
    id: 'playfair-display',
    name: 'Playfair Display',
    fontFamily: "'Playfair Display', serif",
    category: 'serif',
  },
  {
    id: 'cormorant-garamond',
    name: 'Cormorant Garamond',
    fontFamily: "'Cormorant Garamond', serif",
    category: 'serif',
  },
  {
    id: 'caveat',
    name: 'Caveat',
    fontFamily: "'Caveat', cursive",
    category: 'script',
  },
  {
    id: 'marck-script',
    name: 'Marck Script',
    fontFamily: "'Marck Script', cursive",
    category: 'script',
  },
  {
    id: 'bad-script',
    name: 'Bad Script',
    fontFamily: "'Bad Script', cursive",
    category: 'script',
  },
  {
    id: 'neucha',
    name: 'Neucha',
    fontFamily: "'Neucha', cursive",
    category: 'display',
  },
];

export const COLOR_SWATCHES: ColorSwatch[] = [
  {
    id: 'pine',
    name: 'Хвойный',
    value: '#1F4D34',
  },
  {
    id: 'white',
    name: 'Белый',
    value: '#FFFFFF',
  },
  {
    id: 'archival-red',
    name: 'Архивный красный',
    value: '#B42C23',
  },
  {
    id: 'gold',
    name: 'Античное золото',
    value: '#8C6A2B',
  },
  {
    id: 'graphite',
    name: 'Графит',
    value: '#1F1B16',
  },
  {
    id: 'slate',
    name: 'Сланец',
    value: '#3F5C7A',
  },
];
