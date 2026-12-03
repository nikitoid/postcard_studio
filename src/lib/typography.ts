const NBSP = '\u00A0';

const SHORT_WORDS_1_2_RE =
  /(^|[\s(\u00AB\u2014\u00A0])([А-Яа-яЁё]{1,2}) +(?=[А-Яа-яЁёA-Za-z0-9\u00AB(\u2014])/g;

const SHORT_WORDS_3_RE =
  /(^|[\s(\u00AB\u2014\u00A0])(без|для|над|под|при|про|как|что|или|чем|уже|ещё|еще|все|всё|его|она|они|это|где|так) +(?=[А-Яа-яЁёA-Za-z0-9\u00AB(\u2014])/gi;

const DASH_RE = / +— +/g;

const NUMBER_UNIT_RE =
  /(\d|¼|½|¾|⅕) +(?=(?:г\.?|кг|л|шт\.|ст\.|года|году|лет|века|веке|раз|раза|px|pt|%|мм|см)(?=$|[^А-Яа-яЁёA-Za-z0-9]))/gi;

/**
 * Replaces breaking spaces after short Russian prepositions/conjunctions/particles,
 * before em-dashes, and between numbers and units with non-breaking spaces (\u00A0).
 */
export function fixTypography(text: string): string {
  if (!text) return text;

  let result = text.replace(DASH_RE, `${NBSP}— `);
  result = result.replace(NUMBER_UNIT_RE, `$1${NBSP}`);
  // Run short-word passes twice so chained prepositions like "и в доме" or "или для друзей" bind fully.
  result = result.replace(SHORT_WORDS_1_2_RE, `$1$2${NBSP}`);
  result = result.replace(SHORT_WORDS_1_2_RE, `$1$2${NBSP}`);
  result = result.replace(SHORT_WORDS_3_RE, `$1$2${NBSP}`);
  result = result.replace(SHORT_WORDS_3_RE, `$1$2${NBSP}`);
  result = result.replace(SHORT_WORDS_1_2_RE, `$1$2${NBSP}`);

  return result;
}
