import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/cn';

export interface StudioSectionProps {
  title: string;
  icon: React.ReactNode;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  testId?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
  summary?: React.ReactNode;
}

/**
 * Reusable Light Archival Editorial card section wrapper used across ControlsPanel.
 * Uses CSS Grid `grid-template-rows` transitions for smooth desktop accordion collapsing
 * while keeping mobile tabs always expanded.
 */
export const StudioSection: React.FC<StudioSectionProps> = ({
  title,
  icon,
  rightSlot,
  children,
  className,
  contentClassName,
  testId,
  collapsible = false,
  defaultOpen = true,
  summary,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const contentId = testId ? `${testId}-content` : undefined;

  return (
    <section
      data-testid={testId}
      className={cn(
        'bg-archive-surface border border-archive-border-subtle rounded-2xl p-4 sm:p-5 flex flex-col',
        !collapsible && 'gap-4',
        className
      )}
    >
      <div
        className={cn(
          'flex items-center justify-between gap-2 pb-3 border-b border-archive-border transition-[padding,border-color] duration-260 ease-[cubic-bezier(0.22,1,0.36,1)]',
          collapsible && !isOpen && 'lg:pb-0 lg:border-transparent'
        )}
      >
        {collapsible ? (
          <h2 className="flex-1 min-w-0 text-lg font-display font-bold text-archive-text leading-snug">
            <button
              type="button"
              data-testid={testId ? `${testId}-toggle` : undefined}
              aria-expanded={isOpen}
              aria-controls={contentId}
              onClick={() => setIsOpen((prev) => !prev)}
              className="w-full flex items-center justify-between gap-2 text-left cursor-pointer rounded-lg py-0.5 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-archive-accent/35"
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <span className="text-archive-accent inline-flex items-center shrink-0" aria-hidden="true">
                  {icon}
                </span>
                <span className="whitespace-nowrap">{title}</span>
              </span>

              <span className="hidden lg:inline-flex items-center shrink-0" aria-hidden="true">
                <ChevronDown
                  className={cn(
                    'w-4 h-4 text-archive-accent transition-transform duration-260 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    isOpen && 'rotate-180'
                  )}
                />
              </span>
            </button>
          </h2>
        ) : (
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-archive-accent inline-flex items-center shrink-0" aria-hidden="true">
              {icon}
            </span>
            <h2 className="text-lg font-display font-bold text-archive-text leading-snug whitespace-nowrap">
              {title}
            </h2>
          </div>
        )}

        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>

      {collapsible && summary !== undefined && (
        <div
          data-testid={testId ? `${testId}-summary` : undefined}
          aria-hidden="true"
          className={cn(
            'hidden lg:grid transition-[grid-template-rows,opacity,visibility] duration-260 ease-[cubic-bezier(0.22,1,0.36,1)]',
            isOpen
              ? 'lg:grid-rows-[0fr] lg:opacity-0 lg:invisible lg:pointer-events-none'
              : 'lg:grid-rows-[1fr] lg:opacity-100 lg:visible'
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="pt-2.5 flex items-center">
              <span className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-archive-text-secondary bg-white border border-archive-border-subtle rounded-full px-2.5 py-1">
                {summary}
              </span>
            </div>
          </div>
        </div>
      )}

      {collapsible ? (
        <div
          id={contentId}
          className={cn(
            'grid grid-rows-[1fr] opacity-100 visible transition-[grid-template-rows,opacity,visibility] duration-260 ease-[cubic-bezier(0.22,1,0.36,1)]',
            !isOpen && 'lg:grid-rows-[0fr] lg:opacity-0 lg:invisible lg:pointer-events-none'
          )}
        >
          <div className="min-h-0 overflow-hidden px-1 -mx-1 pb-1 -mb-1">
            <div className={cn('pt-4 flex flex-col gap-4', contentClassName)}>
              {children}
            </div>
          </div>
        </div>
      ) : (
        <div id={contentId} className={cn('flex flex-col gap-4', contentClassName)}>
          {children}
        </div>
      )}
    </section>
  );
};
