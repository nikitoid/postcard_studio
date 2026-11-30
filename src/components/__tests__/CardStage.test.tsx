import { describe, it, expect, vi } from 'vitest';
import { render, screen, renderHook } from '@testing-library/react';
import { CardStage } from '../CardStage';
import { useImageDimensions } from '../../hooks/useImageDimensions';
import type { CardTemplate, SignatureState } from '../../types/postcard';

const mockTemplate: CardTemplate = {
  id: 'demo-01',
  name: 'Минимализм',
  src: '/src/assets/cards/demo-01.svg',
};

const mockSignature: SignatureState = {
  to: 'Анне',
  from: 'Ивана',
  fontId: 'inter',
  fontSizePct: 5,
  color: '#1F1B16',
  textShadow: false,
  textAlign: 'left',
  xPct: 20,
  yPct: 30,
};

describe('CardStage Component', () => {
  it('renders empty state when template is null', () => {
    const onPositionChange = vi.fn();
    render(
      <CardStage
        template={null}
        signature={mockSignature}
        onPositionChange={onPositionChange}
      />
    );

    expect(screen.getByTestId('card-stage-empty')).toBeInTheDocument();
    expect(screen.getByText('Открытка не выбрана')).toBeInTheDocument();
  });

  it('renders card image and signature overlay when template is provided', () => {
    const onPositionChange = vi.fn();
    render(
      <CardStage
        template={mockTemplate}
        signature={mockSignature}
        onPositionChange={onPositionChange}
      />
    );

    expect(screen.getByTestId('card-stage-container')).toBeInTheDocument();

    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', mockTemplate.src);
    expect(img).toHaveAttribute('alt', mockTemplate.name);

    expect(screen.getByTestId('signature-overlay')).toBeInTheDocument();
    expect(screen.getByText('Кому: Анне')).toBeInTheDocument();
    expect(screen.getByText('От кого: Ивана')).toBeInTheDocument();
  });

  it('renders pill hint outside the card node to exclude from export', () => {
    const onPositionChange = vi.fn();
    render(
      <CardStage
        template={mockTemplate}
        signature={mockSignature}
        onPositionChange={onPositionChange}
      />
    );

    const hint = screen.getByTestId('card-stage-hint');
    expect(hint).toBeInTheDocument();
    expect(hint).toHaveTextContent('Перетащите подпись, чтобы разместить её на открытке');
    expect(hint).toHaveAttribute('data-export-ignore', 'true');

    // Verify hint is NOT a child of card-stage-container (the exportable node)
    const cardContainer = screen.getByTestId('card-stage-container');
    expect(cardContainer).not.toContainElement(hint);
  });

  it('useImageDimensions resolves known dimensions synchronously by templateId even with hashed production src', () => {
    const { result } = renderHook(() =>
      useImageDimensions('/assets/demo-03-D0zy76Oi.svg', 'demo-03')
    );

    expect(result.current).toEqual({
      width: 1600,
      height: 1200,
      orientation: 'landscape',
      isLoading: false,
      error: null,
    });
  });
});

