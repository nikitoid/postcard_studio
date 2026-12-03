import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FontPicker } from '../FontPicker';
import { ControlsPanel } from '../ControlsPanel';
import { App } from '../../App';
import { FONTS } from '../../data/fonts';
import { DEFAULT_POSITION } from '../../lib/geometry';
import type { CardTemplate, SignatureState } from '../../types/postcard';

const mockTemplates: CardTemplate[] = [
  { id: 'demo-01', name: 'Минимализм', src: '/src/assets/cards/demo-01.svg' },
  { id: 'demo-02', name: 'Классика', src: '/src/assets/cards/demo-02.svg' },
  { id: 'demo-03', name: 'Цветочный', src: '/src/assets/cards/demo-03.svg' },
];

const mockSignature: SignatureState = {
  to: 'Любимой маме',
  from: 'Анна',
  fontId: 'cormorant-garamond',
  fontSizePct: 4.8,
  color: '#1F1B16',
  textShadow: true,
  textAlign: 'left',
  xPct: 55,
  yPct: 78,
};

describe('FontPicker Component', () => {
  it('renders all 8 fonts with title and sample phrase rendered in their own typeface', () => {
    const onSelect = vi.fn();
    render(
      <FontPicker
        selectedFontId="cormorant-garamond"
        onSelect={onSelect}
      />
    );

    expect(screen.getByTestId('font-picker-grid')).toBeInTheDocument();

    FONTS.forEach((font) => {
      const nameEl = screen.getByTestId(`font-name-${font.id}`);
      const sampleEl = screen.getByTestId(`font-sample-${font.id}`);

      expect(nameEl).toHaveTextContent(font.name);
      expect(nameEl.style.fontFamily.replace(/['"]/g, '')).toBe(
        font.fontFamily.replace(/['"]/g, '')
      );

      expect(sampleEl).toHaveTextContent('С любовью');
      expect(sampleEl.style.fontFamily.replace(/['"]/g, '')).toBe(
        font.fontFamily.replace(/['"]/g, '')
      );
    });
  });

  it('highlights the active font with archival accent border and selection badge', () => {
    const onSelect = vi.fn();
    render(
      <FontPicker
        selectedFontId="cormorant-garamond"
        onSelect={onSelect}
      />
    );

    const activeBtn = screen.getByRole('button', { name: /Шрифт: Cormorant Garamond/i });
    expect(activeBtn).toHaveAttribute('aria-pressed', 'true');
    expect(activeBtn.className).toContain('border-archive-accent');

    const inactiveBtn = screen.getByRole('button', { name: /Шрифт: Inter/i });
    expect(inactiveBtn).toHaveAttribute('aria-pressed', 'false');

    expect(
      screen.getByTestId('font-selected-badge-cormorant-garamond')
    ).toBeInTheDocument();
  });

  it('triggers onSelect with font id on click', () => {
    const onSelect = vi.fn();
    render(
      <FontPicker
        selectedFontId="inter"
        onSelect={onSelect}
      />
    );

    const caveatBtn = screen.getByRole('button', { name: /Шрифт: Caveat/i });
    fireEvent.click(caveatBtn);

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith('caveat');
  });
});

describe('ControlsPanel Component', () => {
  it('renders all 5 customization sections according to design-system/MASTER.md', () => {
    const onSelectCard = vi.fn();
    const onChangeSignature = vi.fn();
    const onApplyPreset = vi.fn();
    const onResetPosition = vi.fn();

    render(
      <ControlsPanel
        templates={mockTemplates}
        selectedCard={mockTemplates[0]}
        onSelectCard={onSelectCard}
        signature={mockSignature}
        onChangeSignature={onChangeSignature}
        onApplyPreset={onApplyPreset}
        onResetPosition={onResetPosition}
      />
    );

    // 1. Card Picker section
    expect(screen.getByTestId('controls-section-card')).toBeInTheDocument();
    expect(screen.getByText('Выберите открытку')).toBeInTheDocument();

    // 2. Signature inputs section
    expect(screen.getByTestId('controls-section-signature')).toBeInTheDocument();
    expect(screen.getByText('Подпись')).toBeInTheDocument();
    expect(screen.getByLabelText(/^Кому/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^От кого/i)).toBeInTheDocument();
    expect(screen.getByTestId('signature-to-counter')).toHaveTextContent(
      `${mockSignature.to.length}/80`
    );
    expect(screen.getByTestId('signature-from-counter')).toHaveTextContent(
      `${mockSignature.from.length}/80`
    );

    // 3. Font section
    expect(screen.getByTestId('controls-section-font')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Шрифт' })).toBeInTheDocument();

    // 4. Styling section
    expect(screen.getByTestId('controls-section-styling')).toBeInTheDocument();
    expect(screen.getByText('Оформление')).toBeInTheDocument();
    expect(screen.getByLabelText(/Размер текста/i)).toBeInTheDocument();
    expect(screen.getByTestId('font-size-display')).toHaveTextContent(
      `${mockSignature.fontSizePct}%`
    );
    expect(screen.getByLabelText(/Выбрать свой цвет/i)).toBeInTheDocument();

    // 5. Position section
    expect(screen.getByTestId('controls-section-position')).toBeInTheDocument();
    expect(screen.getByText('Положение')).toBeInTheDocument();
    expect(screen.getByTestId('preset-position-grid')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Сбросить позицию/i })).toBeInTheDocument();
  });

  it('enforces maxLength={80} on both input fields', () => {
    const onChangeSignature = vi.fn();
    render(
      <ControlsPanel
        templates={mockTemplates}
        selectedCard={mockTemplates[0]}
        onSelectCard={vi.fn()}
        signature={mockSignature}
        onChangeSignature={onChangeSignature}
        onApplyPreset={vi.fn()}
        onResetPosition={vi.fn()}
      />
    );

    const toInput = screen.getByLabelText(/^Кому/i);
    const fromInput = screen.getByLabelText(/^От кого/i);

    expect(toInput).toHaveAttribute('maxLength', '80');
    expect(fromInput).toHaveAttribute('maxLength', '80');
  });

  it('fires callbacks on input, slider, color, and preset interactions', () => {
    const onChangeSignature = vi.fn();
    const onApplyPreset = vi.fn();
    const onResetPosition = vi.fn();

    render(
      <ControlsPanel
        templates={mockTemplates}
        selectedCard={mockTemplates[0]}
        onSelectCard={vi.fn()}
        signature={mockSignature}
        onChangeSignature={onChangeSignature}
        onApplyPreset={onApplyPreset}
        onResetPosition={onResetPosition}
      />
    );

    // Text input
    fireEvent.change(screen.getByLabelText(/^Кому/i), {
      target: { value: 'Новый получатель' },
    });
    expect(onChangeSignature).toHaveBeenCalledWith({ to: 'Новый получатель' });

    // Slider
    fireEvent.change(screen.getByLabelText(/Размер текста/i), {
      target: { value: '6.5' },
    });
    expect(onChangeSignature).toHaveBeenCalledWith({ fontSizePct: 6.5 });

    // Color swatch click (Archival Red)
    const archivalRedSwatch = screen.getByRole('button', { name: 'Архивный красный' });
    fireEvent.click(archivalRedSwatch);
    expect(onChangeSignature).toHaveBeenCalledWith({ color: '#B42C23' });

    // Custom color input
    const customColorInput = screen.getByLabelText(/Выбрать свой цвет/i);
    fireEvent.change(customColorInput, { target: { value: '#123456' } });
    expect(onChangeSignature).toHaveBeenCalledWith({ color: '#123456' });

    // Text shadow toggle
    const shadowToggle = screen.getByLabelText(/Тень текста/i);
    fireEvent.click(shadowToggle);
    expect(onChangeSignature).toHaveBeenCalledWith({ textShadow: false });

    // 3x3 preset click (Center)
    const centerBtn = screen.getByRole('button', { name: 'Позиция: По центру' });
    fireEvent.click(centerBtn);
    expect(onApplyPreset).toHaveBeenCalledWith('center');

    // Reset button
    const resetBtn = screen.getByRole('button', { name: /Сбросить позицию/i });
    fireEvent.click(resetBtn);
    expect(onResetPosition).toHaveBeenCalledTimes(1);
  });
});

describe('App Integration', () => {
  it('automatically selects the first template and initializes default signature state', () => {
    render(<App />);

    expect(screen.getByTestId('card-stage-container')).toBeInTheDocument();
    // Default position is 10, 76
    const overlay = screen.getByTestId('signature-overlay');
    expect(overlay.style.left).toBe(`${DEFAULT_POSITION.xPct}%`);
    expect(overlay.style.top).toBe(`${DEFAULT_POSITION.yPct}%`);
  });

  it('updates card signature immediately when typing in "Кому" and "От кого"', () => {
    render(<App />);

    const toInput = screen.getByLabelText(/^Кому/i);
    const fromInput = screen.getByLabelText(/^От кого/i);

    fireEvent.change(toInput, { target: { value: 'Бабушке Нине' } });
    fireEvent.change(fromInput, { target: { value: 'Внук Алексей' } });

    expect(screen.getByText('Кому: Бабушке Нине')).toBeInTheDocument();
    expect(screen.getByText('От кого: Внук Алексей')).toBeInTheDocument();
  });

  it('changes fontFamily of signature on stage when font is picked in FontPicker', () => {
    render(<App />);

    const caveatBtn = screen.getByRole('button', { name: /Шрифт: Caveat/i });
    fireEvent.click(caveatBtn);

    const overlay = screen.getByTestId('signature-overlay');
    expect(overlay.style.fontFamily).toContain('Caveat');
  });

  it('updates coordinates when clicking a preset and resets on reset button', () => {
    render(<App />);

    const centerPreset = screen.getByRole('button', { name: 'Позиция: По центру' });
    fireEvent.click(centerPreset);

    const overlay = screen.getByTestId('signature-overlay');
    // After center preset, coordinates are calculated and rounded
    expect(overlay.style.left).not.toBe(`${DEFAULT_POSITION.xPct}%`);

    const resetBtn = screen.getByRole('button', { name: /Сбросить позицию/i });
    fireEvent.click(resetBtn);

    expect(overlay.style.left).toBe(`${DEFAULT_POSITION.xPct}%`);
    expect(overlay.style.top).toBe(`${DEFAULT_POSITION.yPct}%`);
  });

  it('preserves text, font, and custom position when switching between templates of same orientation (demo-01 -> demo-02)', () => {
    render(<App />);

    // 1. Enter custom text
    fireEvent.change(screen.getByLabelText(/^Кому/i), {
      target: { value: 'Любимой сестре' },
    });
    fireEvent.change(screen.getByLabelText(/^От кого/i), {
      target: { value: 'Брат' },
    });

    // 2. Pick custom font
    fireEvent.click(screen.getByRole('button', { name: /Шрифт: Caveat/i }));

    // 3. Move to custom position
    fireEvent.click(screen.getByRole('button', { name: 'Позиция: Левый верхний угол' }));

    const overlay = screen.getByTestId('signature-overlay');
    const customX = overlay.style.left;
    const customY = overlay.style.top;
    expect(customX).toBe('6%');
    expect(customY).toBe('6%');

    // 4. Switch to demo-02 (also portrait orientation)
    const classicCard = screen.getByRole('button', {
      name: /Выбрать шаблон: Классика/i,
    });
    fireEvent.click(classicCard);

    // Verify text, font, and position are preserved
    expect(screen.getByText('Кому: Любимой сестре')).toBeInTheDocument();
    expect(screen.getByText('От кого: Брат')).toBeInTheDocument();
    expect(overlay.style.fontFamily).toContain('Caveat');
    expect(overlay.style.left).toBe(customX);
    expect(overlay.style.top).toBe(customY);
  });

  it('preserves text and font but resets position to default when switching to different orientation (demo-02 portrait -> demo-03 landscape)', () => {
    render(<App />);

    // 1. Enter custom text & font
    fireEvent.change(screen.getByLabelText(/^Кому/i), {
      target: { value: 'Дорогому другу' },
    });
    fireEvent.change(screen.getByLabelText(/^От кого/i), {
      target: { value: 'Михаил' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Шрифт: Caveat/i }));

    // 2. Select demo-02 (portrait) and set custom position
    const classicCard = screen.getByRole('button', {
      name: /Выбрать шаблон: Классика/i,
    });
    fireEvent.click(classicCard);

    fireEvent.click(screen.getByRole('button', { name: 'Позиция: Левый верхний угол' }));
    const overlay = screen.getByTestId('signature-overlay');
    expect(overlay.style.left).toBe('6%');
    expect(overlay.style.top).toBe('6%');

    // 3. Switch to demo-03 (landscape orientation)
    const floralCard = screen.getByRole('button', {
      name: /Выбрать шаблон: Цветочный/i,
    });
    fireEvent.click(floralCard);

    // Verify text and font are preserved
    expect(screen.getByText('Кому: Дорогому другу')).toBeInTheDocument();
    expect(screen.getByText('От кого: Михаил')).toBeInTheDocument();
    expect(overlay.style.fontFamily).toContain('Caveat');

    // Position MUST be reset to DEFAULT_POSITION
    expect(overlay.style.left).toBe(`${DEFAULT_POSITION.xPct}%`);
    expect(overlay.style.top).toBe(`${DEFAULT_POSITION.yPct}%`);
  });

  it('updates textAlign, live FontPicker preview, custom color ring, active preset, and mobile tabs', () => {
    const onChangeSignature = vi.fn();
    render(
      <ControlsPanel
        templates={mockTemplates}
        selectedCard={mockTemplates[0]}
        onSelectCard={vi.fn()}
        signature={{
          ...mockSignature,
          to: 'Дорогой Елене',
          color: '#123456',
          xPct: 6,
          yPct: 6,
        }}
        onChangeSignature={onChangeSignature}
        onApplyPreset={vi.fn()}
        onResetPosition={vi.fn()}
      />
    );

    // Live text in FontPicker preview
    expect(screen.getByTestId('font-sample-inter')).toHaveTextContent('Дорогой Елене');

    // Custom color indicator active
    expect(screen.getByTestId('custom-color-label')).toHaveAttribute('data-custom-active', 'true');

    // Active 3x3 preset highlighted for (6, 6) -> top-left
    expect(
      screen.getByRole('button', { name: 'Позиция: Левый верхний угол' })
    ).toHaveAttribute('aria-pressed', 'true');

    // Text alignment button updates signature textAlign
    fireEvent.click(screen.getByRole('button', { name: 'По правому краю' }));
    expect(onChangeSignature).toHaveBeenCalledWith({ textAlign: 'right' });

    // Mobile tab bar switches active tab
    const fontTab = screen.getByRole('tab', { name: 'Шрифт' });
    fireEvent.click(fontTab);
    expect(fontTab).toHaveAttribute('aria-selected', 'true');
  });

  it('toggles collapsible Font, Styling, and Position accordion sections', () => {
    render(
      <ControlsPanel
        templates={mockTemplates}
        selectedCard={mockTemplates[0]}
        onSelectCard={vi.fn()}
        signature={mockSignature}
        onChangeSignature={vi.fn()}
        onApplyPreset={vi.fn()}
        onResetPosition={vi.fn()}
      />
    );

    const fontToggle = screen.getByTestId('controls-section-font-toggle');
    const stylingToggle = screen.getByTestId('controls-section-styling-toggle');
    const positionToggle = screen.getByTestId('controls-section-position-toggle');

    expect(fontToggle).toHaveAttribute('aria-expanded', 'false');
    expect(stylingToggle).toHaveAttribute('aria-expanded', 'true');
    expect(positionToggle).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(fontToggle);
    expect(fontToggle).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(stylingToggle);
    expect(stylingToggle).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(positionToggle);
    expect(positionToggle).toHaveAttribute('aria-expanded', 'true');
  });
});
