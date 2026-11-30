import React from 'react';
import { Check } from 'lucide-react';
import { FONTS } from '../data/fonts';
import { cn } from '../lib/cn';
import type { FontOption } from '../types/postcard';

export interface FontPickerProps {
  selectedFontId: string;
  onSelect: (fontId: string) => void;
  fonts?: FontOption[];
  className?: string;
}

/**
 * Custom font selector conforming to Warm Editorial design tokens.
 * Features:
 * - 2-column card grid with tactile feedback
 * - Font name and sample phrase ("С любовью") rendered directly in the font's own typeface
 * - Active state highlighted with Terracotta #C56A4A border and subtle tinted background without layout shifts
 * - Full accessibility with semantic buttons, aria-pressed, and distinct focus rings
 */
export const FontPicker: React.FC<FontPickerProps> = ({
  selectedFontId,
  onSelect,
  fonts = FONTS,
  className = '',
}) => {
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
              'group relative flex flex-col justify-between p-3 rounded-xl text-left cursor-pointer transition-all duration-200 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C56A4A]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F2EA] active:scale-[0.98]',
              isSelected
                ? 'border-[#C56A4A] bg-[#C56A4A]/10 text-[#C56A4A] shadow-[0_4px_12px_-2px_rgba(197,106,74,0.18)]'
                : 'border-[#1F1B16]/10 bg-white/50 hover:bg-white hover:border-[#1F1B16]/25 text-[#1F1B16] hover:shadow-sm'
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
                  className="w-4 h-4 rounded-full bg-[#C56A4A] text-white flex items-center justify-center shrink-0 ml-1 shadow-sm"
                >
                  <Check className="w-2.5 h-2.5" aria-hidden="true" strokeWidth={3} />
                </div>
              )}
            </div>

            {/* Cyrillic Preview sample rendered in the font itself */}
            <p
              data-testid={`font-sample-${font.id}`}
              className="text-xs text-[#1F1B16]/75 truncate mt-0.5 leading-snug"
              style={{ fontFamily: font.fontFamily }}
            >
              С любовью
            </p>

            {/* Subtle font category tag */}
            <div className="flex items-center justify-between mt-2 pt-1 border-t border-[#1F1B16]/5 text-[10px] uppercase font-sans tracking-wider text-[#1F1B16]/40">
              <span>{font.category}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
};

