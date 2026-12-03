import React, { useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { CardStage } from './components/CardStage';
import { ControlsPanel } from './components/ControlsPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExportButton } from './components/ExportButton';
import { StudioHeader } from './components/StudioHeader';
import { ToastProvider } from './components/ToastProvider';
import { useEmbedBridge } from './hooks/useEmbedBridge';
import { usePostcardEditor } from './hooks/usePostcardEditor';
import { cn } from './lib/cn';
import { parseEmbedConfig } from './lib/embedConfig';
import { fixTypography } from './lib/typography';

function getInitialAnimationsEnabled(initialOverride: boolean | null): boolean {
  return initialOverride ?? true;
}

export const App: React.FC = () => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const cardContainerRef = useRef<HTMLDivElement | null>(null);
  const [isPreviewCollapsed, setIsPreviewCollapsed] = useState(false);

  const embedConfig = useMemo(() => parseEmbedConfig(), []);
  const [animationsEnabled, setAnimationsEnabled] = useState<boolean>(() =>
    getInitialAnimationsEnabled(embedConfig.initialAnimations)
  );

  useEmbedBridge(rootRef, {
    embed: embedConfig.embed,
    postMessageOrigin: embedConfig.postMessageOrigin,
    onSetAnimations: setAnimationsEnabled,
  });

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
    <div
      ref={rootRef}
      className={cn(
        'ps-root bg-archive-bg text-archive-text flex flex-col justify-between px-4 sm:px-6 py-4 sm:py-6 pb-24 lg:pb-8',
        embedConfig.embed ? 'min-h-0' : 'min-h-screen',
        animationsEnabled ? 'ps-animations-on' : 'ps-reduced-motion'
      )}
    >
      {/* Toast notifications container */}
      <ToastProvider />

      {/* Header */}
      <StudioHeader
        showHeader={embedConfig.showHeader}
        showIntro={embedConfig.showIntro}
        animationsEnabled={animationsEnabled}
        onToggleAnimations={() => setAnimationsEnabled((prev) => !prev)}
      />

      {/* Main Studio Area: 3-column centered studio on Desktop, stacked on Mobile */}
      <ErrorBoundary>
        <main className="max-w-[1360px] mx-auto w-full grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)_300px] xl:grid-cols-[330px_minmax(0,1fr)_340px] gap-5 xl:gap-6 items-start">
          {/* Left & Right Columns (Desktop) / Second Section (Mobile): Controls Panel */}
          <ControlsPanel
            templates={templates}
            selectedCard={activeCard}
            onSelectCard={handleSelectCard}
            signature={signature}
            onChangeSignature={handleChangeSignature}
            onApplyPreset={handleApplyPreset}
            onResetPosition={handleResetPosition}
            stageDimensions={stageDimensions}
            className="order-2 lg:contents"
          />

          {/* Center Column (Desktop) / First Section (Mobile): Active Card Stage & Desktop CTA */}
          <div className="order-1 lg:order-none lg:col-start-2 lg:row-start-1 w-full sticky top-2 z-20 lg:sticky lg:top-6">
            <div className="flex flex-col gap-3 lg:gap-5">
              {/* Mobile Preview Toggle */}
              <div className="flex justify-end lg:hidden">
                <button
                  type="button"
                  data-testid="mobile-preview-toggle"
                  onClick={() => setIsPreviewCollapsed((prev) => !prev)}
                  aria-expanded={!isPreviewCollapsed}
                  className="inline-flex items-center gap-1.5 min-h-[45px] px-4 py-2 rounded-full bg-archive-surface hover:bg-archive-surface-hover border border-archive-border text-xs font-medium text-archive-text shadow-xs cursor-pointer transition-colors duration-160 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-archive-accent/35"
                >
                  {isPreviewCollapsed ? (
                    <>
                      <ChevronDown className="w-4 h-4 text-archive-accent" aria-hidden="true" />
                      <span>Показать превью</span>
                    </>
                  ) : (
                    <>
                      <ChevronUp className="w-4 h-4 text-archive-accent" aria-hidden="true" />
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
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 p-4 bg-white/95 backdrop-blur-sm border-t border-archive-border shadow-[0_-6px_24px_rgba(50,71,55,0.08)]"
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
      {embedConfig.showFooter && (
        <footer className="max-w-[1360px] mx-auto w-full text-center py-6 mt-4 text-xs sm:text-sm text-archive-text-secondary">
          <p>
            <span className="font-semibold text-archive-text">Студия открыток</span>
            {fixTypography(' • Спецпроект для портала ')}
            <a
              href="https://archive.mos.ru/"
              className="font-semibold text-archive-text hover:text-archive-accent underline decoration-archive-border underline-offset-4 transition-colors"
            >
              Главархива Москвы
            </a>
            {' • '}
            {new Date().getFullYear()}
          </p>
        </footer>
      )}
    </div>
  );
};

export default App;
