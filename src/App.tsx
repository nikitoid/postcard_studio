import React, { useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { CardStage } from './components/CardStage';
import { ControlsPanel } from './components/ControlsPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExportButton } from './components/ExportButton';
import { ToastProvider } from './components/ToastProvider';
import { usePostcardEditor } from './hooks/usePostcardEditor';
import { cn } from './lib/cn';

export const App: React.FC = () => {
  const cardContainerRef = useRef<HTMLDivElement | null>(null);
  const [isPreviewCollapsed, setIsPreviewCollapsed] = useState(false);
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
    <div className="min-h-screen bg-linear-to-b from-cream to-[#F0E8DC] text-graphite flex flex-col justify-between p-4 sm:p-8 lg:p-12 pb-24 lg:pb-12">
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
        <main className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6 lg:gap-8">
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
              stageDimensions={stageDimensions}
            />
          </div>

          {/* Right Column (Desktop) / First Section (Mobile): Active Card Stage & Desktop CTA */}
          <div className="order-1 lg:order-2 w-full sticky top-2 z-20 lg:static">
            <div className="lg:sticky lg:top-8 flex flex-col gap-3 lg:gap-6">
              {/* Mobile Preview Toggle */}
              <div className="flex justify-end lg:hidden">
                <button
                  type="button"
                  data-testid="mobile-preview-toggle"
                  onClick={() => setIsPreviewCollapsed((prev) => !prev)}
                  aria-expanded={!isPreviewCollapsed}
                  className="inline-flex items-center gap-1.5 min-h-11 px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-md border border-graphite/10 text-xs font-medium text-graphite shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/60"
                >
                  {isPreviewCollapsed ? (
                    <>
                      <ChevronDown className="w-4 h-4 text-terracotta" aria-hidden="true" />
                      <span>Показать превью</span>
                    </>
                  ) : (
                    <>
                      <ChevronUp className="w-4 h-4 text-terracotta" aria-hidden="true" />
                      <span>Свернуть превью</span>
                    </>
                  )}
                </button>
              </div>

              <div className={cn(isPreviewCollapsed && 'hidden lg:block')}>
                <CardStage
                  stageRef={cardContainerRef}
                  template={activeCard}
                  signature={signature}
                  onPositionChange={handlePositionChange}
                  onStageDimensionsChange={setStageDimensions}
                />
              </div>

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
      <footer className="text-center py-6 text-xs text-graphite/65">
        Студия открыток • Авторская полиграфия • {new Date().getFullYear()}
      </footer>
    </div>
  );
};

export default App;
