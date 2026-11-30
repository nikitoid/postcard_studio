import { useState, useEffect, useRef, useCallback } from 'react';
import { FONTS } from '../data/fonts';
import { KNOWN_CARD_DIMENSIONS } from '../data/cards';
import { DEFAULT_POSITION, getPresetCoordinates } from '../lib/geometry';
import { useCardTemplates } from './useCardTemplates';
import { useImageDimensions } from './useImageDimensions';
import type {
  CardOrientation,
  CardTemplate,
  Position,
  PresetPosition,
  SignatureState,
} from '../types/postcard';
import type { StageDimensions } from '../components/CardStage';

export const POSTCARD_DRAFT_STORAGE_KEY = 'postcard-studio:draft:v1';

export const DEFAULT_SIGNATURE: SignatureState = {
  to: '',
  from: '',
  fontId: FONTS[0].id,
  fontSizePct: 4.5,
  color: '#1F1B16',
  textShadow: true,
  textAlign: 'left',
  xPct: DEFAULT_POSITION.xPct,
  yPct: DEFAULT_POSITION.yPct,
};

type StoredDraft = {
  selectedCardId: string | null;
  signature: SignatureState;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

/**
 * Loads and schema-validates a saved editor draft from localStorage.
 */
export function loadPostcardDraft(): StoredDraft | null {
  if (typeof window === 'undefined' || !window.localStorage) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(POSTCARD_DRAFT_STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || !isRecord(parsed.signature)) {
      return null;
    }

    const rawSig = parsed.signature;
    const to = typeof rawSig.to === 'string' ? rawSig.to.slice(0, 80) : DEFAULT_SIGNATURE.to;
    const from =
      typeof rawSig.from === 'string' ? rawSig.from.slice(0, 80) : DEFAULT_SIGNATURE.from;
    const fontId =
      typeof rawSig.fontId === 'string' && FONTS.some((f) => f.id === rawSig.fontId)
        ? rawSig.fontId
        : DEFAULT_SIGNATURE.fontId;
    const fontSizePct = clampNumber(rawSig.fontSizePct, 2.5, 9, DEFAULT_SIGNATURE.fontSizePct);
    const color =
      typeof rawSig.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(rawSig.color)
        ? rawSig.color
        : DEFAULT_SIGNATURE.color;
    const textShadow =
      typeof rawSig.textShadow === 'boolean' ? rawSig.textShadow : DEFAULT_SIGNATURE.textShadow;
    const textAlign =
      rawSig.textAlign === 'left' ||
      rawSig.textAlign === 'center' ||
      rawSig.textAlign === 'right'
        ? rawSig.textAlign
        : DEFAULT_SIGNATURE.textAlign;
    const xPct = clampNumber(rawSig.xPct, 0, 100, DEFAULT_SIGNATURE.xPct);
    const yPct = clampNumber(rawSig.yPct, 0, 100, DEFAULT_SIGNATURE.yPct);

    const selectedCardId =
      typeof parsed.selectedCardId === 'string' ? parsed.selectedCardId : null;

    return {
      selectedCardId,
      signature: {
        to,
        from,
        fontId,
        fontSizePct,
        color,
        textShadow,
        textAlign,
        xPct,
        yPct,
      },
    };
  } catch {
    return null;
  }
}

/**
 * Centralizes postcard editor state, orientation-aware position reset, and draft persistence.
 */
export function usePostcardEditor() {
  const templates = useCardTemplates();
  const [initialDraft] = useState<StoredDraft | null>(() => loadPostcardDraft());

  const [selectedCard, setSelectedCard] = useState<CardTemplate | null>(() => {
    if (initialDraft?.selectedCardId) {
      const matched = templates.find((t) => t.id === initialDraft.selectedCardId);
      if (matched) return matched;
    }
    return templates[0] ?? null;
  });

  const activeCard = selectedCard ?? templates[0] ?? null;

  const [signature, setSignature] = useState<SignatureState>(
    () => initialDraft?.signature ?? DEFAULT_SIGNATURE
  );

  const [stageDimensions, setStageDimensions] = useState<StageDimensions>({
    stageWidth: 600,
    stageHeight: 800,
    blockWidth: 160,
    blockHeight: 60,
    naturalWidth: 1200,
    naturalHeight: 1600,
  });

  const lastOrientationRef = useRef<CardOrientation>(
    activeCard && KNOWN_CARD_DIMENSIONS[activeCard.id]
      ? KNOWN_CARD_DIMENSIONS[activeCard.id].orientation
      : 'portrait'
  );

  const handleResolvedDimensions = useCallback(
    (dims: { width: number; height: number; orientation: CardOrientation }) => {
      if (lastOrientationRef.current !== dims.orientation) {
        lastOrientationRef.current = dims.orientation;
        setSignature((prev) => ({
          ...prev,
          xPct: DEFAULT_POSITION.xPct,
          yPct: DEFAULT_POSITION.yPct,
        }));
      }
    },
    []
  );

  useImageDimensions(activeCard?.src, activeCard?.id, handleResolvedDimensions);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      const payload: StoredDraft = {
        selectedCardId: activeCard?.id ?? null,
        signature,
      };
      window.localStorage.setItem(POSTCARD_DRAFT_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or private mode restrictions
    }
  }, [activeCard?.id, signature]);

  const handleSelectCard = useCallback(
    (template: CardTemplate) => {
      if (activeCard?.id === template.id) return;

      setSelectedCard(template);

      const known = KNOWN_CARD_DIMENSIONS[template.id];
      if (known) {
        if (lastOrientationRef.current !== known.orientation) {
          lastOrientationRef.current = known.orientation;
          setSignature((prev) => ({
            ...prev,
            xPct: DEFAULT_POSITION.xPct,
            yPct: DEFAULT_POSITION.yPct,
          }));
        }
      }
    },
    [activeCard?.id]
  );

  const handleChangeSignature = useCallback((patch: Partial<SignatureState>) => {
    setSignature((prev) => ({ ...prev, ...patch }));
  }, []);

  const handlePositionChange = useCallback((pos: Position) => {
    setSignature((prev) => ({
      ...prev,
      xPct: Math.round(pos.xPct * 10) / 10,
      yPct: Math.round(pos.yPct * 10) / 10,
    }));
  }, []);

  const handleApplyPreset = useCallback(
    (preset: PresetPosition) => {
      const newPos = getPresetCoordinates(
        preset,
        stageDimensions.blockWidth,
        stageDimensions.blockHeight,
        stageDimensions.stageWidth,
        stageDimensions.stageHeight,
        6
      );
      setSignature((prev) => ({
        ...prev,
        xPct: Math.round(newPos.xPct * 10) / 10,
        yPct: Math.round(newPos.yPct * 10) / 10,
      }));
    },
    [
      stageDimensions.blockHeight,
      stageDimensions.blockWidth,
      stageDimensions.stageHeight,
      stageDimensions.stageWidth,
    ]
  );

  const handleResetPosition = useCallback(() => {
    setSignature((prev) => ({
      ...prev,
      xPct: DEFAULT_POSITION.xPct,
      yPct: DEFAULT_POSITION.yPct,
    }));
  }, []);

  const handleResetAll = useCallback(() => {
    setSignature(DEFAULT_SIGNATURE);
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.removeItem(POSTCARD_DRAFT_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  return {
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
    handleResetAll,
  };
}
