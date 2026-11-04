import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CardPicker } from '../CardPicker';
import { formatCardName, parseCardModules, extractCardId } from '../../data/cards';
import { getOrientation } from '../../hooks/useImageDimensions';
import type { CardTemplate } from '../../types/postcard';

const mockTemplates: CardTemplate[] = [
  { id: 'demo-01', name: 'Минимализм', src: '/src/assets/cards/demo-01.svg' },
  { id: 'demo-02', name: 'Классика', src: '/src/assets/cards/demo-02.svg' },
  { id: 'demo-03', name: 'Цветочный', src: '/src/assets/cards/demo-03.svg' },
];

describe('extractCardId & formatCardName', () => {
  it('extracts clean id from paths and filenames', () => {
    expect(extractCardId('../assets/cards/demo-01.svg')).toBe('demo-01');
    expect(extractCardId('/root/dir/summer-vibes-04.png')).toBe('summer-vibes-04');
    expect(extractCardId('C:\\cards\\my-card-05.webp')).toBe('my-card-05');
  });

  it('maps known dictionary IDs to predefined labels', () => {
    expect(formatCardName('demo-01')).toBe('Минимализм');
    expect(formatCardName('../assets/cards/demo-02.svg')).toBe('Классика');
    expect(formatCardName('/cards/demo-03.svg')).toBe('Цветочный');
  });

  it('auto-formats unknown files into clean editorial names', () => {
    expect(formatCardName('summer-vibes-04.png')).toBe('Summer Vibes 04');
    expect(formatCardName('my-card-05.webp')).toBe('My Card 05');
    expect(formatCardName('demo-04.svg')).toBe('Demo 04');
    expect(formatCardName('vintage_autumn_gold.jpg')).toBe('Vintage Autumn Gold');
  });
});

describe('parseCardModules', () => {
  it('converts Vite glob record into sorted CardTemplate array', () => {
    const rawGlob: Record<string, string> = {
      '../assets/cards/demo-03.svg': '/src/assets/cards/demo-03.svg',
      '../assets/cards/demo-01.svg': '/src/assets/cards/demo-01.svg',
      '../assets/cards/demo-10.svg': '/src/assets/cards/demo-10.svg',
      '../assets/cards/demo-02.svg': '/src/assets/cards/demo-02.svg',
    };

    const parsed = parseCardModules(rawGlob);

    expect(parsed).toHaveLength(4);
    // Verified natural numeric sort order: 01, 02, 03, 10
    expect(parsed.map((t) => t.id)).toEqual(['demo-01', 'demo-02', 'demo-03', 'demo-10']);
    expect(parsed[0]).toEqual({
      id: 'demo-01',
      name: 'Минимализм',
      src: '/src/assets/cards/demo-01.svg',
    });
    expect(parsed[3]).toEqual({
      id: 'demo-10',
      name: 'Demo 10',
      src: '/src/assets/cards/demo-10.svg',
    });
  });
});

describe('getOrientation', () => {
  it('correctly calculates orientation from aspect ratios', () => {
    expect(getOrientation(1600, 1200)).toBe('landscape');
    expect(getOrientation(1200, 1600)).toBe('portrait');
    expect(getOrientation(1000, 1000)).toBe('square');
  });
});

describe('CardPicker Component', () => {
  it('renders elegant empty state when templates array is empty', () => {
    const onSelect = vi.fn();
    render(<CardPicker templates={[]} selectedId={null} onSelect={onSelect} />);

    expect(screen.getByTestId('card-picker-empty')).toBeInTheDocument();
    expect(
      screen.getByText('Добавьте шаблоны в src/assets/cards/')
    ).toBeInTheDocument();
  });

  it('renders all templates in a gallery grid', () => {
    const onSelect = vi.fn();
    render(
      <CardPicker
        templates={mockTemplates}
        selectedId="demo-02"
        onSelect={onSelect}
      />
    );

    expect(screen.getByTestId('card-picker-grid')).toBeInTheDocument();
    expect(screen.getByText('Минимализм')).toBeInTheDocument();
    expect(screen.getByText('Классика')).toBeInTheDocument();
    expect(screen.getByText('Цветочный')).toBeInTheDocument();

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(3);

    // Selected item attributes
    expect(buttons[0]).toHaveAttribute('aria-pressed', 'false');
    expect(buttons[1]).toHaveAttribute('aria-pressed', 'true');
    expect(buttons[2]).toHaveAttribute('aria-pressed', 'false');

    // Selection badge exists on selected item
    expect(screen.getByTestId('card-selected-badge-demo-02')).toBeInTheDocument();
    expect(screen.queryByTestId('card-selected-badge-demo-01')).not.toBeInTheDocument();
  });

  it('fires onSelect with correct CardTemplate when clicked', () => {
    const onSelect = vi.fn();
    render(
      <CardPicker
        templates={mockTemplates}
        selectedId="demo-01"
        onSelect={onSelect}
      />
    );

    const classicButton = screen.getByRole('button', {
      name: /выбрать шаблон: классика/i,
    });
    fireEvent.click(classicButton);

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(mockTemplates[1]);
  });
});

