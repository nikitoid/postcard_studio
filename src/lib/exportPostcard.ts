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
 * Synchronously converts a base64 Data URL to a native File instance.
 * Does NOT use await fetch(dataUrl) to preserve iOS Safari's transient user activation.
 */
export const dataUrlToFile = (dataUrl: string, filename: string): File => {
  const parts = dataUrl.split(',');
  const base64Data = parts[1] || '';
  const binaryString = atob(base64Data);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);

  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  return new File([bytes], filename, {
    type: 'image/png',
    lastModified: Date.now(),
  });
};

/**
 * Checks whether Web Share API supports file sharing on current device.
 * Validates presence of navigator.share, navigator.canShare and file capability.
 */
export const canSharePostcardFiles = (): boolean => {
  if (
    typeof navigator === 'undefined' ||
    typeof navigator.share !== 'function' ||
    typeof navigator.canShare !== 'function'
  ) {
    return false;
  }

  try {
    const testFile = new File([new Uint8Array(1)], 'test.png', { type: 'image/png' });
    return navigator.canShare({ files: [testFile] });
  } catch {
    return false;
  }
};

/**
 * Alias for canSharePostcardFiles for backwards compatibility.
 */
export const canShareFiles = canSharePostcardFiles;

/**
 * Renders the postcard DOM node to a high-resolution base64 PNG Data URL
 * matching natural image dimensions without UI chrome or placeholders.
 */
export const generatePostcardDataUrl = async (
  options: ExportPostcardOptions
): Promise<string> => {
  const {
    targetNode,
    naturalWidth,
    naturalHeight,
    stageWidth,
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
  return toPng(targetNode, {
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
};

/**
 * Exports the postcard stage container to high-resolution PNG matching the natural
 * image dimensions and triggers browser file download.
 */
export const exportPostcardToPng = async (
  options: ExportPostcardOptions
): Promise<string> => {
  const dataUrl = await generatePostcardDataUrl(options);
  const fileName = options.fileName || `postcard-${Date.now()}.png`;

  // Trigger download via temporary Blob Object URL to avoid large base64 href memory overhead
  if (typeof document !== 'undefined') {
    const link = document.createElement('a');
    link.download = fileName;
    link.dataset.testid = 'export-download-link';

    if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      const file = dataUrlToFile(dataUrl, fileName);
      const objectUrl = URL.createObjectURL(file);
      link.href = objectUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } else {
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  return dataUrl;
};

/**
 * Shares the postcard PNG via native OS Share Sheet (iOS / Android).
 * Synchronously converts dataUrl to File, verifies navigator.canShare, and passes
 * only { files, title } without `text` to ensure apps don't discard the image on iOS.
 *
 * Returns:
 * - 'shared': Postcard shared successfully
 * - 'cancelled': User closed the native share sheet (AbortError)
 * - 'unsupported': Web Share API or file sharing not supported on this device/browser
 */
export const sharePostcard = async (
  options: ExportPostcardOptions
): Promise<'shared' | 'cancelled' | 'unsupported'> => {
  if (!canSharePostcardFiles()) {
    return 'unsupported';
  }

  const dataUrl = await generatePostcardDataUrl(options);
  const fileName = options.fileName || `postcard-${Date.now()}.png`;
  const file = dataUrlToFile(dataUrl, fileName);

  try {
    if (!navigator.canShare?.({ files: [file] })) {
      return 'unsupported';
    }

    // Do NOT pass `text` alongside `files`, because on iOS Safari / certain apps
    // passing text causes only the text to be shared, ignoring the image file.
    await navigator.share({
      files: [file],
      title: 'Открытка',
    });

    return 'shared';
  } catch (err) {
    const isAbort =
      (err instanceof Error && err.name === 'AbortError') ||
      (typeof DOMException !== 'undefined' && err instanceof DOMException && err.name === 'AbortError') ||
      (typeof err === 'object' && err !== null && (err as { name?: string }).name === 'AbortError');

    if (isAbort) {
      return 'cancelled';
    }

    throw err;
  }
};

/**
 * Legacy helper for sharing via Web Share API using existing dataUrl.
 */
export const sharePostcardFile = async (
  dataUrl: string,
  fileName?: string
): Promise<boolean> => {
  if (!canSharePostcardFiles()) {
    return false;
  }

  try {
    const finalName = fileName || `postcard-${Date.now()}.png`;
    const file = dataUrlToFile(dataUrl, finalName);

    if (!navigator.canShare?.({ files: [file] })) {
      return false;
    }

    await navigator.share({
      files: [file],
      title: 'Открытка',
    });
    return true;
  } catch (e) {
    console.warn('Share aborted or failed:', e);
    return false;
  }
};
