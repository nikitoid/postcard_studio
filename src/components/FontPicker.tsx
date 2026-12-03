import React from 'react';
import { Check } from 'lucide-react';
import { FONTS } from '../data/fonts';
import { cn } from '../lib/cn';
import type { FontOption } from '../types/postcard';

export interface FontPickerProps {
  selectedFontId: string;
  onSelect: (fontId: string) => void;
  fonts?: FontOption[];
  previewText?: string;
  className?: string;
}

/**
 * Custom font selector conforming to Light Archival Editorial design tokens.
 * Features:
 * - 2-column card grid with tactile feedback
 * - Font name and sample phrase ("С любовью") rendered directly in the font's own typeface
 * - Active state highlighted with archival red border and subtle tinted background without layout shifts
 * - Full accessibility with semantic buttons, aria-pressed, and distinct focus rings
 */
export const FontPicker: React.FC<FontPickerProps> = ({
  selectedFontId,
  onSelect,
  fonts = FONTS,
  previewText,
  className = '',
}) => {
  const sampleText = previewText?.trim() || 'С любовью';

  return (
    <div
      data-testid="font-picker-grid"
      role="region"
      aria-label="Выбор шрифта подписи"
      className={cn('grid grid-cols-2 gap-2.5', className)}
    >
      {fonts.map((font) => {
        const isSelected = selectedFontId === font.id;

        return (
          <button
            key={font.id}
            type="button"
            onClick={() => onSelect(font.id)}
            aria-pressed={isSelected}
            aria-label={`Шрифт: ${font.name}`}
            data-testid={`font-option-${font.id}`}
            className={cn(
              'group relative flex flex-col justify-between p-3 rounded-2xl text-left cursor-pointer transition-all duration-160 ease-[cubic-bezier(0.22,1,0.36,1)] border focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-archive-accent/35 focus-visible:ring-offset-2 focus-visible:ring-offset-archive-surface active:scale-[0.98]',
              isSelected
                ? 'border-archive-accent bg-archive-accent-soft text-archive-accent shadow-[0_4px_12px_-2px_rgba(180,44,35,0.18)]'
                : 'border-archive-border bg-white hover:bg-white hover:border-archive-text/30 text-archive-text hover:shadow-xs'
            )}
          >
            {/* Header: Font Name & Check icon */}
            <div className="flex items-center justify-between w-full gap-1 mb-1">
              <span
                data-testid={`font-name-${font.id}`}
                className="text-sm font-semibold truncate leading-tight"
                style={{ fontFamily: font.fontFamily }}
              >
                {font.name}
              </span>
              {isSelected && (
                <div
                  data-testid={`font-selected-badge-${font.id}`}
                  className="w-4 h-4 rounded-full bg-archive-accent text-white flex items-center justify-center shrink-0 ml-1 shadow-xs"
                >
                  <Check className="w-2.5 h-2.5" aria-hidden="true" strokeWidth={3} />
                </div>
              )}
            </div>

            {/* Cyrillic Preview sample rendered in the font itself */}
            <p
              data-testid={`font-sample-${font.id}`}
              className="text-xs text-archive-text-secondary truncate mt-0.5 leading-snug"
              style={{ fontFamily: font.fontFamily }}
            >
              {sampleText}
            </p>

            {/* Subtle font category tag */}
            <div className="flex items-center justify-between mt-2 pt-1 border-t border-archive-border-subtle text-[10px] uppercase font-sans tracking-wider text-archive-text-muted">
              <span>{font.category}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
};
