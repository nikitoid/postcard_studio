import React, { useState } from 'react';
import { Download, Share2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  exportPostcardToPng,
  sharePostcard,
  canSharePostcardFiles,
} from '../lib/exportPostcard';
import { buildPostcardFileName } from '../lib/filename';
import { cn } from '../lib/cn';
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
  /** Allow displaying share button when Web Share API file sharing is supported */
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
  const canShare = showShare !== false && canSharePostcardFiles();

  const trimmedTo = to.trim();
  const trimmedFrom = from.trim();
  const hasSignature = trimmedTo.length > 0 || trimmedFrom.length > 0;
  const isBusy = isExporting || isSharing;

  const getValidatedTargetNode = (): HTMLDivElement | null => {
    if (!hasSignature) {
      toast.error('Введите подпись');
      return null;
    }

    const targetNode = targetRef.current;
    if (!targetNode) {
      toast.error('Не удалось найти открытку для экспорта');
      return null;
    }

    return targetNode;
  };

  const handleExportClick = async () => {
    if (isBusy) return;

    const targetNode = getValidatedTargetNode();
    if (!targetNode) return;

    setIsExporting(true);

    try {
      const fileName = buildPostcardFileName(templateName);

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

    const targetNode = getValidatedTargetNode();
    if (!targetNode) return;

    setIsSharing(true);

    try {
      const fileName = buildPostcardFileName(templateName);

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
    'relative inline-flex items-center justify-center gap-2 px-5 py-3 min-h-12 h-12 rounded-full font-semibold text-sm sm:text-base transition-all duration-160 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-archive-accent/35 focus-visible:ring-offset-2 focus-visible:ring-offset-white active:scale-[0.98] select-none';

  return (
    <div
      data-testid="export-actions-group"
      className={cn('w-full', canShare && 'flex items-center gap-3', className)}
    >
      {/* Primary Download Button */}
      <button
        type="button"
        data-testid="export-button"
        onClick={handleExportClick}
        disabled={isBusy}
        aria-disabled={!hasSignature}
        aria-label="Скачать открытку"
        className={cn(
          baseBtnClass,
          canShare ? 'flex-1' : 'w-full',
          'text-white shadow-[0_6px_20px_-4px_rgba(180,44,35,0.35)]',
          hasSignature
            ? 'bg-archive-accent hover:bg-archive-accent-hover hover:shadow-[0_8px_24px_-4px_rgba(150,34,27,0.45)]'
            : 'bg-archive-accent/65 hover:bg-archive-accent/75 text-white/95 shadow-none',
          isExporting && 'cursor-wait opacity-90',
          isBusy && !isExporting && 'opacity-60 cursor-not-allowed'
        )}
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
          className={cn(
            baseBtnClass,
            'flex-1 border-[1.5px]',
            hasSignature
              ? 'border-archive-accent bg-white text-archive-accent hover:bg-archive-accent hover:text-white shadow-xs'
              : 'border-archive-accent/35 bg-white text-archive-accent/55 shadow-none',
            isSharing && 'cursor-wait opacity-90',
            isBusy && !isSharing && 'opacity-60 cursor-not-allowed'
          )}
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

