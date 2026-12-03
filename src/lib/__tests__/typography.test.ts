import { describe, it, expect } from 'vitest';
import { fixTypography } from '../typography';

describe('fixTypography', () => {
  it('returns empty string unchanged', () => {
    expect(fixTypography('')).toBe('');
  });

  it('binds short 1-2 letter Russian prepositions and conjunctions with NBSP', () => {
    const input = 'Открытка из коллекции к празднику и на память о Москве';
    const expected =
      'Открытка из\u00A0коллекции к\u00A0празднику и\u00A0на\u00A0память о\u00A0Москве';
    expect(fixTypography(input)).toBe(expected);
  });

  it('binds chained short words across multiple passes', () => {
    const input = 'и в этом альбоме, но не на полях';
    const expected = 'и\u00A0в\u00A0этом альбоме, но\u00A0не\u00A0на\u00A0полях';
    expect(fixTypography(input)).toBe(expected);
  });

  it('binds 3-letter prepositions and conjunctions', () => {
    const input = 'Для семьи или для друзей при встрече';
    const expected = 'Для\u00A0семьи или\u00A0для\u00A0друзей при\u00A0встрече';
    expect(fixTypography(input)).toBe(expected);
  });

  it('places NBSP before em-dashes', () => {
    const input = 'Студия открыток — конструктор поздравлений';
    const expected = 'Студия открыток\u00A0— конструктор поздравлений';
    expect(fixTypography(input)).toBe(expected);
  });

  it('binds numbers with units and years', () => {
    const input = 'Собрание 1913 года и 10 шт. открыток';
    const expected = 'Собрание 1913\u00A0года и\u00A010\u00A0шт. открыток';
    expect(fixTypography(input)).toBe(expected);
  });
});
