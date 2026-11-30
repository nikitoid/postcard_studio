import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, renderHook, act } from '@testing-library/react';
import { ErrorBoundary } from '../ErrorBoundary';
import {
  usePostcardEditor,
  POSTCARD_DRAFT_STORAGE_KEY,
  DEFAULT_SIGNATURE,
} from '../../hooks/usePostcardEditor';

let shouldThrow = true;

const ThrowingChild: React.FC = () => {
  if (shouldThrow) {
    throw new Error('Test render failure');
  }
  return <div data-testid="healthy-child">Редактор работает</div>;
};

describe('ErrorBoundary', () => {
  it('renders Warm Editorial fallback UI when child throws and recovers on reset', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    shouldThrow = true;

    render(
      <ErrorBoundary>
        <ThrowingChild />
      </ErrorBoundary>
    );

    expect(screen.getByTestId('error-boundary-fallback')).toBeInTheDocument();
    expect(screen.getByText('Произошла непредвиденная ошибка')).toBeInTheDocument();

    shouldThrow = false;
    fireEvent.click(screen.getByRole('button', { name: /Восстановить редактор/i }));

    expect(screen.getByTestId('healthy-child')).toBeInTheDocument();

    consoleErrorSpy.mockRestore();
  });
});

describe('usePostcardEditor draft persistence', () => {
  it('saves valid draft to localStorage and restores it on remount', () => {
    const { result, unmount } = renderHook(() => usePostcardEditor());

    act(() => {
      result.current.handleChangeSignature({
        to: 'Дорогой маме',
        from: 'Ольга',
        fontId: 'caveat',
        fontSizePct: 6.2,
      });
    });

    const rawStored = window.localStorage.getItem(POSTCARD_DRAFT_STORAGE_KEY);
    expect(rawStored).toBeTruthy();

    unmount();

    const { result: restored } = renderHook(() => usePostcardEditor());
    expect(restored.current.signature.to).toBe('Дорогой маме');
    expect(restored.current.signature.from).toBe('Ольга');
    expect(restored.current.signature.fontId).toBe('caveat');
    expect(restored.current.signature.fontSizePct).toBe(6.2);
  });

  it('ignores corrupted or invalid localStorage draft values safely', () => {
    window.localStorage.setItem(POSTCARD_DRAFT_STORAGE_KEY, '{not-valid-json');

    const { result, unmount } = renderHook(() => usePostcardEditor());
    expect(result.current.signature).toEqual(DEFAULT_SIGNATURE);
    unmount();

    window.localStorage.setItem(
      POSTCARD_DRAFT_STORAGE_KEY,
      JSON.stringify({
        selectedCardId: 'non-existent-card',
        signature: {
          to: 12345,
          from: 'A'.repeat(120),
          fontId: 'unknown-font',
          fontSizePct: 99,
          color: 'not-a-hex',
          textShadow: 'yes',
          xPct: -50,
          yPct: 999,
        },
      })
    );

    const { result: sanitized } = renderHook(() => usePostcardEditor());
    expect(sanitized.current.activeCard?.id).toBe('demo-01');
    expect(sanitized.current.signature).toEqual({
      to: DEFAULT_SIGNATURE.to,
      from: 'A'.repeat(80),
      fontId: DEFAULT_SIGNATURE.fontId,
      fontSizePct: 9,
      color: DEFAULT_SIGNATURE.color,
      textShadow: DEFAULT_SIGNATURE.textShadow,
      textAlign: DEFAULT_SIGNATURE.textAlign,
      xPct: 0,
      yPct: 100,
    });
  });
});
