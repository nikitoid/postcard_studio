import React, { useState } from 'react';
import { CardPicker } from './components/CardPicker';
import { useCardTemplates } from './hooks/useCardTemplates';
import { useImageDimensions } from './hooks/useImageDimensions';
import { FONTS, COLOR_SWATCHES } from './data/fonts';
import type { CardTemplate } from './types/postcard';
import { Sparkles, Image as ImageIcon } from 'lucide-react';

export const App: React.FC = () => {
  const templates = useCardTemplates();
  const [selectedCard, setSelectedCard] = useState<CardTemplate | null>(templates[0] ?? null);
  const { width, height, orientation, isLoading } = useImageDimensions(selectedCard?.src);

  return (
    <div className="min-h-screen bg-[#F7F2EA] text-[#1F1B16] flex flex-col justify-between p-4 sm:p-8 lg:p-12">
      {/* Header */}
      <header className="max-w-6xl mx-auto w-full text-center py-6 sm:py-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C56A4A]/10 text-[#C56A4A] text-xs font-semibold tracking-widest uppercase mb-3">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Boutique Stationery Studio</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-serif text-[#1F1B16] tracking-tight">
          Postcard Studio
        </h1>
        <p className="mt-2 text-sm text-[#1F1B16]/70 max-w-lg mx-auto">
          Шаг 2: Каталог открыток, адаптивный холст и дизайн-система Warm Editorial
        </p>
      </header>

      {/* Main Studio Area */}
      <main className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start my-auto">
        {/* Left Column: Card Gallery Picker */}
        <section className="lg:col-span-5 bg-white/75 backdrop-blur-md border border-[#1F1B16]/10 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(31,27,22,0.06)] flex flex-col gap-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#1F1B16]/10">
            <div>
              <h2 className="text-lg font-serif font-medium text-[#1F1B16]">
                Галерея открыток
              </h2>
              <p className="text-xs text-[#1F1B16]/60">
                Автозагрузка из <code>src/assets/cards/</code>
              </p>
            </div>
            <span className="text-xs bg-[#C56A4A]/10 text-[#C56A4A] px-2.5 py-1 rounded-full font-medium">
              {templates.length} шаблона
            </span>
          </div>

          <CardPicker
            templates={templates}
            selectedId={selectedCard?.id ?? null}
            onSelect={(template) => setSelectedCard(template)}
          />
        </section>

        {/* Right Column: Active Card Preview & Dimensions */}
        <section className="lg:col-span-7 flex flex-col gap-6">
          {/* Active Card Preview Canvas */}
          <div className="bg-white/75 backdrop-blur-md border border-[#1F1B16]/10 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(31,27,22,0.06)] flex flex-col items-center">
            <div className="w-full flex items-center justify-between pb-4 mb-4 border-b border-[#1F1B16]/10 text-xs">
              <span className="font-serif font-medium text-sm text-[#1F1B16] flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-[#C56A4A]" aria-hidden="true" />
                {selectedCard?.name ?? 'Открытка не выбрана'}
              </span>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-[#1F1B16]/5 font-mono text-[#1F1B16]/70">
                  {width} × {height} px
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#C9A227]/15 text-[#917112] font-medium capitalize">
                  {orientation === 'landscape' ? 'Альбомная' : orientation === 'portrait' ? 'Портретная' : 'Квадрат'}
                </span>
              </div>
            </div>

            {/* Canvas Container */}
            <div className="relative w-full flex items-center justify-center p-4 bg-[#F7F2EA]/60 rounded-xl border border-[#1F1B16]/5 overflow-hidden">
              {selectedCard ? (
                <div
                  className={`relative max-w-full max-h-[500px] shadow-[0_12px_28px_-6px_rgba(31,27,22,0.15)] rounded-lg overflow-hidden transition-all duration-300 ${
                    isLoading ? 'opacity-50' : 'opacity-100'
                  }`}
                  style={{
                    aspectRatio: `${width} / ${height}`,
                  }}
                >
                  <img
                    src={selectedCard.src}
                    alt={selectedCard.name}
                    className="w-full h-full object-contain pointer-events-none select-none"
                  />
                </div>
              ) : (
                <div className="py-20 text-xs text-[#1F1B16]/50">
                  Выберите шаблон открытки в галерее слева
                </div>
              )}
            </div>
          </div>

          {/* Typography & Swatches Recap */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Cyrillic Fonts Preview */}
            <div className="bg-white/75 backdrop-blur-md border border-[#1F1B16]/10 rounded-2xl p-4 shadow-sm">
              <h3 className="text-xs font-serif font-semibold uppercase tracking-wider text-[#1F1B16]/70 mb-2">
                Шрифты студии ({FONTS.length})
              </h3>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {FONTS.map((font) => (
                  <div
                    key={font.id}
                    className="px-2.5 py-1 rounded bg-[#F7F2EA]/50 flex items-center justify-between text-xs"
                  >
                    <span className="text-[#1F1B16]/70 text-[11px]">{font.name}</span>
                    <span style={{ fontFamily: font.fontFamily }} className="text-[#1F1B16] text-xs">
                      С любовью
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Inks Palette */}
            <div className="bg-white/75 backdrop-blur-md border border-[#1F1B16]/10 rounded-2xl p-4 shadow-sm">
              <h3 className="text-xs font-serif font-semibold uppercase tracking-wider text-[#1F1B16]/70 mb-2">
                Чернила подписи
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {COLOR_SWATCHES.map((swatch) => (
                  <div
                    key={swatch.id}
                    className="flex flex-col items-center p-1.5 rounded bg-[#F7F2EA]/50 border border-black/5"
                  >
                    <span
                      className="w-5 h-5 rounded-full shadow-sm border border-black/10 mb-1"
                      style={{ backgroundColor: swatch.value }}
                    />
                    <span className="text-[10px] font-medium truncate max-w-full">
                      {swatch.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-xs text-[#1F1B16]/50">
        Postcard Studio • Step 2: Gallery & Adaptive Canvas Complete
      </footer>
    </div>
  );
};

export default App;
