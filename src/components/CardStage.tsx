import React, { useRef, useState, useLayoutEffect, useCallback } from 'react';
import { Move, AlertCircle, Image as ImageIcon } from 'lucide-react';
import type { CardTemplate, Position, SignatureState } from '../types/postcard';
import { useImageDimensions } from '../hooks/useImageDimensions';
import { SignatureOverlay } from './SignatureOverlay';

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

  const setCombinedStageRef = useCallback(
    (node: HTMLDivElement | null) => {
      localStageRef.current = node;
      if (stageRef) {
        if (typeof stageRef === 'function') {
          stageRef(node);
        } else {
          (stageRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }
      }
    },
    [stageRef]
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
      className={`relative w-full flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 bg-white/75 backdrop-blur-md rounded-2xl border border-[#1F1B16]/10 shadow-[0_4px_20px_-4px_rgba(31,27,22,0.06)] ${className}`}
    >
      {/* Empty State */}
      {!template && (
        <div
          data-testid="card-stage-empty"
          className="py-20 flex flex-col items-center justify-center text-center text-[#1F1B16]/60 space-y-3"
        >
          <div className="w-12 h-12 rounded-full bg-[#1F1B16]/5 flex items-center justify-center text-[#1F1B16]/40">
            <ImageIcon className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <p className="font-serif font-medium text-base text-[#1F1B16]">Открытка не выбрана</p>
            <p className="text-xs text-[#1F1B16]/60 mt-0.5">
              Выберите понравившийся шаблон в каталоге слева
            </p>
          </div>
        </div>
      )}

      {/* Error State */}
      {template && error && (
        <div
          data-testid="card-stage-error"
          className="w-full max-w-md py-12 px-6 flex flex-col items-center justify-center text-center bg-[#C56A4A]/5 border border-[#C56A4A]/20 rounded-xl space-y-2"
        >
          <AlertCircle className="w-8 h-8 text-[#C56A4A]" aria-hidden="true" />
          <h3 className="font-serif font-medium text-base text-[#1F1B16]">
            Не удалось загрузить открытку
          </h3>
          <p className="text-xs text-[#1F1B16]/70">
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
              ref={setCombinedStageRef}
              data-testid="card-stage-container"
              className={`relative max-w-full bg-[#FAF7F2] rounded-xl overflow-hidden shadow-[0_20px_50px_-12px_rgba(31,27,22,0.18),0_4px_12px_rgba(31,27,22,0.08)] transition-all duration-300 ease-out select-none ${
                isLoading ? 'opacity-60 scale-[0.99]' : 'opacity-100 scale-100'
              }`}
              style={{
                aspectRatio: `${naturalWidth} / ${naturalHeight}`,
              }}
            >
              <img
                src={template.src}
                alt={template.name}
                className="w-full h-full object-contain pointer-events-none select-none block"
              />

              <SignatureOverlay
                signature={signature}
                containerWidth={containerDimensions.width || naturalWidth}
                containerHeight={containerDimensions.height || naturalHeight}
                onPositionChange={onPositionChange}
                onDimensionsChange={handleBlockDimensionsChange}
              />
            </div>
          </div>

          {/* Pill hint outside the exportable card node */}
          <div
            data-export-ignore="true"
            data-testid="card-stage-hint"
            className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm border border-[#1F1B16]/10 text-xs font-medium text-[#1F1B16]/70 shadow-sm select-none transition-all duration-200"
          >
            <Move className="w-3.5 h-3.5 text-[#C56A4A]" aria-hidden="true" />
            <span>Перетащите подпись, чтобы разместить её на открытке</span>
          </div>
        </>
      )}
    </div>
  );
};

