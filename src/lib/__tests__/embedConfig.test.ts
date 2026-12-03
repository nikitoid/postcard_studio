import { describe, it, expect } from 'vitest';
import { parseEmbedConfig } from '../embedConfig';

describe('parseEmbedConfig', () => {
  it('returns standalone defaults when query string is empty', () => {
    expect(parseEmbedConfig('')).toEqual({
      embed: false,
      showHeader: true,
      showIntro: true,
      showFooter: true,
      initialAnimations: null,
      postMessageOrigin: '*',
    });
  });

  it('parses embed, visibility flags, anim, and origin parameters', () => {
    expect(
      parseEmbedConfig(
        '?embed=1&header=0&intro=0&footer=0&anim=0&origin=https%3A%2F%2Farchive.mos.ru'
      )
    ).toEqual({
      embed: true,
      showHeader: false,
      showIntro: false,
      showFooter: false,
      initialAnimations: false,
      postMessageOrigin: 'https://archive.mos.ru',
    });
  });

  it('hides footer by default in embed mode unless explicitly enabled', () => {
    expect(parseEmbedConfig('?embed=1').showFooter).toBe(false);
    expect(parseEmbedConfig('?embed=1&footer=1').showFooter).toBe(true);
  });
});
