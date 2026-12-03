import React, { useRef, useState, useLayoutEffect, useCallback, useImperativeHandle } from 'react';
import { Move, AlertCircle, Image as ImageIcon } from 'lucide-react';
import type { CardTemplate, Position, SignatureState } from '../types/postcard';
import { useImageDimensions } from '../hooks/useImageDimensions';
import { SignatureOverlay, type SignatureDragState } from './SignatureOverlay';
import { cn } from '../lib/cn';

export type StageDimensions = {
  stageWidth: number;
  stageHeight: number;
  blockWidth: number;
  blockHeight: number;
  naturalWidth: number;
  naturalHeight: number;
};

export type CardStageProps = {
  template: CardTemplate | null;
  signature: SignatureState;
  onPositionChange: (pos: Position) => void;
  stageRef?: React.Ref<HTMLDivElement | null>;
  onStageDimensionsChange?: (dims: StageDimensions) => void;
  className?: string;
};

export const CardStage: React.FC<CardStageProps> = ({
  template,
  signature,
  onPositionChange,
  stageRef,
  onStageDimensionsChange,
  className = '',
}) => {
  const localStageRef = useRef<HTMLDivElement | null>(null);
  const blockDimensionsRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });

  const {
    width: naturalWidth,
    height: naturalHeight,
    isLoading,
    error,
  } = useImageDimensions(template?.src, template?.id);

  const [containerDimensions, setContainerDimensions] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [dragGuides, setDragGuides] = useState<SignatureDragState>({
    isDragging: false,
    snappedX: false,
    snappedY: false,
  });

  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(
    stageRef,
    () => localStageRef.current
  );

  // ResizeObserver to track responsive dimensions of the card stage
  useLayoutEffect(() => {
    const node = localStageRef.current;
    if (!node) return;

    const updateDimensions = (width: number, height: number) => {
      if (width > 0 && height > 0) {
        setContainerDimensions({ width, height });
        onStageDimensionsChange?.({
          stageWidth: width,
          stageHeight: height,
          blockWidth: blockDimensionsRef.current.width,
          blockHeight: blockDimensionsRef.current.height,
          naturalWidth,
          naturalHeight,
        });
      }
    };

    // Initial measurement
    const rect = node.getBoundingClientRect();
    const initialW = rect.width || node.clientWidth || 0;
    const initialH = rect.height || node.clientHeight || 0;
    if (initialW > 0 && initialH > 0) {
      updateDimensions(initialW, initialH);
    }

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          if (width > 0 && height > 0) {
            updateDimensions(width, height);
          }
        }
      });

      observer.observe(node);
      return () => observer.disconnect();
    } else {
      const handleWindowResize = () => {
        if (localStageRef.current) {
          const r = localStageRef.current.getBoundingClientRect();
          updateDimensions(r.width || localStageRef.current.clientWidth, r.height || localStageRef.current.clientHeight);
        }
      };
      window.addEventListener('resize', handleWindowResize);
      return () => window.removeEventListener('resize', handleWindowResize);
    }
  }, [naturalWidth, naturalHeight, onStageDimensionsChange, template?.src, template?.id]);

  const handleBlockDimensionsChange = useCallback(
    (dims: { width: number; height: number }) => {
      blockDimensionsRef.current = dims;
      if (containerDimensions.width > 0 && containerDimensions.height > 0) {
        onStageDimensionsChange?.({
          stageWidth: containerDimensions.width,
          stageHeight: containerDimensions.height,
          blockWidth: dims.width,
          blockHeight: dims.height,
          naturalWidth,
          naturalHeight,
        });
      }
    },
    [containerDimensions.width, containerDimensions.height, naturalWidth, naturalHeight, onStageDimensionsChange]
  );

  return (
    <div
      data-testid="card-stage-wrapper"
      className={cn(
        'relative w-full flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 bg-archive-surface rounded-2xl border border-archive-border shadow-[0_10px_30px_rgba(50,71,55,0.08)]',
        className
      )}
    >
      {/* Empty State */}
      {!template && (
        <div
          data-testid="card-stage-empty"
          className="py-20 flex flex-col items-center justify-center text-center text-archive-text-muted space-y-3"
        >
          <div className="w-12 h-12 rounded-full bg-white border border-archive-border-subtle flex items-center justify-center text-archive-text-muted">
            <ImageIcon className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <p className="font-display font-bold text-base text-archive-text">Открытка не выбрана</p>
            <p className="text-xs text-archive-text-muted mt-0.5">
              Выберите понравившийся шаблон в каталоге
            </p>
          </div>
        </div>
      )}

      {/* Error State */}
      {template && error && (
        <div
          data-testid="card-stage-error"
          className="w-full max-w-md py-12 px-6 flex flex-col items-center justify-center text-center bg-archive-accent-soft border border-archive-accent/25 rounded-2xl space-y-2"
        >
          <AlertCircle className="w-8 h-8 text-archive-accent" aria-hidden="true" />
          <h3 className="font-display font-bold text-base text-archive-text">
            Не удалось загрузить открытку
          </h3>
          <p className="text-xs text-archive-text-secondary">
            {error.message || 'Проверьте корректность файла изображения'}
          </p>
        </div>
      )}

      {/* Main Postcard Canvas Stage */}
      {template && !error && (
        <>
          {/* Card Podium Area */}
          <div className="relative w-full max-w-xl flex items-center justify-center p-2 sm:p-4">
            {/* The exportable postcard node */}
            <div
              ref={localStageRef}
              data-testid="card-stage-container"
              className={cn(
                'relative max-w-full max-h-[38vh] lg:max-h-[62vh] bg-white rounded-lg overflow-hidden shadow-[0_14px_36px_rgba(50,71,55,0.14)] transition-all duration-260 ease-[cubic-bezier(0.22,1,0.36,1)] select-none',
                isLoading ? 'opacity-60 scale-[0.99]' : 'opacity-100 scale-100'
              )}
              style={{
                aspectRatio: `${naturalWidth} / ${naturalHeight}`,
              }}
            >
              <img
                src={template.src}
                alt={template.name}
                className="w-full h-full object-contain pointer-events-none select-none block"
              />

              {dragGuides.isDragging && (
                <div
                  data-export-ignore="true"
                  data-testid="card-stage-center-guides"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                >
                  <div
                    className={cn(
                      'absolute top-0 bottom-0 left-1/2 -translate-x-1/2 border-l border-dashed transition-colors duration-100',
                      dragGuides.snappedX ? 'border-archive-accent/70' : 'border-archive-accent/25'
                    )}
                  />
                  <div
                    className={cn(
                      'absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t border-dashed transition-colors duration-100',
                      dragGuides.snappedY ? 'border-archive-accent/70' : 'border-archive-accent/25'
                    )}
                  />
                </div>
              )}

              <SignatureOverlay
                signature={signature}
                containerWidth={containerDimensions.width || naturalWidth}
                containerHeight={containerDimensions.height || naturalHeight}
                onPositionChange={onPositionChange}
                onDimensionsChange={handleBlockDimensionsChange}
                onDragStateChange={setDragGuides}
              />
            </div>
          </div>

          {/* Pill hint outside the exportable card node */}
          <div
            data-export-ignore="true"
            data-testid="card-stage-hint"
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-archive-border text-xs font-medium text-archive-text-secondary shadow-xs select-none transition-all duration-160"
          >
            <Move className="w-3.5 h-3.5 text-archive-accent" aria-hidden="true" />
            <span>Перетащите подпись, чтобы разместить её на открытке</span>
          </div>
        </>
      )}
    </div>
  );
};

