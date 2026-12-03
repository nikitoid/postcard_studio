export interface EmbedConfig {
  embed: boolean;
  showHeader: boolean;
  showIntro: boolean;
  showFooter: boolean;
  initialAnimations: boolean | null;
  postMessageOrigin: string;
}

function parseBoolParam(value: string | null): boolean | null {
  if (value === null) return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === '1' || normalized === 'true' || normalized === 'yes') {
    return true;
  }
  if (normalized === '0' || normalized === 'false' || normalized === 'no') {
    return false;
  }
  return null;
}

/**
 * Parses URL search parameters for standalone or iframe-embedded deployment on archive.mos.ru.
 * Supports: ?embed=1&header=0&intro=0&footer=0&anim=0&origin=...
 */
export function parseEmbedConfig(search?: string): EmbedConfig {
  const rawSearch =
    search !== undefined
      ? search
      : typeof window !== 'undefined'
        ? window.location.search
        : '';

  const params = new URLSearchParams(rawSearch);

  const embedParam = parseBoolParam(params.get('embed'));
  const embed = embedParam === true;

  const headerParam = parseBoolParam(params.get('header'));
  const introParam = parseBoolParam(params.get('intro'));
  const footerParam = parseBoolParam(params.get('footer'));
  const animParam = parseBoolParam(params.get('anim'));
  const originParam = params.get('origin')?.trim();

  return {
    embed,
    showHeader: headerParam !== null ? headerParam : true,
    showIntro: introParam !== null ? introParam : true,
    showFooter: footerParam !== null ? footerParam : !embed,
    initialAnimations: animParam,
    postMessageOrigin: originParam && originParam.length > 0 ? originParam : '*',
  };
}
