import React from 'react';
import { Check, ImageOff } from 'lucide-react';
import { cn } from '../lib/cn';
import type { CardTemplate } from '../types/postcard';

export interface CardPickerProps {
  templates: CardTemplate[];
  selectedId: string | null;
  onSelect: (template: CardTemplate) => void;
  className?: string;
}

/**
 * Gallery component for choosing a postcard template from the preset collection.
 * Conforms to design-system/MASTER.md guidelines:
 * - Tactile micro-interactions (smooth hover 200ms, scale-[1.02], active:scale-[0.98])
 * - Accessible controls (<button type="button">, aria-pressed, focus rings)
 * - Terracotta active borders & check badges
 * - Zero layout shifts on hover
 */
export const CardPicker: React.FC<CardPickerProps> = ({
  templates,
  selectedId,
  onSelect,
  className = '',
}) => {
  if (templates.length === 0) {
    return (
      <div
        data-testid="card-picker-empty"
        className={cn(
          'flex flex-col items-center justify-center p-8 rounded-2xl border border-dashed border-[#1F1B16]/20 bg-white/50 text-center',
          className
        )}
      >
        <div className="w-12 h-12 rounded-full bg-[#1F1B16]/5 flex items-center justify-center text-[#1F1B16]/40 mb-3">
          <ImageOff className="w-6 h-6" aria-hidden="true" />
        </div>
        <p className="font-serif text-base font-medium text-[#1F1B16] mb-1">
          Добавьте шаблоны в src/assets/cards/
        </p>
        <p className="text-xs text-[#1F1B16]/60 max-w-xs">
          Поддерживаются форматы изображений .png, .jpg, .webp и векторные .svg
        </p>
      </div>
    );
  }

  return (
    <div
      data-testid="card-picker-grid"
      className={cn('grid grid-cols-2 sm:grid-cols-3 gap-3', className)}
      role="region"
      aria-label="Галерея шаблонов открыток"
    >
      {templates.map((template) => {
        const isSelected = selectedId === template.id;

        return (
          <button
            key={template.id}
            type="button"
            onClick={() => onSelect(template)}
            aria-pressed={isSelected}
            aria-label={`Выбрать шаблон: ${template.name}`}
            className={cn(
              'group relative flex flex-col rounded-xl overflow-hidden text-left cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C56A4A]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F2EA] active:scale-[0.98]',
              isSelected
                ? 'ring-2 ring-[#C56A4A] bg-white shadow-[0_8px_20px_-4px_rgba(197,106,74,0.25)]'
                : 'border border-[#1F1B16]/10 bg-white/60 hover:bg-white hover:border-[#1F1B16]/20 hover:scale-[1.02] hover:shadow-md'
            )}
          >
            {/* Thumbnail container */}
            <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#1F1B16]/[0.03]">
              <img
                src={template.src}
                alt={template.name}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />

              {/* Selection Check Badge */}
              {isSelected && (
                <div
                  data-testid={`card-selected-badge-${template.id}`}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#C56A4A] text-white flex items-center justify-center shadow-md animate-badge-pop"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" strokeWidth={2.5} />
                </div>
              )}
            </div>

            {/* Template Title */}
            <div className="px-2.5 py-2 flex items-center justify-between bg-white/80 border-t border-[#1F1B16]/5">
              <span
                className={cn(
                  'text-xs font-medium truncate',
                  isSelected ? 'text-[#C56A4A] font-semibold' : 'text-[#1F1B16]'
                )}
              >
                {template.name}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};

