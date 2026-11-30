import { useState, useEffect, useRef } from 'react';
import type { CardOrientation } from '../types/postcard';
import { KNOWN_CARD_DIMENSIONS, extractCardId } from '../data/cards';
import { getOrientation } from '../lib/geometry';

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
 * React hook that inspects image natural dimensions and detects orientation.
 * Employs a robust 1200x1600 fallback if dimensions are zero or loading fails.
 */
export function useImageDimensions(
  src: string | undefined,
  templateId?: string,
  onResolved?: (dims: { width: number; height: number; orientation: CardOrientation }) => void
): ImageDimensions {
  const cardId = templateId ?? (src ? extractCardId(src) : '');
  const known = cardId ? KNOWN_CARD_DIMENSIONS[cardId] : undefined;

  const onResolvedRef = useRef(onResolved);
  useEffect(() => {
    onResolvedRef.current = onResolved;
  }, [onResolved]);

  const [asyncResult, setAsyncResult] = useState<{
    src: string;
    width: number;
    height: number;
    orientation: CardOrientation;
    error: Error | null;
  } | null>(null);

  useEffect(() => {
    if (!src || known) {
      return;
    }

    if (typeof window === 'undefined' || typeof Image === 'undefined') {
      return;
    }

    let isCancelled = false;
    const img = new Image();

    const handleLoaded = () => {
      if (isCancelled) return;
      const rawW = img.naturalWidth || img.width;
      const rawH = img.naturalHeight || img.height;
      const width = rawW > 0 ? rawW : DEFAULT_CARD_WIDTH;
      const height = rawH > 0 ? rawH : DEFAULT_CARD_HEIGHT;
      const orientation = getOrientation(width, height);

      setAsyncResult({
        src,
        width,
        height,
        orientation,
        error: null,
      });
      onResolvedRef.current?.({ width, height, orientation });
    };

    const handleError = () => {
      if (isCancelled) return;
      setAsyncResult({
        src,
        width: DEFAULT_CARD_WIDTH,
        height: DEFAULT_CARD_HEIGHT,
        orientation: 'portrait',
        error: new Error(`Failed to load image: ${src}`),
      });
    };

    img.onload = handleLoaded;
    img.onerror = handleError;
    img.src = src;

    // Defer cached image state update via microtask to avoid synchronous setState in effect
    if (img.complete) {
      queueMicrotask(handleLoaded);
    }

    return () => {
      isCancelled = true;
      img.onload = null;
      img.onerror = null;
    };
  }, [src, known]);

  if (!src) {
    return {
      width: DEFAULT_CARD_WIDTH,
      height: DEFAULT_CARD_HEIGHT,
      orientation: 'portrait',
      isLoading: false,
      error: null,
    };
  }

  if (known) {
    return {
      width: known.width,
      height: known.height,
      orientation: known.orientation,
      isLoading: false,
      error: null,
    };
  }

  if (asyncResult && asyncResult.src === src) {
    return {
      width: asyncResult.width,
      height: asyncResult.height,
      orientation: asyncResult.orientation,
      isLoading: false,
      error: asyncResult.error,
    };
  }

  return {
    width: DEFAULT_CARD_WIDTH,
    height: DEFAULT_CARD_HEIGHT,
    orientation: 'portrait',
    isLoading: true,
    error: null,
  };
}

