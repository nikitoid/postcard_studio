import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { StudioHeader } from '../StudioHeader';

describe('StudioHeader Component', () => {
  it('renders portal back link to https://archive.mos.ru/, eyebrow, and italic PT Serif title', () => {
    render(
      <StudioHeader animationsEnabled={true} onToggleAnimations={vi.fn()} />
    );

    const header = screen.getByTestId('studio-header');
    expect(header).toBeInTheDocument();

    const portalLink = screen.getByTestId('portal-back-link');
    expect(portalLink).toHaveAttribute('href', 'https://archive.mos.ru/');
    expect(portalLink).toHaveTextContent(/На\s+главный\s+сайт/i);

    expect(
      screen.getByText(/ОТКРЫТКИ ИЗ\s+КОЛЛЕКЦИИ ГЛАВАРХИВА МОСКВЫ/i)
    ).toBeInTheDocument();

    const heading = screen.getByRole('heading', { level: 1, name: 'Студия открыток' });
    expect(heading).toBeInTheDocument();
  });

  it('toggles intro collapse state on mobile toggle button click', () => {
    render(
      <StudioHeader animationsEnabled={true} onToggleAnimations={vi.fn()} />
    );

    const introToggle = screen.getByTestId('studio-intro-toggle');
    expect(introToggle).toHaveAttribute('aria-expanded', 'false');
    expect(introToggle).toHaveTextContent('Читать полностью');

    fireEvent.click(introToggle);
    expect(introToggle).toHaveAttribute('aria-expanded', 'true');
    expect(introToggle).toHaveTextContent('Свернуть');

    fireEvent.click(introToggle);
    expect(introToggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('reflects animationsEnabled state and invokes onToggleAnimations', () => {
    const onToggleAnimations = vi.fn();
    const { rerender } = render(
      <StudioHeader
        animationsEnabled={true}
        onToggleAnimations={onToggleAnimations}
      />
    );

    const animBtn = screen.getByTestId('animations-toggle');
    expect(animBtn).toHaveAttribute('aria-pressed', 'true');
    expect(animBtn).toHaveAttribute('aria-label', 'Отключить анимации');

    fireEvent.click(animBtn);
    expect(onToggleAnimations).toHaveBeenCalledTimes(1);

    rerender(
      <StudioHeader
        animationsEnabled={false}
        onToggleAnimations={onToggleAnimations}
      />
    );
    expect(animBtn).toHaveAttribute('aria-pressed', 'false');
    expect(animBtn).toHaveAttribute('aria-label', 'Включить анимации');
  });

  it('hides header or intro block in embed modes', () => {
    const { rerender } = render(
      <StudioHeader
        showHeader={true}
        showIntro={false}
        animationsEnabled={true}
        onToggleAnimations={vi.fn()}
      />
    );

    expect(screen.getByTestId('studio-header')).toBeInTheDocument();
    expect(screen.queryByTestId('studio-intro-collapse')).not.toBeInTheDocument();

    rerender(
      <StudioHeader
        showHeader={false}
        showIntro={true}
        animationsEnabled={true}
        onToggleAnimations={vi.fn()}
      />
    );

    expect(screen.queryByTestId('studio-header')).not.toBeInTheDocument();
  });
});
