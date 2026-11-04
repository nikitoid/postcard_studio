import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { createRef } from 'react';
import { ExportButton } from '../ExportButton';
import { App } from '../../App';
import { exportPostcardToPng } from '../../lib/exportPostcard';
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

    (toPng as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
      'data:image/png;base64,mockPngDataUrl'
    );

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
    expect(screen.getByText('Скачать открытку')).toBeInTheDocument();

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
    (toPng as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
      'data:image/png;base64,dummy'
    );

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

  it('integration with App: handles input and exports from App interface', async () => {
    (toPng as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      'data:image/png;base64,mockAppExport'
    );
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
