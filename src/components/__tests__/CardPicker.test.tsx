import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, renderHook, within } from '@testing-library/react';
import { CardPicker } from '../CardPicker';
import { formatCardName, parseCardModules, extractCardId } from '../../data/cards';
import { getOrientation } from '../../lib/geometry';
import { useCardTemplates } from '../../hooks/useCardTemplates';
import type { CardTemplate } from '../../types/postcard';

const mockTemplates: CardTemplate[] = [
  { id: 'demo-01', name: 'Минимализм', src: '/src/assets/cards/demo-01.svg' },
  { id: 'demo-02', name: 'Классика', src: '/src/assets/cards/demo-02.svg' },
  { id: 'demo-03', name: 'Цветочный', src: '/src/assets/cards/demo-03.svg' },
  { id: 'demo-04', name: 'Терракотовая арка', src: '/src/assets/cards/demo-04.svg' },
  { id: 'demo-05', name: 'Звёздная ночь', src: '/src/assets/cards/demo-05.svg' },
  { id: 'demo-06', name: 'Почтовая винтажная', src: '/src/assets/cards/demo-06.svg' },
  { id: 'demo-07', name: 'Акварельный рассвет', src: '/src/assets/cards/demo-07.svg' },
  { id: 'demo-08', name: 'Золотая геометрия', src: '/src/assets/cards/demo-08.svg' },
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
    expect(formatCardName('demo-04.svg')).toBe('Терракотовая арка');
    expect(formatCardName('../assets/cards/demo-05.svg')).toBe('Звёздная ночь');
    expect(formatCardName('demo-06')).toBe('Почтовая винтажная');
    expect(formatCardName('/cards/demo-07.svg')).toBe('Акварельный рассвет');
    expect(formatCardName('demo-08.svg')).toBe('Золотая геометрия');
  });

  it('auto-formats unknown files into clean editorial names', () => {
    expect(formatCardName('summer-vibes-04.png')).toBe('Summer Vibes 04');
    expect(formatCardName('my-card-05.webp')).toBe('My Card 05');
    expect(formatCardName('demo-99.svg')).toBe('Demo 99');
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

  it('correctly discovers and naturally sorts all 8 studio cards with Russian labels', () => {
    const rawGlob: Record<string, string> = {
      '../assets/cards/demo-08.svg': '/src/assets/cards/demo-08.svg',
      '../assets/cards/demo-03.svg': '/src/assets/cards/demo-03.svg',
      '../assets/cards/demo-05.svg': '/src/assets/cards/demo-05.svg',
      '../assets/cards/demo-01.svg': '/src/assets/cards/demo-01.svg',
      '../assets/cards/demo-07.svg': '/src/assets/cards/demo-07.svg',
      '../assets/cards/demo-02.svg': '/src/assets/cards/demo-02.svg',
      '../assets/cards/demo-04.svg': '/src/assets/cards/demo-04.svg',
      '../assets/cards/demo-06.svg': '/src/assets/cards/demo-06.svg',
    };

    const parsed = parseCardModules(rawGlob);

    expect(parsed).toHaveLength(8);
    expect(parsed.map((t) => t.id)).toEqual([
      'demo-01',
      'demo-02',
      'demo-03',
      'demo-04',
      'demo-05',
      'demo-06',
      'demo-07',
      'demo-08',
    ]);
    expect(parsed.map((t) => t.name)).toEqual([
      'Минимализм',
      'Классика',
      'Цветочный',
      'Терракотовая арка',
      'Звёздная ночь',
      'Почтовая винтажная',
      'Акварельный рассвет',
      'Золотая геометрия',
    ]);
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
    expect(screen.getByText('Терракотовая арка')).toBeInTheDocument();
    expect(screen.getByText('Звёздная ночь')).toBeInTheDocument();
    expect(screen.getByText('Почтовая винтажная')).toBeInTheDocument();
    expect(screen.getByText('Акварельный рассвет')).toBeInTheDocument();
    expect(screen.getByText('Золотая геометрия')).toBeInTheDocument();

    const grid = screen.getByTestId('card-picker-grid');
    const buttons = within(grid).getAllByRole('button');
    expect(buttons).toHaveLength(8);

    // Selected item attributes
    expect(buttons[0]).toHaveAttribute('aria-pressed', 'false');
    expect(buttons[1]).toHaveAttribute('aria-pressed', 'true');
    expect(buttons[2]).toHaveAttribute('aria-pressed', 'false');

    // Selection badge exists on selected item
    expect(screen.getByTestId('card-selected-badge-demo-02')).toBeInTheDocument();
    expect(screen.queryByTestId('card-selected-badge-demo-01')).not.toBeInTheDocument();
    expect(screen.queryByTestId('card-selected-badge-demo-05')).not.toBeInTheDocument();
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

  it('filters templates by orientation (portrait, landscape, square, all)', () => {
    const onSelect = vi.fn();
    render(
      <CardPicker
        templates={mockTemplates}
        selectedId="demo-01"
        onSelect={onSelect}
      />
    );

    const grid = screen.getByTestId('card-picker-grid');
    expect(within(grid).getAllByRole('button')).toHaveLength(8);

    fireEvent.click(screen.getByRole('button', { name: 'Горизонтальные' }));
    expect(within(grid).getAllByRole('button')).toHaveLength(3);
    expect(screen.getByText('Цветочный')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Квадратные' }));
    expect(within(grid).getAllByRole('button')).toHaveLength(1);
    expect(screen.getByText('Золотая геометрия')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Вертикальные' }));
    expect(within(grid).getAllByRole('button')).toHaveLength(4);

    fireEvent.click(screen.getByRole('button', { name: 'Все' }));
    expect(within(grid).getAllByRole('button')).toHaveLength(8);
  });
});

describe('useCardTemplates automatic discovery', () => {
  it('automatically discovers all 8 cards from src/assets/cards/ in natural ascending order', () => {
    const { result } = renderHook(() => useCardTemplates());
    expect(result.current).toHaveLength(8);
    expect(result.current.map((t) => t.id)).toEqual([
      'demo-01',
      'demo-02',
      'demo-03',
      'demo-04',
      'demo-05',
      'demo-06',
      'demo-07',
      'demo-08',
    ]);
    expect(result.current.map((t) => t.name)).toEqual([
      'Минимализм',
      'Классика',
      'Цветочный',
      'Терракотовая арка',
      'Звёздная ночь',
      'Почтовая винтажная',
      'Акварельный рассвет',
      'Золотая геометрия',
    ]);
  });
});


