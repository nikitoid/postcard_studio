import React, { useRef, useState, useEffect } from 'react';
import type { Position, SignatureState } from '../types/postcard';
import { FONTS } from '../data/fonts';
import { clampPosition } from '../lib/geometry';
import { cn } from '../lib/cn';

export const TEXT_SHADOW_STYLE = '0 2px 8px rgba(0,0,0,0.35), 0 1px 2px rgba(0,0,0,0.2)';

export type SignatureOverlayProps = {
  signature: SignatureState;
  containerWidth: number;
  containerHeight: number;
  onPositionChange: (pos: Position) => void;
  onDimensionsChange?: (dims: { width: number; height: number }) => void;
  className?: string;
};

const getPointerCoords = (e: React.PointerEvent<HTMLDivElement>) => {
  const clientX =
    typeof e.clientX === 'number' && !Number.isNaN(e.clientX)
      ? e.clientX
      : typeof (e.nativeEvent as MouseEvent)?.clientX === 'number' &&
        !Number.isNaN((e.nativeEvent as MouseEvent).clientX)
      ? (e.nativeEvent as MouseEvent).clientX
      : 0;

  const clientY =
    typeof e.clientY === 'number' && !Number.isNaN(e.clientY)
      ? e.clientY
      : typeof (e.nativeEvent as MouseEvent)?.clientY === 'number' &&
        !Number.isNaN((e.nativeEvent as MouseEvent).clientY)
      ? (e.nativeEvent as MouseEvent).clientY
      : 0;

  return { clientX, clientY };
};

