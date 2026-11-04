import React, { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { exportPostcardToPng } from '../lib/exportPostcard';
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
  /** Callback fired on successful export */
  onExportSuccess?: () => void;
  /** Callback fired on error */
  onExportError?: (error: unknown) => void;
}

/**
 * Editorial boutique export button initiating high-resolution PNG generation
 * with tactile loading states, accessibility, and Sonner toast feedback.
 */
export const ExportButton: React.FC<ExportButtonProps> = ({
  targetRef,
  to,
  from,
  stageDimensions,
  templateName,
  className = '',
  onExportSuccess,
  onExportError,
}) => {
  const [isExporting, setIsExporting] = useState(false);

  const trimmedTo = to.trim();
  const trimmedFrom = from.trim();
  const hasSignature = trimmedTo.length > 0 || trimmedFrom.length > 0;

  const handleExportClick = async () => {
    // Prevent overlapping clicks
    if (isExporting) return;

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
      const sanitizedName = templateName
        ? templateName.toLowerCase().replace(/[^a-z0-9а-яё]/gi, '-').replace(/-+/g, '-')
        : 'postcard';
      const fileName = `${sanitizedName}-${Date.now()}.png`;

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

  return (
    <button
      type="button"
      data-testid="export-button"
      onClick={handleExportClick}
      disabled={isExporting}
      aria-disabled={!hasSignature}
      aria-label="Скачать открытку"
      className={`relative w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl font-medium text-base text-white transition-all duration-200 cursor-pointer shadow-[0_4px_20px_-2px_rgba(197,106,74,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C56A4A]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F2EA] active:scale-[0.98] ${
        hasSignature
          ? 'bg-[#C56A4A] hover:bg-[#b35e40] hover:shadow-[0_6px_24px_-2px_rgba(197,106,74,0.45)]'
          : 'bg-[#C56A4A]/60 hover:bg-[#C56A4A]/70 text-white/90 shadow-none'
      } ${isExporting ? 'cursor-wait opacity-90' : ''} ${className}`}
    >
      {isExporting ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
          <span>Сохраняем...</span>
        </>
      ) : (
        <>
          <Download className="w-5 h-5" aria-hidden="true" />
          <span>Скачать открытку</span>
        </>
      )}
    </button>
  );
};

export default ExportButton;

