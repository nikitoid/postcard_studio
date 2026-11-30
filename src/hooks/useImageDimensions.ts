import { useState, useEffect } from 'react';
import type { CardOrientation } from '../types/postcard';
import { KNOWN_CARD_DIMENSIONS, extractCardId } from '../data/cards';

export const DEFAULT_CARD_WIDTH = 1200;
export const DEFAULT_CARD_HEIGHT = 1600;

export type ImageDimensions = {
  width: number;
  height: number;
  orientation: CardOrientation;
  isLoading: boolean;
  error: Error | null;
};

/**
 * Calculates card orientation based on aspect ratio.
 */
export function getOrientation(width: number, height: number): CardOrientation {
  if (width > height) return 'landscape';
  if (height > width) return 'portrait';
  return 'square';
}

/**
 * React hook that inspects image natural dimensions and detects orientation.
 * Employs a robust 1200x1600 fallback if dimensions are zero or loading fails.
 */
export function useImageDimensions(src: string | undefined, templateId?: string): ImageDimensions {
  const cardId = templateId ?? (src ? extractCardId(src) : '');
  const known = KNOWN_CARD_DIMENSIONS[cardId];
  const initialWidth = known?.width ?? DEFAULT_CARD_WIDTH;
  const initialHeight = known?.height ?? DEFAULT_CARD_HEIGHT;
  const initialOrientation = known?.orientation ?? 'portrait';

  const [dimensions, setDimensions] = useState<ImageDimensions>({
    width: initialWidth,
    height: initialHeight,
    orientation: initialOrientation,
    isLoading: Boolean(src && !known),
    error: null,
  });

  useEffect(() => {
    if (!src) {
      setDimensions({
        width: DEFAULT_CARD_WIDTH,
        height: DEFAULT_CARD_HEIGHT,
        orientation: 'portrait',
        isLoading: false,
        error: null,
      });
      return;
    }

    const currentCardId = templateId ?? extractCardId(src);
    const knownDim = KNOWN_CARD_DIMENSIONS[currentCardId];

    let isCancelled = false;

    if (knownDim) {
      setDimensions({
        width: knownDim.width,
        height: knownDim.height,
        orientation: knownDim.orientation,
        isLoading: false,
        error: null,
      });
      return;
    }

    setDimensions((prev) => ({
      ...prev,
      width: prev.width,
      height: prev.height,
      orientation: prev.orientation,
      isLoading: true,
      error: null,
    }));

    if (typeof window === 'undefined' || typeof Image === 'undefined') {
      return;
    }

    const img = new Image();

    const handleLoaded = () => {
      if (isCancelled) return;
      const rawW = img.naturalWidth || img.width;
      const rawH = img.naturalHeight || img.height;
      const width = rawW > 0 ? rawW : DEFAULT_CARD_WIDTH;
      const height = rawH > 0 ? rawH : DEFAULT_CARD_HEIGHT;

      setDimensions({
        width,
        height,
        orientation: getOrientation(width, height),
        isLoading: false,
        error: null,
      });
    };

    const handleError = () => {
      if (isCancelled) return;
      setDimensions({
        width: DEFAULT_CARD_WIDTH,
        height: DEFAULT_CARD_HEIGHT,
        orientation: 'portrait',
        isLoading: false,
        error: new Error(`Failed to load image: ${src}`),
      });
    };

    img.onload = handleLoaded;
    img.onerror = handleError;
    img.src = src;

    // Check if the image was already cached synchronously
    if (img.complete) {
      handleLoaded();
    }

    return () => {
      isCancelled = true;
      img.onload = null;
      img.onerror = null;
    };
  }, [src, templateId]);

  return dimensions;
}

