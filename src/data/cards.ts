import type { CardOrientation, CardTemplate } from '../types/postcard';

/**
 * Human-readable friendly titles for default studio templates.
 */
export const CARD_LABELS: Record<string, string> = {
  'demo-01': 'Минимализм',
  'demo-02': 'Классика',
  'demo-03': 'Цветочный',
  'demo-04': 'Терракотовая арка',
  'demo-05': 'Звёздная ночь',
  'demo-06': 'Почтовая винтажная',
  'demo-07': 'Акварельный рассвет',
  'demo-08': 'Золотая геометрия',
};

/**
 * Known dimensions and orientation for pre-installed studio templates.
 */
export const KNOWN_CARD_DIMENSIONS: Record<
  string,
  { width: number; height: number; orientation: CardOrientation }
> = {
  'demo-01': { width: 1200, height: 1600, orientation: 'portrait' },
  'demo-02': { width: 1200, height: 1600, orientation: 'portrait' },
  'demo-03': { width: 1600, height: 1200, orientation: 'landscape' },
  'demo-04': { width: 1200, height: 1600, orientation: 'portrait' },
  'demo-05': { width: 1200, height: 1600, orientation: 'portrait' },
  'demo-06': { width: 1600, height: 1200, orientation: 'landscape' },
  'demo-07': { width: 1600, height: 1200, orientation: 'landscape' },
  'demo-08': { width: 1400, height: 1400, orientation: 'square' },
};

/**
 * Resolves card orientation from template metadata or known dictionary.
 */
export function getTemplateOrientation(template: CardTemplate | null): CardOrientation {
  if (!template) return 'portrait';
  if (KNOWN_CARD_DIMENSIONS[template.id]) {
    return KNOWN_CARD_DIMENSIONS[template.id].orientation;
  }
  if (template.id.includes('landscape') || template.src.includes('landscape')) return 'landscape';
  if (template.id.includes('square') || template.src.includes('square')) return 'square';
  return 'portrait';
}

/**
 * Extracts a clean card ID from a filename or path.
 * e.g. "../assets/cards/demo-01.svg" -> "demo-01"
 */
export function extractCardId(filenameOrPath: string): string {
  const basename = filenameOrPath.split(/[/\\]/).pop() ?? '';
  return basename.replace(/\.[^/.]+$/, '');
}

/**
 * Formats a raw filename or identifier into an editorial title.
 * Checks CARD_LABELS first; falls back to capitalized words.
 *
 * e.g. "demo-01" -> "Минимализм"
 * e.g. "summer-vibes-04.png" -> "Summer Vibes 04"
 * e.g. "demo-04.svg" -> "Demo 04"
 */
export function formatCardName(filenameOrId: string): string {
  const id = extractCardId(filenameOrId);

  if (CARD_LABELS[id]) {
    return CARD_LABELS[id];
  }

  // Capitalize hyphenated or underscored words
  return id
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Parses the raw dictionary returned by Vite's import.meta.glob
 * into a sorted list of CardTemplate items.
 */
export function parseCardModules(modules: Record<string, string>): CardTemplate[] {
  const templates: CardTemplate[] = Object.entries(modules).map(([path, src]) => {
    const id = extractCardId(path);
    return {
      id,
      name: formatCardName(id),
      src,
    };
  });

  return templates.sort((a, b) =>
    a.id.localeCompare(b.id, undefined, { numeric: true, sensitivity: 'base' })
  );
}

