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
      <section
        data-testid="controls-section-card"
        className="bg-white/75 backdrop-blur-md border border-[#1F1B16]/10 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(31,27,22,0.06)] flex flex-col gap-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#1F1B16]/10">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C56A4A]" aria-hidden="true" />
            <h2 className="text-base font-serif font-medium text-[#1F1B16]">
              Выберите открытку
            </h2>
          </div>
          <span className="text-xs bg-[#C56A4A]/10 text-[#C56A4A] px-2.5 py-0.5 rounded-full font-medium">
            {templates.length}
          </span>
        </div>

        <CardPicker
          templates={templates}
          selectedId={selectedCard?.id ?? null}
          onSelect={onSelectCard}
        />
      </section>

      {/* 2. Секция: Подпись */}
      <section
        data-testid="controls-section-signature"
        className="bg-white/75 backdrop-blur-md border border-[#1F1B16]/10 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(31,27,22,0.06)] flex flex-col gap-4"
      >
        <div className="flex items-center gap-2 pb-3 border-b border-[#1F1B16]/10">
          <PenLine className="w-4 h-4 text-[#C56A4A]" aria-hidden="true" />
          <h2 className="text-base font-serif font-medium text-[#1F1B16]">
            Подпись
          </h2>
        </div>

        {/* Input: Кому */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="signature-to-input"
              className="text-xs font-medium text-[#1F1B16]/75 uppercase tracking-wider"
            >
              Кому
            </label>
            <span
              data-testid="signature-to-counter"
              className="text-[11px] font-mono text-[#1F1B16]/50"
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
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F2EA]/60 border border-[#1F1B16]/15 text-sm text-[#1F1B16] placeholder:text-[#1F1B16]/40 focus:outline-none focus:ring-2 focus:ring-[#C56A4A]/50 focus:border-[#C56A4A] transition-all"
          />
        </div>

        {/* Input: От кого */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="signature-from-input"
              className="text-xs font-medium text-[#1F1B16]/75 uppercase tracking-wider"
            >
              От кого
            </label>
            <span
              data-testid="signature-from-counter"
              className="text-[11px] font-mono text-[#1F1B16]/50"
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
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F2EA]/60 border border-[#1F1B16]/15 text-sm text-[#1F1B16] placeholder:text-[#1F1B16]/40 focus:outline-none focus:ring-2 focus:ring-[#C56A4A]/50 focus:border-[#C56A4A] transition-all"
          />
        </div>
      </section>

      {/* 3. Секция: Шрифт */}
      <section
        data-testid="controls-section-font"
        className="bg-white/75 backdrop-blur-md border border-[#1F1B16]/10 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(31,27,22,0.06)] flex flex-col gap-4"
      >
        <div className="flex items-center gap-2 pb-3 border-b border-[#1F1B16]/10">
          <Type className="w-4 h-4 text-[#C56A4A]" aria-hidden="true" />
          <h2 className="text-base font-serif font-medium text-[#1F1B16]">
            Шрифт
          </h2>
        </div>

        <FontPicker
          selectedFontId={signature.fontId}
          onSelect={(fontId) => onChangeSignature({ fontId })}
        />
      </section>

      {/* 4. Секция: Оформление */}
      <section
        data-testid="controls-section-styling"
        className="bg-white/75 backdrop-blur-md border border-[#1F1B16]/10 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(31,27,22,0.06)] flex flex-col gap-5"
      >
        <div className="flex items-center gap-2 pb-3 border-b border-[#1F1B16]/10">
          <Sliders className="w-4 h-4 text-[#C56A4A]" aria-hidden="true" />
          <h2 className="text-base font-serif font-medium text-[#1F1B16]">
            Оформление
          </h2>
        </div>

        {/* Размер текста */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="font-size-slider"
              className="text-xs font-medium text-[#1F1B16]/75 uppercase tracking-wider"
            >
              Размер текста
            </label>
            <span
              data-testid="font-size-display"
              className="text-xs font-mono font-medium text-[#C56A4A]"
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
            className="w-full h-2 bg-[#1F1B16]/10 rounded-lg appearance-none cursor-pointer accent-[#C56A4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C56A4A]/60"
          />
        </div>

        {/* Цветовые свотчи + кастомный цвет */}
        <div className="space-y-2">
          <span className="text-xs font-medium text-[#1F1B16]/75 uppercase tracking-wider block">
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
                    'relative w-8 h-8 rounded-full border transition-all duration-150 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C56A4A]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F2EA]',
                    isSelected
                      ? 'ring-2 ring-offset-2 ring-[#C56A4A] ring-offset-[#F7F2EA] scale-110 shadow-sm'
                      : 'hover:scale-105 border-[#1F1B16]/15 hover:border-[#1F1B16]/30'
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
                className="relative w-8 h-8 rounded-full border border-[#1F1B16]/20 flex items-center justify-center cursor-pointer hover:scale-105 transition-all overflow-hidden bg-gradient-to-tr from-rose-400 via-amber-300 to-teal-400 shadow-sm focus-within:ring-2 focus-within:ring-[#C56A4A] focus-within:ring-offset-2"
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
        <div className="flex items-center justify-between pt-3 border-t border-[#1F1B16]/10 text-xs text-[#1F1B16] font-medium">
          <label
            htmlFor="text-shadow-toggle"
            className="flex items-center gap-1.5 cursor-pointer"
          >
            <span>Тень текста</span>
            <span className="text-[11px] text-[#1F1B16]/50">(контраст)</span>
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
              className="w-10 h-6 bg-[#1F1B16]/15 peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-[#C56A4A]/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#C56A4A]"
            />
          </div>
        </div>
      </section>

      {/* 5. Секция: Положение */}
      <section
        data-testid="controls-section-position"
        className="bg-white/75 backdrop-blur-md border border-[#1F1B16]/10 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(31,27,22,0.06)] flex flex-col gap-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#1F1B16]/10">
          <div className="flex items-center gap-2">
            <Grid className="w-4 h-4 text-[#C56A4A]" aria-hidden="true" />
            <h2 className="text-base font-serif font-medium text-[#1F1B16]">
              Положение
            </h2>
          </div>
          <button
            type="button"
            onClick={onResetPosition}
            aria-label="Сбросить позицию"
            className="text-xs text-[#C56A4A] hover:text-[#C56A4A]/80 flex items-center gap-1.5 font-medium cursor-pointer transition-colors px-2 py-1 rounded-lg hover:bg-[#C56A4A]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C56A4A]/60"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Сбросить</span>
          </button>
        </div>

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
              className="h-10 rounded-xl bg-[#F7F2EA]/80 hover:bg-[#C56A4A]/15 hover:text-[#C56A4A] border border-[#1F1B16]/10 text-sm font-medium flex items-center justify-center transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C56A4A]/60"
            >
              {btn.icon}
            </button>
          ))}
        </div>

        <div className="text-center text-xs font-mono text-[#1F1B16]/50 pt-1">
          X: {signature.xPct}% • Y: {signature.yPct}%
        </div>
      </section>
    </div>
  );
};

