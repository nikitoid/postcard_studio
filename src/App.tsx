import React from 'react';
import { FONTS, COLOR_SWATCHES } from './data/fonts';
import { DEFAULT_POSITION } from './lib/geometry';

export const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F7F2EA] text-[#1F1B16] flex flex-col justify-between p-6 sm:p-12">
      <header className="max-w-4xl mx-auto w-full text-center py-8">
        <p className="text-xs tracking-[0.25em] uppercase text-[#C56A4A] font-semibold mb-2">
          Boutique Stationery & Editorial Art
        </p>
        <h1 className="text-4xl sm:text-5xl font-serif text-[#1F1B16] tracking-tight">
          Postcard Studio
        </h1>
        <p className="mt-3 text-sm text-[#1F1B16]/70 max-w-md mx-auto">
          Шаг 1: Архитектурное ядро, типографика и геометрия позиционирования инициализированы.
        </p>
      </header>

      <main className="max-w-4xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-8 my-auto">
        <section className="bg-white/70 backdrop-blur-sm border border-[#1F1B16]/10 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-serif mb-4 flex items-center justify-between">
            <span>Локальные шрифты (кириллица)</span>
            <span className="text-xs bg-[#C56A4A]/10 text-[#C56A4A] px-2 py-0.5 rounded-full font-sans font-medium">
              {FONTS.length} шрифтов
            </span>
          </h2>
          <div className="space-y-3">
            {FONTS.map((font) => (
              <div
                key={font.id}
                className="p-2.5 rounded-lg border border-black/5 bg-[#F7F2EA]/40 flex items-center justify-between text-sm"
              >
                <span className="font-medium">{font.name}</span>
                <span style={{ fontFamily: font.fontFamily }} className="text-base text-[#1F1B16]">
                  С любовью, открытка
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col justify-between gap-6">
          <div className="bg-white/70 backdrop-blur-sm border border-[#1F1B16]/10 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-serif mb-4">Палитра оттенков</h2>
            <div className="grid grid-cols-3 gap-3">
              {COLOR_SWATCHES.map((swatch) => (
                <div key={swatch.id} className="flex flex-col items-center p-2 rounded-lg bg-[#F7F2EA]/40 border border-black/5">
                  <span
                    className="w-7 h-7 rounded-full shadow-inner border border-black/10 mb-1"
                    style={{ backgroundColor: swatch.value }}
                  />
                  <span className="text-xs font-medium">{swatch.name}</span>
                  <span className="text-[10px] text-black/50 font-mono">{swatch.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white/70 backdrop-blur-sm border border-[#1F1B16]/10 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-serif mb-2">Геометрия подписи</h2>
            <p className="text-xs text-[#1F1B16]/70 mb-3">
              Координаты по умолчанию: <code>xPct: {DEFAULT_POSITION.xPct}%</code>, <code>yPct: {DEFAULT_POSITION.yPct}%</code>.
            </p>
            <div className="p-3 bg-[#2C4A3E]/10 text-[#2C4A3E] rounded-lg text-xs font-mono">
              ✓ Vitest окружение настроено, тесты геометрии и типографики готовы.
            </div>
          </div>
        </section>
      </main>

      <footer className="text-center py-6 text-xs text-[#1F1B16]/50">
        Postcard Studio • Step 1 Architecture & Core Foundation
      </footer>
    </div>
  );
};

export default App;
