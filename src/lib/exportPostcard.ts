import { toPng } from 'html-to-image';

export interface ExportPostcardOptions {
  /** The DOM element representing the card canvas stage */
  targetNode: HTMLElement;
  /** Natural pixel width of the original card image */
  naturalWidth: number;
  /** Natural pixel height of the original card image */
  naturalHeight: number;
  /** Currently rendered container width on screen (for exact scale factor) */
  stageWidth?: number;
  /** Desired export file name, defaults to `postcard-${Date.now()}.png` */
  fileName?: string;
  /** Background color for canvas export, defaults to '#ffffff' */
  backgroundColor?: string;
}

/**
 * Ensures all web fonts are loaded and ready before canvas capture.
 */
export const ensureFontsReady = async (): Promise<void> => {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch (e) {
      console.warn('Fonts ready check warning:', e);
    }
  }
};

/**
 * Ensures any images inside the target node are fully loaded and decoded.
 */
export const ensureImagesDecoded = async (targetNode: HTMLElement): Promise<void> => {
  const images = Array.from(targetNode.querySelectorAll('img'));
  await Promise.all(
    images.map(async (img) => {
      if (typeof img.decode === 'function') {
        try {
          await img.decode();
          return;
        } catch {
          // If decode fails or rejects, fall through to complete/load listener
        }
      }

      if (img.complete) {
        return;
      }

      // Safe wait with fallback timer so execution never hangs indefinitely
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, 300);
        img.addEventListener(
          'load',
          () => {
            clearTimeout(timer);
            resolve();
          },
          { once: true }
        );
        img.addEventListener(
          'error',
          () => {
            clearTimeout(timer);
            resolve();
          },
          { once: true }
        );
      });
    })
  );
};

/**
 * Exports the postcard stage container to high-resolution PNG matching the natural
 * image dimensions and text layout without UI chrome or placeholders.
 */
export const exportPostcardToPng = async (
  options: ExportPostcardOptions
): Promise<string> => {
  const {
    targetNode,
    naturalWidth,
    naturalHeight,
    stageWidth,
    fileName,
    backgroundColor = '#ffffff',
  } = options;

  if (!targetNode) {
    throw new Error('Target export node is not available');
  }

  // 1. Wait for web fonts and image decoding
  await ensureFontsReady();
  await ensureImagesDecoded(targetNode);

  // 2. Calculate pixel ratio to scale rendered stage to the original natural resolution
  const currentWidth =
    stageWidth ||
    targetNode.offsetWidth ||
    targetNode.getBoundingClientRect().width ||
    1;

  const computedPixelRatio =
    naturalWidth > 0 && currentWidth > 0
      ? Math.max(1, naturalWidth / currentWidth)
      : 2;

  // 3. Render clean canvas via html-to-image at exact natural dimensions
  const dataUrl = await toPng(targetNode, {
    cacheBust: true,
    pixelRatio: computedPixelRatio,
    canvasWidth: naturalWidth > 0 ? naturalWidth : undefined,
    canvasHeight: naturalHeight > 0 ? naturalHeight : undefined,
    backgroundColor,
    style: {
      borderRadius: '0',
      boxShadow: 'none',
      transform: 'none',
    },
    filter: (node) =>
      !(node instanceof HTMLElement && node.dataset?.exportIgnore === 'true'),
  });

  // 4. Trigger download
  if (typeof document !== 'undefined') {
    const link = document.createElement('a');
    link.download = fileName || `postcard-${Date.now()}.png`;
    link.href = dataUrl;
    link.dataset.testid = 'export-download-link';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return dataUrl;
};

/**
 * Checks whether Web Share API supports file sharing on current device.
 */
export const canShareFiles = (): boolean => {
  if (typeof navigator === 'undefined' || typeof navigator.canShare !== 'function') {
    return false;
  }
  try {
    const testFile = new File(['test'], 'test.png', { type: 'image/png' });
    return navigator.canShare({ files: [testFile] });
  } catch {
    return false;
  }
};

/**
 * Shares exported postcard via Web Share API if supported.
 */
export const sharePostcardFile = async (
  dataUrl: string,
  fileName?: string
): Promise<boolean> => {
  if (!canShareFiles()) {
    return false;
  }

  try {
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    const finalName = fileName || `postcard-${Date.now()}.png`;
    const file = new File([blob], finalName, { type: 'image/png' });

    await navigator.share({
      files: [file],
      title: 'Открытка из Postcard Studio',
      text: 'Создано в Postcard Studio',
    });
    return true;
  } catch (e) {
    console.warn('Share aborted or failed:', e);
    return false;
  }
};
