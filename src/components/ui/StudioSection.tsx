import React from 'react';
import { cn } from '../../lib/cn';

export interface StudioSectionProps {
  title: string;
  icon: React.ReactNode;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  testId?: string;
}

/**
 * Reusable Warm Editorial card section wrapper used across ControlsPanel.
 */
export const StudioSection: React.FC<StudioSectionProps> = ({
  title,
  icon,
  rightSlot,
  children,
  className,
  testId,
}) => {
  return (
    <section
      data-testid={testId}
      className={cn(
        'bg-white/75 backdrop-blur-md border border-graphite/10 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(31,27,22,0.06)] flex flex-col gap-4',
        className
      )}
    >
      <div className="flex items-center justify-between pb-3 border-b border-graphite/10">
        <div className="flex items-center gap-2">
          <span className="text-terracotta inline-flex items-center" aria-hidden="true">
            {icon}
          </span>
          <h2 className="text-base font-serif font-medium text-graphite">
            {title}
          </h2>
        </div>
        {rightSlot}
      </div>

      {children}
    </section>
  );
};
