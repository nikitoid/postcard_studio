import React, { useState } from 'react';
import { Check, ImageOff } from 'lucide-react';
import { cn } from '../lib/cn';
import { getTemplateOrientation } from '../data/cards';
import type { CardOrientation, CardTemplate } from '../types/postcard';

type OrientationFilter = 'all' | CardOrientation;

const ORIENTATION_FILTERS: { id: OrientationFilter; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'portrait', label: 'Вертикальные' },
  { id: 'landscape', label: 'Горизонтальные' },
  { id: 'square', label: 'Квадратные' },
];

const ORIENTATION_RATIO_LABELS: Record<CardOrientation, string> = {
  portrait: '3:4',
  landscape: '4:3',
  square: '1:1',
};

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
  const [orientationFilter, setOrientationFilter] = useState<OrientationFilter>('all');

  if (templates.length === 0) {
    return (
      <div
        data-testid="card-picker-empty"
        className={cn(
          'flex flex-col items-center justify-center p-8 rounded-2xl border border-dashed border-graphite/20 bg-white/50 text-center',
          className
        )}
      >
        <div className="w-12 h-12 rounded-full bg-graphite/5 flex items-center justify-center text-graphite/65 mb-3">
          <ImageOff className="w-6 h-6" aria-hidden="true" />
        </div>
        <p className="font-serif text-base font-medium text-graphite mb-1">
          Добавьте шаблоны в src/assets/cards/
        </p>
        <p className="text-xs text-graphite/65 max-w-xs">
          Поддерживаются форматы изображений .png, .jpg, .webp и векторные .svg
        </p>
      </div>
    );
  }

  const filteredTemplates =
    orientationFilter === 'all'
      ? templates
      : templates.filter((template) => getTemplateOrientation(template) === orientationFilter);

  return (
    <div className={cn('space-y-3', className)}>
      {/* Orientation Filter Pills */}
      <div
        data-testid="card-orientation-filter"
        role="group"
        aria-label="Фильтр по ориентации"
        className="flex flex-wrap gap-1.5"
      >
        {ORIENTATION_FILTERS.map((filter) => {
          const isActive = orientationFilter === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              onClick={() => setOrientationFilter(filter.id)}
              aria-pressed={isActive}
              className={cn(
                'min-h-11 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/60',
                isActive
                  ? 'bg-terracotta-cta text-white shadow-xs'
                  : 'bg-graphite/5 text-graphite/75 hover:bg-graphite/10 hover:text-graphite'
              )}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      <div
        data-testid="card-picker-grid"
        className="grid grid-cols-2 sm:grid-cols-3 gap-3"
        role="region"
        aria-label="Галерея шаблонов открыток"
      >
        {filteredTemplates.map((template) => {
          const isSelected = selectedId === template.id;
          const orientation = getTemplateOrientation(template);

          return (
            <button
              key={template.id}
              type="button"
              onClick={() => onSelect(template)}
              aria-pressed={isSelected}
              aria-label={`Выбрать шаблон: ${template.name}`}
              className={cn(
                'group relative flex flex-col rounded-xl overflow-hidden text-left cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/60 focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:scale-[0.98]',
                isSelected
                  ? 'ring-2 ring-terracotta bg-white shadow-[0_8px_20px_-4px_rgba(197,106,74,0.25)]'
                  : 'border border-graphite/10 bg-white/60 hover:bg-white hover:border-graphite/20 hover:scale-[1.02] hover:shadow-md'
              )}
            >
              {/* Thumbnail container with object-contain to preserve landscape/square proportions */}
              <div className="relative w-full aspect-3/4 overflow-hidden bg-paper/80 p-2 flex items-center justify-center">
                <img
                  src={template.src}
                  alt={template.name}
                  loading="lazy"
                  className="w-full h-full object-contain rounded-md drop-shadow-[0_2px_6px_rgba(31,27,22,0.12)] transition-transform duration-300 group-hover:scale-105"
                />

                {/* Aspect Ratio Badge */}
                <span
                  data-testid={`card-orientation-badge-${template.id}`}
                  className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded-md bg-white/90 border border-graphite/10 text-[10px] font-mono font-medium text-graphite/75 shadow-xs"
                >
                  {ORIENTATION_RATIO_LABELS[orientation]}
                </span>

                {/* Selection Check Badge */}
                {isSelected && (
                  <div
                    data-testid={`card-selected-badge-${template.id}`}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-terracotta text-white flex items-center justify-center shadow-md animate-badge-pop"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" strokeWidth={2.5} />
                  </div>
                )}
              </div>

              {/* Template Title */}
              <div className="px-2.5 py-2 flex items-center justify-between bg-white/80 border-t border-graphite/5">
                <span
                  className={cn(
                    'text-xs font-medium truncate',
                    isSelected ? 'text-terracotta font-semibold' : 'text-graphite'
                  )}
                >
                  {template.name}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

