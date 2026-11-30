import { describe, it, expect } from 'vitest';
import { buildPostcardFileName, formatExportTimestamp } from '../filename';

describe('filename utilities', () => {
  it('formatExportTimestamp formats local date as YYYY-MM-DD-HHmm with zero-padding', () => {
    const date = new Date(2026, 2, 5, 9, 4); // 2026-03-05 09:04 local time
    expect(formatExportTimestamp(date)).toBe('2026-03-05-0904');
  });

  it('buildPostcardFileName sanitizes Cyrillic/Latin titles and trims leading/trailing hyphens', () => {
    const date = new Date(2026, 11, 1, 14, 30);
    expect(buildPostcardFileName('---Терракотовая арка!---', date)).toBe(
      'терракотовая-арка-2026-12-01-1430.png'
    );
    expect(buildPostcardFileName('Summer Vibes 04', date)).toBe(
      'summer-vibes-04-2026-12-01-1430.png'
    );
  });

  it('buildPostcardFileName falls back to "postcard" when template name is missing or punctuation-only', () => {
    const date = new Date(2026, 11, 1, 14, 30);
    expect(buildPostcardFileName(undefined, date)).toBe('postcard-2026-12-01-1430.png');
    expect(buildPostcardFileName('!!! --- ***', date)).toBe('postcard-2026-12-01-1430.png');
  });
});
