// @vitest-environment jsdom

import { composeStories } from '@storybook/react-vite';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import BestWeightedGenreWidget from './BestWeightedGenreWidget';
import * as stories from './BestWeightedGenreWidget.stories';

afterEach(cleanup);

// The stories of the widget, as Storybook shows them.
const {
  Nominal,
  LongName,
  WholeRating,
  ZeroWeightedRating,
  GenreWithoutRatings,
  NoKnownGenre,
  Loading,
  ErrorState,
  Mobile,
  DarkTheme,
} = composeStories(stories);

const emptyMessage = 'Meilleure note pondéréeAucune donnée disponible';

/**
 * Reads the card of the widget in the page.
 * @returns The article of the widget.
 */
function card(): HTMLElement {
  return screen.getByRole('article', { name: 'Meilleure note pondérée' });
}

/**
 * Reads what is written on screen in the widget, without the text that is
 * only meant for assistive technologies.
 * @returns The visible text of the card.
 */
function visibleText(): string {
  const clone = card().cloneNode(true) as HTMLElement;
  for (const hidden of clone.querySelectorAll('.visually-hidden')) {
    hidden.remove();
  }
  return clone.textContent;
}

describe('BestWeightedGenreWidget stories', () => {
  it('shows every story of the widget in Storybook', () => {
    // Arrange: every story is exported by the stories file.
    const storyNames = Object.keys(stories).filter(
      (name) => name !== 'default',
    );

    // Assert: each one renders a widget named "Meilleure note pondérée".
    expect(storyNames).toEqual([
      'Nominal',
      'LongName',
      'WholeRating',
      'ZeroWeightedRating',
      'GenreWithoutRatings',
      'NoKnownGenre',
      'Loading',
      'ErrorState',
      'Mobile',
      'DarkTheme',
    ]);
    for (const Story of [
      Nominal,
      LongName,
      WholeRating,
      ZeroWeightedRating,
      GenreWithoutRatings,
      NoKnownGenre,
      Loading,
      ErrorState,
      Mobile,
      DarkTheme,
    ]) {
      const { unmount } = render(<Story />);
      expect(card()).toBeTruthy();
      unmount();
    }
  });

  it('shows the nominal state of the mock-up: Animation, 7,68 / 10', () => {
    // Arrange and act
    render(<Nominal />);

    // Assert: the label, the genre and the weighted rating on its scale.
    expect(
      screen.getByRole('heading', {
        level: 3,
        name: 'Meilleure note pondérée',
      }),
    ).toBeTruthy();
    expect(visibleText()).toBe('Meilleure note pondéréeAnimation7,68 / 10');
    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('reads the scale as "sur 10" for assistive technologies', () => {
    // Arrange and act
    render(<Nominal />);

    // Assert: "/ 10" is hidden from screen readers and "sur 10" is read instead.
    expect(
      card().querySelector('.widget-value-unit')?.getAttribute('aria-hidden'),
    ).toBe('true');
    expect(screen.getByText('sur 10').className).toBe('visually-hidden');
  });

  it('wraps a long genre name instead of cutting it', () => {
    // Arrange and act
    render(<LongName />);

    // Assert
    const longName =
      'Film de science-fiction, de fantasy et d’aventures spatiales';
    expect(screen.getByText(longName).className).toBe('widget-name');
  });

  it('always shows two decimals', () => {
    // Arrange and act
    render(<WholeRating />);

    // Assert
    expect(visibleText()).toContain('8,00 / 10');
  });

  it('tells a weighted rating of 0 from a genre without ratings', () => {
    // Arrange and act
    const { unmount } = render(<ZeroWeightedRating />);
    const zero = visibleText();
    unmount();
    render(<GenreWithoutRatings />);
    const unrated = visibleText();

    // Assert: 0 is a real rating, whereas missing ratings show no data.
    expect(zero).toBe('Meilleure note pondéréeAnimation0,00 / 10');
    expect(unrated).toBe(emptyMessage);
    expect(unrated).not.toContain('0,00');
  });

  it('shows no data when no genre is known', () => {
    // Arrange and act
    render(<NoKnownGenre />);

    // Assert
    expect(visibleText()).toBe(emptyMessage);
  });

  it('shows a loading placeholder, announced and marked busy', () => {
    // Arrange and act
    render(<Loading />);

    // Assert
    expect(card().getAttribute('aria-busy')).toBe('true');
    expect(screen.getByRole('status').textContent).toBe('Chargement en cours');
    expect(card().textContent).not.toContain('Animation');
  });

  it('announces an error as an alert', () => {
    // Arrange and act
    render(<ErrorState />);

    // Assert
    expect(screen.getByRole('alert').textContent).toBe(
      'Les données sont indisponibles',
    );
    expect(card().textContent).not.toContain('7,68');
  });

  it('shows the same content on mobile and in the dark theme', () => {
    // Arrange and act
    const { unmount } = render(<Mobile />);
    const mobileText = visibleText();
    unmount();
    render(<DarkTheme />);

    // Assert
    expect(mobileText).toBe('Meilleure note pondéréeAnimation7,68 / 10');
    expect(visibleText()).toBe(mobileText);
  });

  it('documents its three properties and does not compute any weighting', () => {
    // Assert
    expect(Object.keys(stories.default.argTypes ?? {})).toEqual([
      'genreName',
      'weightedRating',
      'status',
    ]);
    expect(stories.default.tags).toContain('autodocs');
    expect(stories.default.title).toBe('Widgets/Meilleure note pondérée');
    expect(Mobile.globals).toEqual({
      viewport: { value: 'mobile1', isRotated: false },
    });
    expect(DarkTheme.globals).toEqual({ theme: 'dark' });
  });
});

describe('BestWeightedGenreWidget', () => {
  it.each([
    [7.68, '7,68'],
    [8, '8,00'],
    [0, '0,00'],
    [10, '10,00'],
    [7.6849, '7,68'],
    [7.6851, '7,69'],
    [9.999, '10,00'],
  ])('shows a weighted rating of %f as %s / 10', (weightedRating, expected) => {
    // Arrange and act
    render(
      <BestWeightedGenreWidget
        genreName="Animation"
        weightedRating={weightedRating}
      />,
    );

    // Assert
    expect(visibleText()).toBe(
      `Meilleure note pondéréeAnimation${expected} / 10`,
    );
  });

  it('trims the name of the genre', () => {
    // Arrange and act
    render(
      <BestWeightedGenreWidget genreName="  Animation  " weightedRating={7} />,
    );

    // Assert
    expect(screen.getByText('Animation').textContent).toBe('Animation');
  });

  it.each([
    ['a null name', null, 7],
    ['an undefined name', undefined, 7],
    ['an empty name', '', 7],
    ['a blank name', '   ', 7],
    ['a null weighted rating', 'Animation', null],
    ['an undefined weighted rating', 'Animation', undefined],
    ['a negative weighted rating', 'Animation', -0.1],
    ['a weighted rating above 10', 'Animation', 10.01],
    ['a non-numeric weighted rating', 'Animation', Number.NaN],
    ['an infinite weighted rating', 'Animation', Number.POSITIVE_INFINITY],
  ])('treats %s as missing data', (_label, genreName, weightedRating) => {
    // Arrange and act
    render(
      <BestWeightedGenreWidget
        genreName={genreName}
        weightedRating={weightedRating}
      />,
    );

    // Assert
    expect(visibleText()).toBe(emptyMessage);
  });

  it('shows the loading and error states whatever the data', () => {
    // Arrange and act
    const { unmount } = render(
      <BestWeightedGenreWidget
        genreName="Animation"
        weightedRating={7}
        status="loading"
      />,
    );
    expect(screen.getByRole('status')).toBeTruthy();
    expect(card().textContent).not.toContain('Animation');
    unmount();
    render(
      <BestWeightedGenreWidget
        genreName="Animation"
        weightedRating={7}
        status="error"
      />,
    );

    // Assert
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(card().textContent).not.toContain('Animation');
  });
});
