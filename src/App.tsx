import React, { useRef } from 'react';
import { CardStage } from './components/CardStage';
import { ControlsPanel } from './components/ControlsPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExportButton } from './components/ExportButton';
import { ToastProvider } from './components/ToastProvider';
import { usePostcardEditor } from './hooks/usePostcardEditor';

export const App: React.FC = () => {
  const cardContainerRef = useRef<HTMLDivElement | null>(null);
  const {
    templates,
    activeCard,
    signature,
    stageDimensions,
    setStageDimensions,
    handleSelectCard,
    handleChangeSignature,
    handlePositionChange,
    handleApplyPreset,
    handleResetPosition,
  } = usePostcardEditor();

  return (
    <div className="min-h-screen bg-cream text-graphite flex flex-col justify-between p-4 sm:p-8 lg:p-12 pb-28 sm:pb-32 lg:pb-12">
      {/* Toast notifications container */}
      <ToastProvider />

      {/* Header */}
      <header className="max-w-6xl mx-auto w-full text-center py-6 sm:py-8">
        <h1 className="text-4xl sm:text-5xl font-serif text-graphite tracking-tight">
          Студия открыток
        </h1>
        <p className="mt-2 text-sm sm:text-base text-graphite/70 max-w-lg mx-auto font-sans leading-relaxed">
          Создавайте и оформляйте персональные открытки с авторской кириллической типографикой
        </p>
      </header>

      {/* Main Studio Area: Responsive Desktop vs Mobile layout */}
      <ErrorBoundary>
        <main className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-8">
          {/* Left Column (Desktop) / Second Section (Mobile): Controls Panel */}
          <div className="order-2 lg:order-1 w-full">
            <ControlsPanel
              templates={templates}
              selectedCard={activeCard}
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
                template={activeCard}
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
                  templateName={activeCard?.name}
                />
              </div>
            </div>
          </div>
        </main>
      </ErrorBoundary>

      {/* Mobile Sticky Bottom Export Bar */}
      <div
        data-testid="mobile-export-bar"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 p-4 bg-cream/90 backdrop-blur-md border-t border-graphite/10 shadow-[0_-4px_24px_rgba(31,27,22,0.08)]"
      >
        <div className="max-w-md mx-auto">
          <ExportButton
            targetRef={cardContainerRef}
            to={signature.to}
            from={signature.from}
            stageDimensions={stageDimensions}
            templateName={activeCard?.name}
            showShare={true}
          />
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center py-8 text-xs text-graphite/50">
        Студия открыток • Авторская полиграфия • {new Date().getFullYear()}
      </footer>
    </div>
  );
};

export default App;
