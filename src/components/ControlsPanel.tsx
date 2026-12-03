import React, { useState } from 'react';
import {
  Sparkles,
  PenLine,
  Type,
  Sliders,
  Grid,
  RotateCcw,
  Check,
  Plus,
  AlignLeft,
  AlignCenter,
  AlignRight,
} from 'lucide-react';
import { CardPicker } from './CardPicker';
import { FontPicker } from './FontPicker';
import { StudioSection } from './ui/StudioSection';
import { COLOR_SWATCHES, FONTS } from '../data/fonts';
import { getPresetCoordinates } from '../lib/geometry';
import { cn } from '../lib/cn';
import type { StageDimensions } from './CardStage';
import type {
  CardTemplate,
  PresetPosition,
  SignatureState,
  SignatureTextAlign,
} from '../types/postcard';

export interface ControlsPanelProps {
  templates: CardTemplate[];
  selectedCard: CardTemplate | null;
  onSelectCard: (template: CardTemplate) => void;
  signature: SignatureState;
  onChangeSignature: (patch: Partial<SignatureState>) => void;
  onApplyPreset: (preset: PresetPosition) => void;
  onResetPosition: () => void;
  stageDimensions?: StageDimensions;
  className?: string;
}

type MobileTabId = 'card' | 'signature' | 'font' | 'styling' | 'position';

const MOBILE_TABS: { id: MobileTabId; label: string }[] = [
  { id: 'card', label: 'Открытка' },
  { id: 'signature', label: 'Текст' },
  { id: 'font', label: 'Шрифт' },
  { id: 'styling', label: 'Стиль' },
  { id: 'position', label: 'Позиция' },
];

const ALIGN_OPTIONS: { id: SignatureTextAlign; label: string; icon: React.ReactNode }[] = [
  { id: 'left', label: 'По левому краю', icon: <AlignLeft className="w-4 h-4" aria-hidden="true" /> },
  { id: 'center', label: 'По центру', icon: <AlignCenter className="w-4 h-4" aria-hidden="true" /> },
  { id: 'right', label: 'По правому краю', icon: <AlignRight className="w-4 h-4" aria-hidden="true" /> },
];

