import React from 'react';
import {
  Sparkles,
  PenLine,
  Type,
  Sliders,
  Grid,
  RotateCcw,
  Check,
  Plus,
} from 'lucide-react';
import { CardPicker } from './CardPicker';
import { FontPicker } from './FontPicker';
import { StudioSection } from './ui/StudioSection';
import { COLOR_SWATCHES } from '../data/fonts';
import { cn } from '../lib/cn';
import type { CardTemplate, PresetPosition, SignatureState } from '../types/postcard';

export interface ControlsPanelProps {
  templates: CardTemplate[];
  selectedCard: CardTemplate | null;
  onSelectCard: (template: CardTemplate) => void;
  signature: SignatureState;
  onChangeSignature: (patch: Partial<SignatureState>) => void;
  onApplyPreset: (preset: PresetPosition) => void;
  onResetPosition: () => void;
  className?: string;
}

export const PRESET_BUTTONS: { id: PresetPosition; label: string; icon: string }[] = [
  { id: 'top-left', label: 'Позиция: Левый верхний угол', icon: '↖' },
  { id: 'top-center', label: 'Позиция: Сверху по центру', icon: '↑' },
  { id: 'top-right', label: 'Позиция: Правый верхний угол', icon: '↗' },
  { id: 'center-left', label: 'Позиция: Слева по центру', icon: '←' },
  { id: 'center', label: 'Позиция: По центру', icon: '•' },
  { id: 'center-right', label: 'Позиция: Справа по центру', icon: '→' },
  { id: 'bottom-left', label: 'Позиция: Левый нижний угол', icon: '↙' },
  { id: 'bottom-center', label: 'Позиция: Снизу по центру', icon: '↓' },
  { id: 'bottom-right', label: 'Позиция: Правый нижний угол', icon: '↘' },
];

/**
 * Editorial studio controls panel housing the 5 core customization sections:
 * 1. Card Picker ("Выберите открытку")
 * 2. Signature Text Inputs ("Подпись")
 * 3. Font Selection ("Шрифт")
 * 4. Typography & Color Styling ("Оформление")
 * 5. 3x3 Positioning & Reset ("Положение")
 */
