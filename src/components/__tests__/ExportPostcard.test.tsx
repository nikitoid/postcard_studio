import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { createRef } from 'react';
import { ExportButton } from '../ExportButton';
import { App } from '../../App';
import {
  exportPostcardToPng,
  dataUrlToFile,
  canSharePostcardFiles,
  sharePostcard,
} from '../../lib/exportPostcard';
import { toPng } from 'html-to-image';
import { toast } from 'sonner';

vi.mock('html-to-image', () => ({
  toPng: vi.fn(),
}));

vi.mock('sonner', () => {
  const toastMock = {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  };
  return {
    toast: toastMock,
    Toaster: () => <div data-testid="mock-toaster" />,
  };
});

describe('Export Postcard & ExportButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const dummyDimensions = {
    stageWidth: 600,
    stageHeight: 800,
    blockWidth: 150,
    blockHeight: 60,
    naturalWidth: 1200,
    naturalHeight: 1600,
  };

  const sampleBase64Png =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

  it('dataUrlToFile: synchronously converts valid base64 dataUrl to File with image/png type', () => {
    const file = dataUrlToFile(sampleBase64Png, 'custom-card.png');

    expect(file).toBeInstanceOf(File);
    expect(file.name).toBe('custom-card.png');
    expect(file.type).toBe('image/png');
    expect(file.size).toBeGreaterThan(0);
    expect(file.lastModified).toBeGreaterThan(0);
  });

  it('canSharePostcardFiles: returns true only when navigator.share and canShare accept file', () => {
    const originalShare = navigator.share;
    const originalCanShare = navigator.canShare;

    Object.defineProperty(navigator, 'share', {
      value: vi.fn(),
      configurable: true,
      writable: true,
    });
    Object.defineProperty(navigator, 'canShare', {
      value: vi.fn(() => true),
      configurable: true,
      writable: true,
    });

    expect(canSharePostcardFiles()).toBe(true);

    // If canShare returns false
    (navigator.canShare as unknown as ReturnType<typeof vi.fn>).mockReturnValueOnce(false);
    expect(canSharePostcardFiles()).toBe(false);

    Object.defineProperty(navigator, 'share', { value: originalShare, configurable: true, writable: true });
    Object.defineProperty(navigator, 'canShare', { value: originalCanShare, configurable: true, writable: true });
  });

  it('shows error toast and does not call toPng when both signature fields are empty', async () => {
    const targetRef = createRef<HTMLDivElement>();
    const dummyDiv = document.createElement('div');
    // @ts-expect-error mutable ref for test
    targetRef.current = dummyDiv;

    render(
      <ExportButton
        targetRef={targetRef}
        to=""
        from="   "
        stageDimensions={dummyDimensions}
        templateName="Минимализм"
      />
    );

    const button = screen.getByTestId('export-button');
    expect(button).toHaveAttribute('aria-disabled', 'true');

    fireEvent.click(button);

    expect(toast.error).toHaveBeenCalledWith('Введите подпись');
    expect(toPng).not.toHaveBeenCalled();
  });

  it('successfully exports postcard when signature is provided', async () => {
    const targetRef = createRef<HTMLDivElement>();
    const dummyDiv = document.createElement('div');
    // @ts-expect-error mutable ref for test
    targetRef.current = dummyDiv;

    (toPng as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce(sampleBase64Png);

    const anchorClickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(
      <ExportButton
        targetRef={targetRef}
        to="Любимой маме"
        from="Анна"
        stageDimensions={dummyDimensions}
        templateName="Классика"
      />
    );

    const button = screen.getByTestId('export-button');
    expect(button).toHaveAttribute('aria-disabled', 'false');

    fireEvent.click(button);

    await waitFor(() => {
      expect(toPng).toHaveBeenCalledTimes(1);
    });

    const [calledNode, calledOptions] = (toPng as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(calledNode).toBe(dummyDiv);
    expect(calledOptions.cacheBust).toBe(true);
    expect(calledOptions.pixelRatio).toBe(2); // 1200 / 600 = 2

    // Check that filter function correctly ignores nodes with data-export-ignore="true"
    const ignoredNode = document.createElement('div');
    ignoredNode.dataset.exportIgnore = 'true';
    const normalNode = document.createElement('div');

    expect(calledOptions.filter(ignoredNode)).toBe(false);
    expect(calledOptions.filter(normalNode)).toBe(true);

    expect(anchorClickSpy).toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalledWith('Открытка сохранена');

    anchorClickSpy.mockRestore();
  });

  it('handles toPng error gracefully without crashing and resets loading state', async () => {
    const targetRef = createRef<HTMLDivElement>();
    const dummyDiv = document.createElement('div');
    // @ts-expect-error mutable ref for test
    targetRef.current = dummyDiv;

    (toPng as unknown as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
      new Error('Canvas rendering error')
    );

    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ExportButton
        targetRef={targetRef}
        to="Другу"
        from=""
        stageDimensions={dummyDimensions}
        templateName="Цветочный"
      />
    );

    const button = screen.getByTestId('export-button');
    fireEvent.click(button);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        'Не удалось сохранить открытку. Попробуйте ещё раз.'
      );
    });

    // Button should be ready again (not stuck in loading)
    expect(button).not.toBeDisabled();
    expect(screen.getByTestId('export-button')).toBeInTheDocument();

    consoleErrorSpy.mockRestore();
  });

  it('shows error toast if target DOM node is missing', async () => {
    const targetRef = createRef<HTMLDivElement>(); // current is null

    render(
      <ExportButton
        targetRef={targetRef}
        to="Кому-то"
        from="От кого-то"
        stageDimensions={dummyDimensions}
      />
    );

    const button = screen.getByTestId('export-button');
    fireEvent.click(button);

    expect(toast.error).toHaveBeenCalledWith('Не удалось найти открытку для экспорта');
    expect(toPng).not.toHaveBeenCalled();
  });

  it('exportPostcardToPng function sets download filename and cleans up link', async () => {
    const dummyNode = document.createElement('div');
    (toPng as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce(sampleBase64Png);

    let clickedDownload = '';
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clickedDownload = this.download;
    });

    await exportPostcardToPng({
      targetNode: dummyNode,
      naturalWidth: 1200,
      naturalHeight: 1600,
      stageWidth: 600,
      fileName: 'custom-card.png',
    });

    expect(clickedDownload).toBe('custom-card.png');
    // Verify no stray link remaining in document body
    expect(document.querySelector('[data-testid="export-download-link"]')).toBeNull();

    clickSpy.mockRestore();
  });

  it('shares postcard when clicking share button with valid signature', async () => {
    const originalShare = navigator.share;
    const originalCanShare = navigator.canShare;

    Object.defineProperty(navigator, 'share', {
      value: vi.fn(() => Promise.resolve()),
      configurable: true,
      writable: true,
    });
    Object.defineProperty(navigator, 'canShare', {
      value: vi.fn(() => true),
      configurable: true,
      writable: true,
    });

    (toPng as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce(sampleBase64Png);

    const targetRef = createRef<HTMLDivElement>();
    const dummyDiv = document.createElement('div');
    // @ts-expect-error mutable ref for test
    targetRef.current = dummyDiv;

    render(
      <ExportButton
        targetRef={targetRef}
        to="Любимой маме"
        from="Анна"
        stageDimensions={dummyDimensions}
        templateName="Классика"
        showShare={true}
      />
    );

    const shareBtn = screen.getByTestId('share-button');
    expect(shareBtn).toBeInTheDocument();
    expect(shareBtn).toHaveAttribute('aria-disabled', 'false');

    fireEvent.click(shareBtn);

    await waitFor(() => {
      expect(toPng).toHaveBeenCalledTimes(1);
      expect(navigator.share).toHaveBeenCalledWith({
        files: [expect.any(File)],
        title: 'Открытка',
      });
    });

    const shareArg = (navigator.share as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0];
    const sharedFile = shareArg.files[0] as File;
    expect(sharedFile.name).toContain('классика');
    expect(sharedFile.type).toBe('image/png');
    expect(toast.success).toHaveBeenCalledWith('Открытка отправлена');

    Object.defineProperty(navigator, 'share', { value: originalShare, configurable: true, writable: true });
    Object.defineProperty(navigator, 'canShare', { value: originalCanShare, configurable: true, writable: true });
  });

  it('shows error toast and does not call navigator.share when sharing with empty signature', async () => {
    const originalShare = navigator.share;
    const originalCanShare = navigator.canShare;

    Object.defineProperty(navigator, 'share', {
      value: vi.fn(() => Promise.resolve()),
      configurable: true,
      writable: true,
    });
    Object.defineProperty(navigator, 'canShare', {
      value: vi.fn(() => true),
      configurable: true,
      writable: true,
    });

    const targetRef = createRef<HTMLDivElement>();
    const dummyDiv = document.createElement('div');
    // @ts-expect-error mutable ref for test
    targetRef.current = dummyDiv;

    render(
      <ExportButton
        targetRef={targetRef}
        to=""
        from="   "
        stageDimensions={dummyDimensions}
        templateName="Минимализм"
        showShare={true}
      />
    );

    const shareBtn = screen.getByTestId('share-button');
    expect(shareBtn).toHaveAttribute('aria-disabled', 'true');

    fireEvent.click(shareBtn);

    expect(toast.error).toHaveBeenCalledWith('Введите подпись');
    expect(toPng).not.toHaveBeenCalled();
    expect(navigator.share).not.toHaveBeenCalled();

    Object.defineProperty(navigator, 'share', { value: originalShare, configurable: true, writable: true });
    Object.defineProperty(navigator, 'canShare', { value: originalCanShare, configurable: true, writable: true });
  });

  it('handles AbortError gracefully when user cancels share sheet without error toast', async () => {
    const originalShare = navigator.share;
    const originalCanShare = navigator.canShare;

    const abortError = Object.assign(new Error('User cancelled'), { name: 'AbortError' });
    Object.defineProperty(navigator, 'share', {
      value: vi.fn(() => Promise.reject(abortError)),
      configurable: true,
      writable: true,
    });
    Object.defineProperty(navigator, 'canShare', {
      value: vi.fn(() => true),
      configurable: true,
      writable: true,
    });

    (toPng as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce(sampleBase64Png);

    const targetRef = createRef<HTMLDivElement>();
    const dummyDiv = document.createElement('div');
    // @ts-expect-error mutable ref for test
    targetRef.current = dummyDiv;

    render(
      <ExportButton
        targetRef={targetRef}
        to="Другу"
        from="Сергей"
        stageDimensions={dummyDimensions}
        showShare={true}
      />
    );

    const shareBtn = screen.getByTestId('share-button');
    fireEvent.click(shareBtn);

    await waitFor(() => {
      expect(navigator.share).toHaveBeenCalled();
    });

    // Neither error nor success toast should be displayed
    expect(toast.error).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();

    // Button should be ready again (not stuck in loading)
    expect(shareBtn).not.toBeDisabled();
    expect(screen.getByText('Поделиться')).toBeInTheDocument();

    Object.defineProperty(navigator, 'share', { value: originalShare, configurable: true, writable: true });
    Object.defineProperty(navigator, 'canShare', { value: originalCanShare, configurable: true, writable: true });
  });

  it('shows error toast when sharing encounters a real runtime error', async () => {
    const originalShare = navigator.share;
    const originalCanShare = navigator.canShare;

    Object.defineProperty(navigator, 'share', {
      value: vi.fn(() => Promise.reject(new Error('Permission denied'))),
      configurable: true,
      writable: true,
    });
    Object.defineProperty(navigator, 'canShare', {
      value: vi.fn(() => true),
      configurable: true,
      writable: true,
    });

    (toPng as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce(sampleBase64Png);
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const targetRef = createRef<HTMLDivElement>();
    const dummyDiv = document.createElement('div');
    // @ts-expect-error mutable ref for test
    targetRef.current = dummyDiv;

    render(
      <ExportButton
        targetRef={targetRef}
        to="Другу"
        from="Сергей"
        stageDimensions={dummyDimensions}
        showShare={true}
      />
    );

    const shareBtn = screen.getByTestId('share-button');
    fireEvent.click(shareBtn);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Не удалось поделиться открыткой');
    });

    expect(shareBtn).not.toBeDisabled();
    expect(screen.getByText('Поделиться')).toBeInTheDocument();

    consoleErrorSpy.mockRestore();
    Object.defineProperty(navigator, 'share', { value: originalShare, configurable: true, writable: true });
    Object.defineProperty(navigator, 'canShare', { value: originalCanShare, configurable: true, writable: true });
  });

  it('sharePostcard returns "unsupported" if Web Share API is not supported', async () => {
    const originalCanShare = navigator.canShare;
    Object.defineProperty(navigator, 'canShare', {
      value: undefined,
      configurable: true,
      writable: true,
    });

    const dummyDiv = document.createElement('div');
    const result = await sharePostcard({
      targetNode: dummyDiv,
      naturalWidth: 1000,
      naturalHeight: 1000,
    });

    expect(result).toBe('unsupported');

    Object.defineProperty(navigator, 'canShare', { value: originalCanShare, configurable: true, writable: true });
  });

  it('hides share button even when showShare={true} if Web Share API is unsupported', () => {
    const originalShare = navigator.share;
    const originalCanShare = navigator.canShare;

    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true, writable: true });
    Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true, writable: true });

    const targetRef = createRef<HTMLDivElement>();
    const dummyDiv = document.createElement('div');
    // @ts-expect-error mutable ref for test
    targetRef.current = dummyDiv;

    render(
      <ExportButton
        targetRef={targetRef}
        to="Анне"
        from="Иван"
        stageDimensions={dummyDimensions}
        showShare={true}
      />
    );

    expect(screen.queryByTestId('share-button')).not.toBeInTheDocument();

    Object.defineProperty(navigator, 'share', { value: originalShare, configurable: true, writable: true });
    Object.defineProperty(navigator, 'canShare', { value: originalCanShare, configurable: true, writable: true });
  });

  it('hides share button when showShare={false} even if Web Share API is supported', () => {
    const originalShare = navigator.share;
    const originalCanShare = navigator.canShare;

    Object.defineProperty(navigator, 'share', {
      value: vi.fn(),
      configurable: true,
      writable: true,
    });
    Object.defineProperty(navigator, 'canShare', {
      value: vi.fn(() => true),
      configurable: true,
      writable: true,
    });

    const targetRef = createRef<HTMLDivElement>();
    const dummyDiv = document.createElement('div');
    // @ts-expect-error mutable ref for test
    targetRef.current = dummyDiv;

    render(
      <ExportButton
        targetRef={targetRef}
        to="Анне"
        from="Иван"
        stageDimensions={dummyDimensions}
        showShare={false}
      />
    );

    expect(screen.queryByTestId('share-button')).not.toBeInTheDocument();

    Object.defineProperty(navigator, 'share', { value: originalShare, configurable: true, writable: true });
    Object.defineProperty(navigator, 'canShare', { value: originalCanShare, configurable: true, writable: true });
  });

  it('exportPostcardToPng creates a Blob Object URL and revokes it after 1000ms', async () => {
    const originalCreateObjectURL = URL.createObjectURL;
    const originalRevokeObjectURL = URL.revokeObjectURL;

    const createObjectURLMock = vi.fn(
      (_obj: Blob | MediaSource) => 'blob:http://localhost/mock-postcard'
    );
    const revokeObjectURLMock = vi.fn();

    Object.defineProperty(URL, 'createObjectURL', {
      value: createObjectURLMock,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      value: revokeObjectURLMock,
      configurable: true,
      writable: true,
    });

    vi.useFakeTimers();

    const dummyNode = document.createElement('div');
    (toPng as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce(sampleBase64Png);

    let clickedHref = '';
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clickedHref = this.href;
    });

    try {
      await exportPostcardToPng({
        targetNode: dummyNode,
        naturalWidth: 1200,
        naturalHeight: 1600,
        stageWidth: 600,
        fileName: 'blob-card.png',
      });

      expect(createObjectURLMock).toHaveBeenCalledTimes(1);
      expect(createObjectURLMock.mock.calls[0][0]).toBeInstanceOf(Blob);
      expect(clickedHref).toBe('blob:http://localhost/mock-postcard');
      expect(revokeObjectURLMock).not.toHaveBeenCalled();

      vi.advanceTimersByTime(1000);
      expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:http://localhost/mock-postcard');
    } finally {
      clickSpy.mockRestore();
      vi.useRealTimers();
      Object.defineProperty(URL, 'createObjectURL', {
        value: originalCreateObjectURL,
        configurable: true,
        writable: true,
      });
      Object.defineProperty(URL, 'revokeObjectURL', {
        value: originalRevokeObjectURL,
        configurable: true,
        writable: true,
      });
    }
  });

  it('integration with App: handles input and exports from App interface', async () => {
    (toPng as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(sampleBase64Png);
    const anchorClickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(<App />);

    // Both desktop and mobile export containers are present
    expect(screen.getByTestId('desktop-export-container')).toBeInTheDocument();
    expect(screen.getByTestId('mobile-export-bar')).toBeInTheDocument();

    // Type into "Кому" input
    const toInput = screen.getByLabelText(/кому/i);
    fireEvent.change(toInput, { target: { value: 'Для дорогого дедушки' } });

    // Click desktop export button
    const desktopContainer = screen.getByTestId('desktop-export-container');
    const exportBtn = desktopContainer.querySelector('button')!;

    fireEvent.click(exportBtn);

    await waitFor(() => {
      expect(toPng).toHaveBeenCalled();
      expect(toast.success).toHaveBeenCalledWith('Открытка сохранена');
    });

    anchorClickSpy.mockRestore();
  });
});