const DEFAULT_STAGE_DIMENSIONS: StageDimensions = {
  stageWidth: 600,
  stageHeight: 800,
  blockWidth: 160,
  blockHeight: 60,
  naturalWidth: 1200,
  naturalHeight: 1600,
};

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
  stageDimensions = DEFAULT_STAGE_DIMENSIONS,
  className = '',
}) => {
  const [activeTab, setActiveTab] = useState<MobileTabId>('card');

  const isCustomColor = !COLOR_SWATCHES.some(
    (swatch) => swatch.value.toLowerCase() === signature.color.toLowerCase()
  );

  const liveFontPreviewText =
    signature.to.trim() || signature.from.trim() || 'С любовью';

  const activeFontName =
    FONTS.find((f) => f.id === signature.fontId)?.name ?? FONTS[0].name;

  return (
    <div
      data-testid="controls-panel"
      className={cn('flex flex-col gap-6', className)}
    >
      {/* Mobile Compact Tab Bar (< 1024px) */}
      <div className="relative lg:hidden">
        <div
          role="tablist"
          aria-label="Разделы редактора"
          data-testid="mobile-controls-tabs"
          className="ps-tablist-scroll flex items-center gap-2 overflow-x-auto px-1 py-1"
        >
          {MOBILE_TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'min-h-[45px] px-4 rounded-full text-xs font-semibold shrink-0 whitespace-nowrap transition-colors duration-160 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-archive-accent/35',
                  isSelected
                    ? 'bg-archive-accent text-white shadow-xs'
                    : 'bg-archive-surface text-archive-text border border-archive-border-subtle hover:bg-archive-surface-hover'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-linear-to-r from-white to-transparent sm:hidden"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-4 bg-linear-to-l from-white to-transparent sm:hidden"
        />
      </div>

      {/* Left Column (Desktop col 1): 1. Секция Выберите открытку */}
      <div
        className={cn(
          'flex flex-col gap-5 lg:col-start-1 lg:row-start-1',
          activeTab !== 'card' && 'hidden lg:flex'
        )}
      >
        <StudioSection
          testId="controls-section-card"
          title="Выберите открытку"
          icon={<Sparkles className="w-4 h-4" />}
          rightSlot={
            <span className="text-xs bg-white border border-archive-border text-archive-accent px-2.5 py-0.5 rounded-full font-semibold">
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
      </div>

      {/* Right Column (Desktop col 3): 2–5. Подпись, Шрифт, Оформление, Положение */}
      <div
        className={cn(
          'flex flex-col gap-5 lg:col-start-3 lg:row-start-1',
          activeTab === 'card' && 'hidden lg:flex'
        )}
      >
        {/* 2. Секция: Подпись */}
        <StudioSection
          testId="controls-section-signature"
          title="Подпись"
          icon={<PenLine className="w-4 h-4" />}
          className={cn(activeTab !== 'signature' && 'hidden lg:flex')}
        >
        {/* Input: Кому */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="signature-to-input"
              className="text-xs font-semibold text-archive-text-secondary uppercase tracking-wider"
            >
              Кому
            </label>
            <span
              data-testid="signature-to-counter"
              className="text-[11px] font-mono text-archive-text-muted"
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
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-archive-border text-sm text-archive-text placeholder:text-archive-text-muted/70 focus:outline-none focus:ring-2 focus:ring-archive-accent/35 focus:border-archive-accent transition-all"
          />
        </div>

        {/* Input: От кого */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="signature-from-input"
              className="text-xs font-semibold text-archive-text-secondary uppercase tracking-wider"
            >
              От кого
            </label>
            <span
              data-testid="signature-from-counter"
              className="text-[11px] font-mono text-archive-text-muted"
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
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-archive-border text-sm text-archive-text placeholder:text-archive-text-muted/70 focus:outline-none focus:ring-2 focus:ring-archive-accent/35 focus:border-archive-accent transition-all"
          />
        </div>
      </StudioSection>

      {/* 3. Секция: Шрифт */}
      <StudioSection
        testId="controls-section-font"
        title="Шрифт"
        icon={<Type className="w-4 h-4" />}
        collapsible={true}
        defaultOpen={false}
        summary={activeFontName}
        className={cn(activeTab !== 'font' && 'hidden lg:flex')}
      >
        <FontPicker
          selectedFontId={signature.fontId}
          previewText={liveFontPreviewText}
          onSelect={(fontId) => onChangeSignature({ fontId })}
        />
      </StudioSection>

      {/* 4. Секция: Оформление */}
      <StudioSection
        testId="controls-section-styling"
        title="Оформление"
        icon={<Sliders className="w-4 h-4" />}
        collapsible={true}
        defaultOpen={true}
        summary={
          <>
            <span
              className="w-2.5 h-2.5 rounded-full border border-archive-border shrink-0"
              style={{ backgroundColor: signature.color }}
            />
            <span>{signature.fontSizePct}%</span>
          </>
        }
        contentClassName="gap-5"
        className={cn(activeTab !== 'styling' && 'hidden lg:flex')}
      >
        {/* Размер текста */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="font-size-slider"
              className="text-xs font-semibold text-archive-text-secondary uppercase tracking-wider"
            >
              Размер текста
            </label>
            <span
              data-testid="font-size-display"
              className="text-xs font-mono font-semibold text-archive-accent"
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
            className="w-full h-2 bg-archive-border rounded-lg appearance-none cursor-pointer accent-archive-accent focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-archive-accent/35"
          />
        </div>

        {/* Выравнивание текста */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-archive-text-secondary uppercase tracking-wider block">
            Выравнивание текста
          </span>
          <div
            role="group"
            aria-label="Выравнивание текста"
            data-testid="text-align-group"
            className="grid grid-cols-3 gap-2"
          >
            {ALIGN_OPTIONS.map((opt) => {
              const isSelected = signature.textAlign === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeSignature({ textAlign: opt.id })}
                  aria-label={opt.label}
                  aria-pressed={isSelected}
                  className={cn(
                    'min-h-[45px] rounded-full border flex items-center justify-center transition-colors duration-160 cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-archive-accent/35',
                    isSelected
                      ? 'bg-archive-accent-soft border-archive-accent text-archive-accent'
                      : 'bg-white border-archive-border text-archive-text-secondary hover:bg-archive-surface-hover'
                  )}
                >
                  {opt.icon}
                </button>
              );
            })}
          </div>
        </div>

        {/* Цветовые свотчи + кастомный цвет */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-archive-text-secondary uppercase tracking-wider block">
            Цвет чернил
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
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
                  className="group relative w-11 h-11 min-w-11 min-h-11 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-archive-accent/35 focus-visible:ring-offset-2 focus-visible:ring-offset-archive-surface"
                >
                  <span
                    className={cn(
                      'w-8 h-8 rounded-full border transition-all duration-160 flex items-center justify-center',
                      isSelected
                        ? 'ring-2 ring-offset-2 ring-archive-accent ring-offset-archive-surface scale-105 shadow-xs border-transparent'
                        : 'border-archive-border group-hover:scale-105 group-hover:border-archive-text/40'
                    )}
                    style={{ backgroundColor: swatch.value }}
                  >
                    {isSelected && (
                      <Check
                        className={cn(
                          'w-4 h-4',
                          swatch.value === '#FFFFFF' ? 'text-archive-text' : 'text-white'
                        )}
                        aria-hidden="true"
                        strokeWidth={2.5}
                      />
                    )}
                  </span>
                </button>
              );
            })}

            {/* Custom Color Input */}
            <div className="relative inline-flex items-center">
              <label
                htmlFor="custom-color-picker"
                title="Выбрать свой цвет"
                data-testid="custom-color-label"
                data-custom-active={isCustomColor ? 'true' : 'false'}
                className="relative w-11 h-11 min-w-11 min-h-11 rounded-full flex items-center justify-center cursor-pointer focus-within:ring-3 focus-within:ring-archive-accent/35 focus-within:ring-offset-2 focus-within:ring-offset-archive-surface"
              >
                <input
                  id="custom-color-picker"
                  type="color"
                  aria-label="Выбрать свой цвет"
                  value={signature.color}
                  onChange={(e) => onChangeSignature({ color: e.target.value })}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    'w-8 h-8 rounded-full border border-archive-border flex items-center justify-center transition-all overflow-hidden shadow-xs pointer-events-none',
                    isCustomColor
                      ? 'ring-2 ring-offset-2 ring-archive-accent ring-offset-archive-surface scale-105'
                      : 'bg-linear-to-tr from-rose-400 via-amber-300 to-teal-400 hover:scale-105'
                  )}
                  style={isCustomColor ? { backgroundColor: signature.color } : undefined}
                >
                  <Plus
                    className="w-3.5 h-3.5 text-white drop-shadow-sm"
                    aria-hidden="true"
                  />
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Тумблер: Тень текста */}
        <div className="flex items-center justify-between pt-3 border-t border-archive-border text-xs text-archive-text font-medium">
          <label
            htmlFor="text-shadow-toggle"
            className="flex items-center gap-1.5 cursor-pointer"
          >
            <span>Тень текста</span>
            <span className="text-[11px] text-archive-text-muted">(контраст)</span>
          </label>
          <div className="relative inline-flex items-center min-w-11 min-h-11 justify-end">
            <input
              id="text-shadow-toggle"
              type="checkbox"
              checked={signature.textShadow}
              onChange={(e) => onChangeSignature({ textShadow: e.target.checked })}
              className="absolute inset-0 z-10 w-full h-full opacity-0 cursor-pointer peer"
            />
            <span
              aria-hidden="true"
              className="w-10 h-6 bg-archive-border peer-focus-visible:outline-none peer-focus-visible:ring-3 peer-focus-visible:ring-archive-accent/35 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:relative after:block after:top-0.5 after:left-0.5 after:bg-white after:border-archive-border after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-archive-accent"
            />
          </div>
        </div>
      </StudioSection>

      {/* 5. Секция: Положение */}
      <StudioSection
        testId="controls-section-position"
        title="Положение"
        icon={<Grid className="w-4 h-4" />}
        collapsible={true}
        defaultOpen={false}
        summary={`X: ${signature.xPct}% · Y: ${signature.yPct}%`}
        className={cn(activeTab !== 'position' && 'hidden lg:flex')}
        rightSlot={
          <button
            type="button"
            onClick={onResetPosition}
            aria-label="Сбросить позицию"
            className="text-xs text-archive-accent hover:text-archive-accent-hover flex items-center gap-1 font-semibold cursor-pointer transition-colors duration-160 px-2.5 py-1 min-h-9 rounded-full hover:bg-archive-accent-soft focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-archive-accent/35"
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
          {PRESET_BUTTONS.map((btn) => {
            const presetPos = getPresetCoordinates(
              btn.id,
              stageDimensions.blockWidth,
              stageDimensions.blockHeight,
              stageDimensions.stageWidth,
              stageDimensions.stageHeight,
              6
            );
            const isPresetActive =
              Math.abs(presetPos.xPct - signature.xPct) <= 0.5 &&
              Math.abs(presetPos.yPct - signature.yPct) <= 0.5;

            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => onApplyPreset(btn.id)}
                aria-label={btn.label}
                aria-pressed={isPresetActive}
                title={btn.label}
                className={cn(
                  'h-11 min-h-11 min-w-11 rounded-xl border text-sm font-medium flex items-center justify-center transition-all duration-160 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-archive-accent/35',
                  isPresetActive
                    ? 'bg-archive-accent-soft border-archive-accent text-archive-accent font-semibold'
                    : 'bg-white border-archive-border text-archive-text hover:bg-archive-accent-soft hover:text-archive-accent'
                )}
              >
                {btn.icon}
              </button>
            );
          })}
        </div>

        <div className="text-center text-xs font-mono text-archive-text-muted pt-1">
          X: {signature.xPct}% • Y: {signature.yPct}%
        </div>
      </StudioSection>
      </div>
    </div>
  );
};

