import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SignatureOverlay, TEXT_SHADOW_STYLE } from '../SignatureOverlay';
import type { SignatureState } from '../../types/postcard';

const baseSignature: SignatureState = {
  to: '',
  from: '',
  fontId: 'inter',
  fontSizePct: 5,
  color: '#1F1B16',
  textShadow: false,
  textAlign: 'left',
  xPct: 10,
  yPct: 10,
};

describe('SignatureOverlay Component', () => {
  it('renders only "Кому: Анне" when only "to" is provided', () => {
    const onPositionChange = vi.fn();
    render(
      <SignatureOverlay
        signature={{ ...baseSignature, to: 'Анне', from: '' }}
        containerWidth={500}
        containerHeight={400}
        onPositionChange={onPositionChange}
      />
    );

    expect(screen.getByTestId('signature-to-line')).toHaveTextContent('Кому: Анне');
    expect(screen.queryByTestId('signature-from-line')).not.toBeInTheDocument();
    expect(screen.queryByText(/От кого:/)).not.toBeInTheDocument();
    expect(screen.queryByTestId('signature-empty-placeholder')).not.toBeInTheDocument();
  });

  it('renders only "От кого: Ивана" when only "from" is provided', () => {
    const onPositionChange = vi.fn();
    render(
      <SignatureOverlay
        signature={{ ...baseSignature, to: '', from: 'Ивана' }}
        containerWidth={500}
        containerHeight={400}
        onPositionChange={onPositionChange}
      />
    );

    expect(screen.getByTestId('signature-from-line')).toHaveTextContent('От кого: Ивана');
    expect(screen.queryByTestId('signature-to-line')).not.toBeInTheDocument();
    expect(screen.queryByText(/Кому:/)).not.toBeInTheDocument();
    expect(screen.queryByTestId('signature-empty-placeholder')).not.toBeInTheDocument();
  });

  it('renders both lines when both "to" and "from" are provided', () => {
    const onPositionChange = vi.fn();
    render(
      <SignatureOverlay
        signature={{ ...baseSignature, to: 'Анне', from: 'Ивана' }}
        containerWidth={500}
        containerHeight={400}
        onPositionChange={onPositionChange}
      />
    );

    expect(screen.getByTestId('signature-to-line')).toHaveTextContent('Кому: Анне');
    expect(screen.getByTestId('signature-from-line')).toHaveTextContent('От кого: Ивана');
    expect(screen.queryByTestId('signature-empty-placeholder')).not.toBeInTheDocument();
  });

  it('renders aesthetic placeholder with data-export-ignore="true" when both are empty', () => {
    const onPositionChange = vi.fn();
    render(
      <SignatureOverlay
        signature={{ ...baseSignature, to: '   ', from: '' }}
        containerWidth={500}
        containerHeight={400}
        onPositionChange={onPositionChange}
      />
    );

    const placeholder = screen.getByTestId('signature-empty-placeholder');
    expect(placeholder).toBeInTheDocument();
    expect(placeholder).toHaveTextContent('Введите подпись в панели управления');
    expect(placeholder).toHaveAttribute('data-export-ignore', 'true');
  });

  it('calculates font size in px as containerWidth * fontSizePct / 100', () => {
    const onPositionChange = vi.fn();
    const { rerender } = render(
      <SignatureOverlay
        signature={{ ...baseSignature, fontSizePct: 5 }}
        containerWidth={500}
        containerHeight={400}
        onPositionChange={onPositionChange}
      />
    );

    const overlay = screen.getByTestId('signature-overlay');
    // 500 * 5 / 100 = 25px
    expect(overlay.style.fontSize).toBe('25px');

    // Rerender with containerWidth = 800 and fontSizePct = 4 (800 * 4 / 100 = 32px)
    rerender(
      <SignatureOverlay
        signature={{ ...baseSignature, fontSizePct: 4 }}
        containerWidth={800}
        containerHeight={600}
        onPositionChange={onPositionChange}
      />
    );
    expect(overlay.style.fontSize).toBe('32px');
  });

  it('toggles text shadow style according to signature.textShadow', () => {
    const onPositionChange = vi.fn();
    const { rerender } = render(
      <SignatureOverlay
        signature={{ ...baseSignature, textShadow: true }}
        containerWidth={500}
        containerHeight={400}
        onPositionChange={onPositionChange}
      />
    );

    const overlay = screen.getByTestId('signature-overlay');
    expect(overlay.style.textShadow).toBe(TEXT_SHADOW_STYLE);

    rerender(
      <SignatureOverlay
        signature={{ ...baseSignature, textShadow: false }}
        containerWidth={500}
        containerHeight={400}
        onPositionChange={onPositionChange}
      />
    );
    expect(overlay.style.textShadow).toBe('none');
  });

  it('simulates pointerDown -> pointerMove -> pointerUp and calls onPositionChange clamped to 0..100%', () => {
    const onPositionChange = vi.fn();
    render(
      <SignatureOverlay
        signature={{ ...baseSignature, xPct: 10, yPct: 10 }}
        containerWidth={500}
        containerHeight={500}
        onPositionChange={onPositionChange}
      />
    );

    const overlay = screen.getByTestId('signature-overlay');

    // 1. Initiate drag at (50, 50)
    fireEvent.pointerDown(overlay, {
      clientX: 50,
      clientY: 50,
      pointerId: 1,
      button: 0,
    });

    // 2. Move pointer by (+150, +200) -> new position is (200, 250)
    // Initial left px = 10% of 500 = 50px. New left px = 50 + 150 = 200px (40%)
    // Initial top px = 10% of 500 = 50px. New top px = 50 + 200 = 250px (50%)
    fireEvent.pointerMove(overlay, {
      clientX: 200,
      clientY: 250,
      pointerId: 1,
    });

    expect(onPositionChange).toHaveBeenCalledWith(
      expect.objectContaining({
        xPct: 40,
        yPct: 50,
      })
    );

    // 3. Move beyond the right/bottom boundaries (drag to large coordinates)
    fireEvent.pointerMove(overlay, {
      clientX: 2000,
      clientY: 2000,
      pointerId: 1,
    });

    const lastCall = onPositionChange.mock.calls[onPositionChange.mock.calls.length - 1][0];
    expect(lastCall.xPct).toBeLessThanOrEqual(100);
    expect(lastCall.yPct).toBeLessThanOrEqual(100);
    expect(lastCall.xPct).toBeGreaterThanOrEqual(0);
    expect(lastCall.yPct).toBeGreaterThanOrEqual(0);

    // 4. Move beyond the left/top boundaries (drag to negative coordinates)
    fireEvent.pointerMove(overlay, {
      clientX: -500,
      clientY: -500,
      pointerId: 1,
    });

    const minCall = onPositionChange.mock.calls[onPositionChange.mock.calls.length - 1][0];
    expect(minCall.xPct).toBe(0);
    expect(minCall.yPct).toBe(0);

    // 5. Release pointer
    fireEvent.pointerUp(overlay, {
      pointerId: 1,
    });

    // Moving after release should not trigger any more position changes
    onPositionChange.mockClear();
    fireEvent.pointerMove(overlay, {
      clientX: 100,
      clientY: 100,
      pointerId: 1,
    });
    expect(onPositionChange).not.toHaveBeenCalled();
  });

  it('supports keyboard arrow positioning (1% step and 5% with Shift) and textAlign', () => {
    const onPositionChange = vi.fn();
    render(
      <SignatureOverlay
        signature={{ ...baseSignature, textAlign: 'center', xPct: 20, yPct: 30 }}
        containerWidth={500}
        containerHeight={500}
        onPositionChange={onPositionChange}
      />
    );

    const overlay = screen.getByTestId('signature-overlay');
    expect(overlay.style.textAlign).toBe('center');
    expect(overlay).toHaveAttribute('aria-roledescription', 'перетаскиваемая подпись');

    fireEvent.keyDown(overlay, { key: 'ArrowRight' });
    expect(onPositionChange).toHaveBeenLastCalledWith({ xPct: 21, yPct: 30 });

    fireEvent.keyDown(overlay, { key: 'ArrowDown', shiftKey: true });
    expect(onPositionChange).toHaveBeenLastCalledWith({ xPct: 20, yPct: 35 });

    fireEvent.keyDown(overlay, { key: 'ArrowLeft', shiftKey: true });
    expect(onPositionChange).toHaveBeenLastCalledWith({ xPct: 15, yPct: 30 });
  });
});