export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  templates,
  selectedCard,
  onSelectCard,
  signature,
  onChangeSignature,
  onApplyPreset,
  onResetPosition,
  className = '',
}) => {
  return (
    <div
      data-testid="controls-panel"
      className={cn('flex flex-col gap-6', className)}
    >
      {/* 1. Секция: Выберите открытку */}
      <StudioSection
        testId="controls-section-card"
        title="Выберите открытку"
        icon={<Sparkles className="w-4 h-4" />}
        rightSlot={
          <span className="text-xs bg-terracotta/10 text-terracotta px-2.5 py-0.5 rounded-full font-medium">
            {templates.length}
          </span>
        }
      >
        <CardPicker
          templates={templates}
          selectedId={selectedCard?.id ?? null}
          onSelect={onSelectCard}
        />
      </StudioSection>

      {/* 2. Секция: Подпись */}
      <StudioSection
        testId="controls-section-signature"
        title="Подпись"
        icon={<PenLine className="w-4 h-4" />}
      >
        {/* Input: Кому */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="signature-to-input"
              className="text-xs font-medium text-graphite/75 uppercase tracking-wider"
            >
              Кому
            </label>
            <span
              data-testid="signature-to-counter"
              className="text-[11px] font-mono text-graphite/50"
            >
              {signature.to.length}/80
            </span>
          </div>
          <input
            id="signature-to-input"
            type="text"
            maxLength={80}
            value={signature.to}
            onChange={(e) => onChangeSignature({ to: e.target.value })}
            placeholder="Например: Любимой маме"
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-graphite/15 text-sm text-graphite placeholder:text-graphite/40 focus:outline-none focus:ring-2 focus:ring-terracotta/50 focus:border-terracotta transition-all"
          />
        </div>

        {/* Input: От кого */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="signature-from-input"
              className="text-xs font-medium text-graphite/75 uppercase tracking-wider"
            >
              От кого
            </label>
            <span
              data-testid="signature-from-counter"
              className="text-[11px] font-mono text-graphite/50"
            >
              {signature.from.length}/80
            </span>
          </div>
          <input
            id="signature-from-input"
            type="text"
            maxLength={80}
            value={signature.from}
            onChange={(e) => onChangeSignature({ from: e.target.value })}
            placeholder="Например: С любовью, Анна"
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-graphite/15 text-sm text-graphite placeholder:text-graphite/40 focus:outline-none focus:ring-2 focus:ring-terracotta/50 focus:border-terracotta transition-all"
          />
        </div>
      </StudioSection>

      {/* 3. Секция: Шрифт */}
      <StudioSection
        testId="controls-section-font"
        title="Шрифт"
        icon={<Type className="w-4 h-4" />}
      >
        <FontPicker
          selectedFontId={signature.fontId}
          onSelect={(fontId) => onChangeSignature({ fontId })}
        />
      </StudioSection>

      {/* 4. Секция: Оформление */}
      <StudioSection
        testId="controls-section-styling"
        title="Оформление"
        icon={<Sliders className="w-4 h-4" />}
        className="gap-5"
      >
        {/* Размер текста */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="font-size-slider"
              className="text-xs font-medium text-graphite/75 uppercase tracking-wider"
            >
              Размер текста
            </label>
            <span
              data-testid="font-size-display"
              className="text-xs font-mono font-medium text-terracotta"
            >
              {signature.fontSizePct}%
            </span>
          </div>
          <input
            id="font-size-slider"
            type="range"
            min={2.5}
            max={9}
            step={0.1}
            value={signature.fontSizePct}
            onChange={(e) =>
              onChangeSignature({ fontSizePct: parseFloat(e.target.value) })
            }
            className="w-full h-2 bg-graphite/10 rounded-lg appearance-none cursor-pointer accent-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/60"
          />
        </div>

        {/* Цветовые свотчи + кастомный цвет */}
        <div className="space-y-2">
          <span className="text-xs font-medium text-graphite/75 uppercase tracking-wider block">
            Цвет чернил
          </span>
          <div className="flex items-center gap-2.5 flex-wrap">
            {COLOR_SWATCHES.map((swatch) => {
              const isSelected =
                signature.color.toLowerCase() === swatch.value.toLowerCase();
              return (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() => onChangeSignature({ color: swatch.value })}
                  aria-label={swatch.name}
                  title={swatch.name}
                  className={cn(
                    'relative w-8 h-8 rounded-full border transition-all duration-150 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/60 focus-visible:ring-offset-2 focus-visible:ring-offset-cream',
                    isSelected
                      ? 'ring-2 ring-offset-2 ring-terracotta ring-offset-cream scale-110 shadow-sm'
                      : 'hover:scale-105 border-graphite/15 hover:border-graphite/30'
                  )}
                  style={{ backgroundColor: swatch.value }}
                >
                  {isSelected && (
                    <Check
                      className={cn(
                        'w-4 h-4',
                        swatch.value === '#FFFFFF' ? 'text-black' : 'text-white'
                      )}
                      aria-hidden="true"
                      strokeWidth={2.5}
                    />
                  )}
                </button>
              );
            })}

            {/* Custom Color Input */}
            <div className="relative inline-flex items-center">
              <label
                htmlFor="custom-color-picker"
                title="Выбрать свой цвет"
                className="relative w-8 h-8 rounded-full border border-graphite/20 flex items-center justify-center cursor-pointer hover:scale-105 transition-all overflow-hidden bg-linear-to-tr from-rose-400 via-amber-300 to-teal-400 shadow-sm focus-within:ring-2 focus-within:ring-terracotta focus-within:ring-offset-2"
              >
                <input
                  id="custom-color-picker"
                  type="color"
                  aria-label="Выбрать свой цвет"
                  value={signature.color}
                  onChange={(e) => onChangeSignature({ color: e.target.value })}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <Plus
                  className="w-3.5 h-3.5 text-white drop-shadow-sm pointer-events-none"
                  aria-hidden="true"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Тумблер: Тень текста */}
        <div className="flex items-center justify-between pt-3 border-t border-graphite/10 text-xs text-graphite font-medium">
          <label
            htmlFor="text-shadow-toggle"
            className="flex items-center gap-1.5 cursor-pointer"
          >
            <span>Тень текста</span>
            <span className="text-[11px] text-graphite/50">(контраст)</span>
          </label>
          <div className="relative inline-flex items-center">
            <input
              id="text-shadow-toggle"
              type="checkbox"
              checked={signature.textShadow}
              onChange={(e) => onChangeSignature({ textShadow: e.target.checked })}
              className="absolute inset-0 z-10 w-full h-full opacity-0 cursor-pointer peer"
            />
            <span
              aria-hidden="true"
              className="w-10 h-6 bg-graphite/15 peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-terracotta/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-terracotta"
            />
          </div>
        </div>
      </StudioSection>

      {/* 5. Секция: Положение */}
      <StudioSection
        testId="controls-section-position"
        title="Положение"
        icon={<Grid className="w-4 h-4" />}
        rightSlot={
          <button
            type="button"
            onClick={onResetPosition}
            aria-label="Сбросить позицию"
            className="text-xs text-terracotta hover:text-terracotta/80 flex items-center gap-1.5 font-medium cursor-pointer transition-colors px-2 py-1 rounded-lg hover:bg-terracotta/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/60"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Сбросить</span>
          </button>
        }
      >
        {/* 3x3 Preset Grid */}
        <div
          data-testid="preset-position-grid"
          className="grid grid-cols-3 gap-2 w-44 mx-auto"
        >
          {PRESET_BUTTONS.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => onApplyPreset(btn.id)}
              aria-label={btn.label}
              title={btn.label}
              className="h-10 rounded-xl bg-cream/80 hover:bg-terracotta/15 hover:text-terracotta border border-graphite/10 text-sm font-medium flex items-center justify-center transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/60"
            >
              {btn.icon}
            </button>
          ))}
        </div>

        <div className="text-center text-xs font-mono text-graphite/50 pt-1">
          X: {signature.xPct}% • Y: {signature.yPct}%
        </div>
      </StudioSection>
    </div>
  );
};