export const SignatureOverlay: React.FC<SignatureOverlayProps> = ({
  signature,
  containerWidth,
  containerHeight,
  onPositionChange,
  onDimensionsChange,
  className = '',
}) => {
  const blockRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const dragStateRef = useRef<{
    isDragging: boolean;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    initialLeftPx: number;
    initialTopPx: number;
  }>({
    isDragging: false,
    pointerId: -1,
    startClientX: 0,
    startClientY: 0,
    initialLeftPx: 0,
    initialTopPx: 0,
  });

  // Calculate dynamic font size in px based on current stage container width
  const effectiveContainerWidth = containerWidth > 0 ? containerWidth : 600;
  const fontSizePx = (effectiveContainerWidth * signature.fontSizePct) / 100;

  // Resolve selected font family
  const selectedFont = FONTS.find((f) => f.id === signature.fontId);
  const fontFamily = selectedFont ? selectedFont.fontFamily : "'Inter', sans-serif";

  // Notify parent of block dimensions whenever content/styles change
  useEffect(() => {
    if (blockRef.current) {
      const width = blockRef.current.offsetWidth || blockRef.current.getBoundingClientRect().width;
      const height = blockRef.current.offsetHeight || blockRef.current.getBoundingClientRect().height;
      onDimensionsChange?.({ width, height });
    }
  }, [
    signature.to,
    signature.from,
    signature.fontId,
    signature.fontSizePct,
    effectiveContainerWidth,
    onDimensionsChange,
  ]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only primary button initiates drag
    if (e.button !== 0 && e.button !== undefined) return;

    const target = e.currentTarget;
    if (target.setPointerCapture) {
      try {
        target.setPointerCapture(e.pointerId);
      } catch {
        // Safe fallback for environments lacking full pointer capture support
      }
    }

    const { clientX, clientY } = getPointerCoords(e);
    const currentLeftPx = (signature.xPct * (containerWidth > 0 ? containerWidth : 1)) / 100;
    const currentTopPx = (signature.yPct * (containerHeight > 0 ? containerHeight : 1)) / 100;

    dragStateRef.current = {
      isDragging: true,
      pointerId: e.pointerId,
      startClientX: clientX,
      startClientY: clientY,
      initialLeftPx: currentLeftPx,
      initialTopPx: currentTopPx,
    };

    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.isDragging) {
      return;
    }

    if (
      dragStateRef.current.pointerId !== undefined &&
      e.pointerId !== undefined &&
      dragStateRef.current.pointerId !== -1 &&
      e.pointerId !== -1 &&
      dragStateRef.current.pointerId !== e.pointerId
    ) {
      return;
    }

    const stageW = containerWidth > 0 ? containerWidth : 600;
    const stageH = containerHeight > 0 ? containerHeight : 800;

    const { clientX, clientY } = getPointerCoords(e);
    const deltaX = clientX - dragStateRef.current.startClientX;
    const deltaY = clientY - dragStateRef.current.startClientY;

    const newLeftPx = dragStateRef.current.initialLeftPx + deltaX;
    const newTopPx = dragStateRef.current.initialTopPx + deltaY;

    const rawXPct = (newLeftPx / stageW) * 100;
    const rawYPct = (newTopPx / stageH) * 100;

    const blockEl = blockRef.current;
    const blockWidthPx = blockEl
      ? blockEl.offsetWidth || blockEl.getBoundingClientRect().width
      : 0;
    const blockHeightPx = blockEl
      ? blockEl.offsetHeight || blockEl.getBoundingClientRect().height
      : 0;

    const clamped = clampPosition(
      { xPct: rawXPct, yPct: rawYPct },
      blockWidthPx,
      blockHeightPx,
      stageW,
      stageH,
    );

    onPositionChange(clamped);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId === dragStateRef.current.pointerId) {
      const target = e.currentTarget;
      if (target.releasePointerCapture) {
        try {
          if (!target.hasPointerCapture || target.hasPointerCapture(e.pointerId)) {
            target.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Safe fallback
        }
      }
      dragStateRef.current.isDragging = false;
      setIsDragging(false);
    }
  };

  const trimmedTo = signature.to.trim();
  const trimmedFrom = signature.from.trim();
  const hasTo = trimmedTo.length > 0;
  const hasFrom = trimmedFrom.length > 0;
  const isEmpty = !hasTo && !hasFrom;

  return (
    <div
      ref={blockRef}
      data-testid="signature-overlay"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      tabIndex={0}
      role="application"
      aria-label="Подпись открытки"
      className={cn(
        'group absolute touch-none select-none cursor-grab active:cursor-grabbing',
        className
      )}
      style={{
        position: 'absolute',
        left: `${signature.xPct}%`,
        top: `${signature.yPct}%`,
        maxWidth: '80%',
        overflowWrap: 'anywhere',
        touchAction: 'none',
        fontSize: `${fontSizePx}px`,
        fontFamily,
        color: signature.color,
        textShadow: signature.textShadow ? TEXT_SHADOW_STYLE : 'none',
      }}
    >
      {/* Delicate tactile ring indicator for hover/active drag states (excluded during export) */}
      <div
        data-export-ignore="true"
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -inset-2 rounded-lg transition-all duration-150',
          isDragging
            ? 'ring-2 ring-terracotta bg-terracotta/5 shadow-sm'
            : 'opacity-0 group-hover:opacity-100 ring-1 ring-dashed ring-terracotta/60'
        )}
      />

      {/* Render "Кому" line only if non-empty */}
      {hasTo && (
        <div data-testid="signature-to-line" className="leading-snug">
          Кому: {signature.to}
        </div>
      )}

      {/* Render "От кого" line only if non-empty */}
      {hasFrom && (
        <div data-testid="signature-from-line" className="leading-snug">
          От кого: {signature.from}
        </div>
      )}

      {/* Aesthetic semi-transparent placeholder when both lines are empty */}
      {isEmpty && (
        <div
          data-export-ignore="true"
          data-testid="signature-empty-placeholder"
          className="italic opacity-60 text-center leading-snug px-3 py-1.5 border border-dashed border-current/30 rounded-lg text-xs sm:text-sm select-none"
        >
          Введите подпись в панели слева
        </div>
      )}
    </div>
  );
};
