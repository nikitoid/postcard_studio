import React, { useState, useEffect } from 'react';
import { CardStage } from './components/CardStage';
import { ControlsPanel } from './components/ControlsPanel';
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
          Создавайте и оформляйте персональные открытки с авторской типографикой
        </p>
      </header>

      {/* Main Studio Area */}
      <main className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start my-auto">
        {/* Left Column: Full Controls Panel */}
        <div className="lg:col-span-5">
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

        {/* Right Column: Active Card Preview Stage */}
        <div className="lg:col-span-7 sticky top-8">
          <CardStage
            template={selectedCard}
            signature={signature}
            onPositionChange={handlePositionChange}
            onStageDimensionsChange={setStageDimensions}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-8 text-xs text-[#1F1B16]/50">
        Postcard Studio • Редакционная студия открыток • Warm Editorial Design System
      </footer>
    </div>
  );
};

export default App;
