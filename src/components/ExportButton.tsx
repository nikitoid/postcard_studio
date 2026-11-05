import React, { useState, useEffect } from 'react';
import { Download, Share2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  exportPostcardToPng,
  sharePostcard,
  canSharePostcardFiles,
} from '../lib/exportPostcard';
import type { StageDimensions } from './CardStage';

export interface ExportButtonProps {
  /** Reference to the card container node to export */
  targetRef: React.RefObject<HTMLDivElement | null>;
  /** "To" field value */
  to: string;
  /** "From" field value */
  from: string;
  /** Natural and rendered dimensions of the card stage */
  stageDimensions: StageDimensions;
  /** Optional template name for the exported filename */
  templateName?: string;
  /** Custom extra styling */
  className?: string;
  /** Force display share button (e.g. for mobile bar) */
  showShare?: boolean;
  /** Callback fired on successful export */
  onExportSuccess?: () => void;
  /** Callback fired on export error */
  onExportError?: (error: unknown) => void;
  /** Callback fired on successful share */
  onShareSuccess?: () => void;
  /** Callback fired on share error */
  onShareError?: (error: unknown) => void;
}

/**
 * Editorial boutique export actions component providing high-resolution PNG
 * download and cross-platform native Web Share API (iOS Safari / Android Chrome)
 * with tactile loading states, accessibility, and Sonner toast feedback.
 */
export const ExportButton: React.FC<ExportButtonProps> = ({
  targetRef,
  to,
  from,
  stageDimensions,
  templateName,
  className = '',
  showShare,
  onExportSuccess,
  onExportError,
  onShareSuccess,
  onShareError,
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [canShare, setCanShare] = useState<boolean>(() => {
    if (typeof showShare === 'boolean') return showShare;
    return canSharePostcardFiles();
  });

  useEffect(() => {
    if (typeof showShare === 'boolean') {
      setCanShare(showShare);
    } else {
      setCanShare(canSharePostcardFiles());
    }
  }, [showShare]);

  const trimmedTo = to.trim();
  const trimmedFrom = from.trim();
  const hasSignature = trimmedTo.length > 0 || trimmedFrom.length > 0;
  const isBusy = isExporting || isSharing;

  const getSanitizedFileName = (): string => {
    const sanitizedName = templateName
      ? templateName.toLowerCase().replace(/[^a-z0-9а-яё]/gi, '-').replace(/-+/g, '-')
      : 'postcard';
    return `${sanitizedName}-${Date.now()}.png`;
  };

  const handleExportClick = async () => {
    if (isBusy) return;

    // Validation: at least one signature field must be filled
    if (!hasSignature) {
      toast.error('Введите подпись');
      return;
    }

    const targetNode = targetRef.current;
    if (!targetNode) {
      toast.error('Не удалось найти открытку для экспорта');
      return;
    }

    setIsExporting(true);

    try {
      const fileName = getSanitizedFileName();

      await exportPostcardToPng({
        targetNode,
        naturalWidth: stageDimensions.naturalWidth,
        naturalHeight: stageDimensions.naturalHeight,
        stageWidth: stageDimensions.stageWidth,
        fileName,
      });

      toast.success('Открытка сохранена');
      onExportSuccess?.();
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Не удалось сохранить открытку. Попробуйте ещё раз.');
      onExportError?.(error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareClick = async () => {
    if (isBusy) return;

    // Validation: at least one signature field must be filled
    if (!hasSignature) {
      toast.error('Введите подпись');
      return;
    }

    const targetNode = targetRef.current;
    if (!targetNode) {
      toast.error('Не удалось найти открытку для экспорта');
      return;
    }

    setIsSharing(true);

    try {
      const fileName = getSanitizedFileName();

      const result = await sharePostcard({
        targetNode,
        naturalWidth: stageDimensions.naturalWidth,
        naturalHeight: stageDimensions.naturalHeight,
        stageWidth: stageDimensions.stageWidth,
        fileName,
      });

      if (result === 'shared') {
        toast.success('Открытка отправлена');
        onShareSuccess?.();
      } else if (result === 'unsupported') {
        toast.error('Не удалось поделиться открыткой');
        onShareError?.(new Error('Share unsupported'));
      }
      // Note: 'cancelled' (AbortError when closing share sheet) does not show error toast
    } catch (error) {
      console.error('Share error:', error);
      toast.error('Не удалось поделиться открыткой');
      onShareError?.(error);
    } finally {
      setIsSharing(false);
    }
  };

  const baseBtnClass =
    'relative inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] h-12 rounded-xl font-medium text-sm sm:text-base transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C56A4A]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F2EA] active:scale-[0.98] select-none';

  return (
    <div
      data-testid="export-actions-group"
      className={`w-full ${canShare ? 'flex items-center gap-3' : ''} ${className}`}
    >
      {/* Primary Download Button */}
      <button
        type="button"
        data-testid="export-button"
        onClick={handleExportClick}
        disabled={isBusy}
        aria-disabled={!hasSignature}
        aria-label="Скачать открытку"
        className={`${baseBtnClass} ${
          canShare ? 'flex-1' : 'w-full'
        } text-white shadow-[0_4px_20px_-2px_rgba(197,106,74,0.35)] ${
          hasSignature
            ? 'bg-[#C56A4A] hover:bg-[#b35e40] hover:shadow-[0_6px_24px_-2px_rgba(197,106,74,0.45)]'
            : 'bg-[#C56A4A]/60 hover:bg-[#C56A4A]/70 text-white/90 shadow-none'
        } ${isExporting ? 'cursor-wait opacity-90' : ''} ${
          isBusy && !isExporting ? 'opacity-60 cursor-not-allowed' : ''
        }`}
      >
        {isExporting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            <span>Сохраняем...</span>
          </>
        ) : (
          <>
            <Download className="w-5 h-5" aria-hidden="true" />
            <span>{canShare ? 'Скачать' : 'Скачать открытку'}</span>
          </>
        )}
      </button>

      {/* Secondary Share Button (Mobile & Web Share API supported devices) */}
      {canShare && (
        <button
          type="button"
          data-testid="share-button"
          onClick={handleShareClick}
          disabled={isBusy}
          aria-disabled={!hasSignature}
          aria-label="Поделиться открыткой"
          className={`${baseBtnClass} flex-1 border ${
            hasSignature
              ? 'bg-white/90 hover:bg-white text-[#C56A4A] border-[#C56A4A]/30 hover:border-[#C56A4A] shadow-[0_2px_12px_rgba(197,106,74,0.12)]'
              : 'bg-white/60 text-[#C56A4A]/50 border-[#C56A4A]/15 shadow-none'
          } ${isSharing ? 'cursor-wait opacity-90' : ''} ${
            isBusy && !isSharing ? 'opacity-60 cursor-not-allowed' : ''
          }`}
        >
          {isSharing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              <span>Отправка...</span>
            </>
          ) : (
            <>
              <Share2 className="w-5 h-5" aria-hidden="true" />
              <span>Поделиться</span>
            </>
          )}
        </button>
      )}
    </div>
  );
};

export default ExportButton;

