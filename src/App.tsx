import React, { useState, useEffect, useRef } from 'react';
import { CardStage } from './components/CardStage';
import { ControlsPanel } from './components/ControlsPanel';
import { ExportButton } from './components/ExportButton';
import { ToastProvider } from './components/ToastProvider';
import { useCardTemplates } from './hooks/useCardTemplates';
import { FONTS } from './data/fonts';
import { getTemplateOrientation } from './data/cards';
import { DEFAULT_POSITION, getPresetCoordinates } from './lib/geometry';
import type { CardTemplate, Position, PresetPosition, SignatureState } from './types/postcard';
import type { StageDimensions } from './components/CardStage';
import { Sparkles } from 'lucide-react';

export const App: React.FC = () => {
  const templates = useCardTemplates();
  const [selectedCard, setSelectedCard] = useState<CardTemplate | null>(templates[0] ?? null);
  const cardContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!selectedCard && templates.length > 0) {
      setSelectedCard(templates[0]);
    }
  }, [templates, selectedCard]);

  const [signature, setSignature] = useState<SignatureState>({
    to: '',
    from: '',
    fontId: FONTS[0].id,
    fontSizePct: 4.5,
    color: '#1F1B16',
    textShadow: true,
    xPct: DEFAULT_POSITION.xPct,
    yPct: DEFAULT_POSITION.yPct,
  });

  const [stageDimensions, setStageDimensions] = useState<StageDimensions>({
    stageWidth: 600,
    stageHeight: 800,
    blockWidth: 160,
    blockHeight: 60,
    naturalWidth: 1200,
    naturalHeight: 1600,
  });

  const handleSelectCard = (template: CardTemplate) => {
    if (selectedCard?.id === template.id) return;

    const currentOrientation = getTemplateOrientation(selectedCard);
    const nextOrientation = getTemplateOrientation(template);

    setSelectedCard(template);

    // If orientation changed, reset position to DEFAULT_POSITION;
    // Otherwise keep custom position and all input fields
    if (currentOrientation !== nextOrientation) {
      setSignature((prev) => ({
        ...prev,
        xPct: DEFAULT_POSITION.xPct,
        yPct: DEFAULT_POSITION.yPct,
      }));
    }
  };

  const handleChangeSignature = (patch: Partial<SignatureState>) => {
    setSignature((prev) => ({ ...prev, ...patch }));
  };

  const handlePositionChange = (pos: Position) => {
    setSignature((prev) => ({
      ...prev,
      xPct: Math.round(pos.xPct * 10) / 10,
      yPct: Math.round(pos.yPct * 10) / 10,
    }));
  };

  const handleApplyPreset = (preset: PresetPosition) => {
    const newPos = getPresetCoordinates(
      preset,
      stageDimensions.blockWidth,
      stageDimensions.blockHeight,
      stageDimensions.stageWidth,
      stageDimensions.stageHeight,
      6
    );
    setSignature((prev) => ({
      ...prev,
      xPct: Math.round(newPos.xPct * 10) / 10,
      yPct: Math.round(newPos.yPct * 10) / 10,
    }));
  };

  const handleResetPosition = () => {
    setSignature((prev) => ({
      ...prev,
      xPct: DEFAULT_POSITION.xPct,
      yPct: DEFAULT_POSITION.yPct,
    }));
  };

  return (
    <div className="min-h-screen bg-[#F7F2EA] text-[#1F1B16] flex flex-col justify-between p-4 sm:p-8 lg:p-12 pb-28 sm:pb-32 lg:pb-12">
      {/* Toast notifications container */}
      <ToastProvider />

      {/* Header */}
      <header className="max-w-6xl mx-auto w-full text-center py-6 sm:py-8">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#C56A4A]/10 via-[#C9A227]/15 to-[#C56A4A]/10 border border-[#C9A227]/30 text-[#C56A4A] text-xs font-semibold tracking-widest uppercase mb-3 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-[#C9A227]" aria-hidden="true" />
          <span className="text-[#1F1B16]/80 font-medium">Boutique Stationery Studio</span>
        </div>
        <h1
          className="text-4xl sm:text-5xl font-serif text-[#1F1B16] tracking-tight"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Postcard Studio
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#1F1B16]/70 max-w-lg mx-auto font-sans leading-relaxed">
          Создавайте и оформляйте персональные открытки с авторской кириллической типографикой
        </p>
      </header>

      {/* Main Studio Area: Responsive Desktop vs Mobile layout */}
      <main className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-8">
        {/* Left Column (Desktop) / Second Section (Mobile): Controls Panel */}
        <div className="order-2 lg:order-1 w-full">
          <ControlsPanel
            templates={templates}
            selectedCard={selectedCard}
            onSelectCard={handleSelectCard}
            signature={signature}
            onChangeSignature={handleChangeSignature}
            onApplyPreset={handleApplyPreset}
            onResetPosition={handleResetPosition}
          />
        </div>

        {/* Right Column (Desktop) / First Section (Mobile): Active Card Stage & Desktop CTA */}
        <div className="order-1 lg:order-2 w-full">
          <div className="lg:sticky lg:top-8 flex flex-col gap-6">
            <CardStage
              stageRef={cardContainerRef}
              template={selectedCard}
              signature={signature}
              onPositionChange={handlePositionChange}
              onStageDimensionsChange={setStageDimensions}
            />

            {/* Desktop Export Button */}
            <div className="hidden lg:block" data-testid="desktop-export-container">
              <ExportButton
                targetRef={cardContainerRef}
                to={signature.to}
                from={signature.from}
                stageDimensions={stageDimensions}
                templateName={selectedCard?.name}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Sticky Bottom Export Bar */}
      <div
        data-testid="mobile-export-bar"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 p-4 bg-[#F7F2EA]/90 backdrop-blur-md border-t border-[#1F1B16]/10 shadow-[0_-4px_24px_rgba(31,27,22,0.08)]"
      >
        <div className="max-w-md mx-auto">
          <ExportButton
            targetRef={cardContainerRef}
            to={signature.to}
            from={signature.from}
            stageDimensions={stageDimensions}
            templateName={selectedCard?.name}
            showShare={true}
          />
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center py-8 text-xs text-[#1F1B16]/50">
        Postcard Studio • Редакционная студия открыток • {new Date().getFullYear()}
      </footer>
    </div>
  );
};

export default App;
