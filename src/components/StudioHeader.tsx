import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { fixTypography } from '../lib/typography';
import { cn } from '../lib/cn';

export interface StudioHeaderProps {
  showHeader?: boolean;
  showIntro?: boolean;
  animationsEnabled: boolean;
  onToggleAnimations: () => void;
  titleSlot?: React.ReactNode;
}

const MotionIcon: React.FC<{ enabled: boolean }> = ({ enabled }) => (
  <svg
    className={cn(
      'w-4 h-4 shrink-0 transition-colors duration-160',
      enabled ? 'text-archive-accent' : 'text-archive-text-muted'
    )}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" opacity={enabled ? 1 : 0.65} />
    <path d="M10 8l6 4-6 4V8z" fill={enabled ? 'currentColor' : 'none'} />
    {!enabled && <line x1="4" y1="4" x2="20" y2="20" strokeLinecap="round" />}
  </svg>
);

const ArchivalOrnament: React.FC = () => (
  <svg
    className="w-3.5 h-3.5 shrink-0 text-archive-accent"
    viewBox="0 0 16 16"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M8 1L10.2 5.8L15 8L10.2 10.2L8 15L5.8 10.2L1 8L5.8 5.8L8 1Z" />
  </svg>
);

/**
 * Neutral archival-postal header matching the archive.mos.ru Light Archival Editorial standard.
 */
