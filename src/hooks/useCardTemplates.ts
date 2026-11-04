import { useMemo } from 'react';
import type { CardTemplate } from '../types/postcard';
import { parseCardModules } from '../data/cards';

const modules = import.meta.glob(
  '../assets/cards/*.{png,jpg,jpeg,webp,svg}',
  { eager: true, query: '?url', import: 'default' }
) as Record<string, string>;

/**
 * Automatically discovers and loads all card templates located in src/assets/cards/
 * via Vite's import.meta.glob.
 */
export function useCardTemplates(): CardTemplate[] {
  return useMemo(() => parseCardModules(modules), []);
}