export const StudioHeader: React.FC<StudioHeaderProps> = ({
  showHeader = true,
  showIntro = true,
  animationsEnabled,
  onToggleAnimations,
  titleSlot,
}) => {
  const [introExpanded, setIntroExpanded] = useState(false);
  const introCollapseRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = introCollapseRef.current;
    if (el) {
      el.style.maxHeight = introExpanded ? `${el.scrollHeight}px` : '';
    }
  }, [introExpanded, showIntro]);

  if (!showHeader) {
    return null;
  }

  return (
    <header
      data-testid="studio-header"
      className="relative max-w-[1360px] mx-auto w-full pt-2 pb-5 sm:pt-4 sm:pb-6 lg:pt-0 text-center"
    >
      {/* Neutral archival-postal background decor (hidden on narrow mobile < 540px) */}
      <div
        data-testid="studio-header-decor"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden hidden min-[540px]:block"
      >
        {/* Left archival postcard & stamp silhouette */}
        <svg
          className="absolute -left-4 top-10 w-36 h-28 text-[#F7F5EE]"
          viewBox="0 0 160 120"
          fill="currentColor"
        >
          <rect x="6" y="14" width="136" height="94" rx="8" transform="rotate(-6 74 61)" />
          <rect
            x="96"
            y="24"
            width="28"
            height="34"
            rx="3"
            fill="#FFFFFF"
            opacity="0.7"
            transform="rotate(-6 110 41)"
          />
        </svg>

        {/* Right archival postal seal & lines silhouette */}
        <svg
          className="absolute -right-4 top-8 w-40 h-28 text-[#F7F5EE]"
          viewBox="0 0 160 120"
          fill="currentColor"
        >
          <circle cx="96" cy="56" r="42" />
          <circle cx="96" cy="56" r="28" fill="#FFFFFF" opacity="0.6" />
          <rect x="20" y="76" width="84" height="8" rx="4" transform="rotate(5 62 80)" />
        </svg>

        {/* Sparse archival red dots */}
        <span className="absolute left-[10%] top-20 w-2 h-2 rounded-full bg-archive-accent/20" />
        <span className="absolute left-[18%] bottom-6 w-1.5 h-1.5 rounded-full bg-archive-accent/25" />
        <span className="absolute right-[11%] top-16 w-2 h-2 rounded-full bg-archive-accent/20" />
        <span className="absolute right-[20%] bottom-5 w-1.5 h-1.5 rounded-full bg-archive-accent/25" />
      </div>

      {/* Topbar: Portal back link + animation toggle */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 mb-5 lg:absolute lg:inset-x-0 lg:top-0 lg:mb-0 lg:pointer-events-none">
        <a
          href="https://archive.mos.ru/"
          data-testid="portal-back-link"
          className="inline-flex items-center gap-2 min-h-[45px] px-4 rounded-full bg-archive-surface hover:bg-archive-surface-hover border border-archive-border hover:border-archive-accent/35 text-xs sm:text-sm font-medium text-archive-text hover:text-archive-accent transition-colors duration-160 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-archive-accent/35 lg:pointer-events-auto"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{fixTypography('На главный сайт')}</span>
        </a>

        <div
          role="group"
          aria-label="Настройки анимаций"
          className="inline-flex items-center gap-2 lg:pointer-events-auto"
        >
          <button
            type="button"
            data-testid="animations-toggle"
            aria-pressed={animationsEnabled}
            aria-label={animationsEnabled ? 'Отключить анимации' : 'Включить анимации'}
            title={animationsEnabled ? 'Отключить анимации' : 'Включить анимации'}
            onClick={onToggleAnimations}
            className={cn(
              'inline-flex items-center justify-center gap-2 min-h-[45px] px-3.5 sm:px-4 rounded-full border text-xs sm:text-sm font-medium cursor-pointer transition-colors duration-160 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-archive-accent/35',
              animationsEnabled
                ? 'bg-archive-surface hover:bg-archive-surface-hover border-archive-border hover:border-archive-accent/35 text-archive-text hover:text-archive-accent'
                : 'bg-white hover:bg-archive-surface border-dashed border-archive-border hover:border-archive-accent/45 text-archive-text-muted hover:text-archive-accent'
            )}
          >
            <MotionIcon enabled={animationsEnabled} />
            <span
              className={cn(
                'hidden sm:inline',
                !animationsEnabled && 'line-through decoration-archive-text-muted/60'
              )}
            >
              Анимации
            </span>
          </button>
        </div>
      </div>

      {/* Eyebrow row */}
      <div className="relative z-10 flex items-center justify-center gap-2.5 sm:gap-3 mt-1 lg:mt-0 lg:min-h-[45px]">
        <ArchivalOrnament />
        <span className="hidden sm:inline-block w-8 sm:w-14 h-px bg-archive-accent/65" aria-hidden="true" />
        <span className="text-[0.78rem] sm:text-[0.92rem] font-medium uppercase tracking-[0.08em] text-archive-accent">
          {fixTypography('ОТКРЫТКИ ИЗ КОЛЛЕКЦИИ ГЛАВАРХИВА МОСКВЫ')}
        </span>
        <span className="hidden sm:inline-block w-8 sm:w-14 h-px bg-archive-accent/65" aria-hidden="true" />
        <ArchivalOrnament />
      </div>

      {/* Main Title */}
      <h1 className="relative z-10 mt-3 sm:mt-4 font-display italic font-normal text-archive-accent text-[clamp(2.1rem,4.5vw,3.25rem)] leading-[1.08] tracking-tight">
        {titleSlot ?? 'Студия открыток'}
      </h1>

      {/* Intro paragraph with mobile collapse */}
      {showIntro && (
        <div className="relative z-10 mt-3 sm:mt-4 max-w-[650px] mx-auto">
          <div
            ref={introCollapseRef}
            data-testid="studio-intro-collapse"
            className={cn(
              'relative overflow-hidden transition-[max-height] duration-260 ease-[cubic-bezier(0.22,1,0.36,1)] sm:max-h-none!',
              !introExpanded && 'max-h-[3.15em]'
            )}
          >
            <p className="text-sm sm:text-base text-archive-text-secondary leading-[1.55]">
              <strong className="font-semibold text-archive-text">
                {fixTypography('Студия открыток')}
              </strong>
              {fixTypography(
                ' — конструктор персональных поздравлений на основе архивной графики и авторских шаблонов. Выберите открытку из собрания, добавьте тёплые слова адресату и подпишите от себя с помощью кириллической типографики.'
              )}
            </p>
            {!introExpanded && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-linear-to-t from-white to-transparent sm:hidden"
              />
            )}
          </div>

          <button
            type="button"
            data-testid="studio-intro-toggle"
            aria-expanded={introExpanded}
            onClick={() => {
              const el = introCollapseRef.current;
              if (el) {
                el.style.maxHeight = !introExpanded ? `${el.scrollHeight}px` : '';
              }
              setIntroExpanded((prev) => !prev);
            }}
            className="sm:hidden mt-2 inline-flex items-center gap-1.5 min-h-[45px] px-4 rounded-full bg-archive-surface hover:bg-archive-surface-hover border border-archive-border text-xs font-medium text-archive-text cursor-pointer transition-colors duration-160 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-archive-accent/35"
          >
            <span>{introExpanded ? 'Свернуть' : 'Читать полностью'}</span>
            <ChevronDown
              className={cn(
                'w-4 h-4 text-archive-accent transition-transform duration-160',
                introExpanded && 'rotate-180'
              )}
              aria-hidden="true"
            />
          </button>
        </div>
      )}
    </header>
  );
};
