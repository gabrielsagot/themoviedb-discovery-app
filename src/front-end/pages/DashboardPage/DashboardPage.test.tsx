// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import DashboardPage, {
  DEFAULT_DASHBOARD_DATASETS,
  type DashboardData,
} from './DashboardPage';

afterEach(cleanup);

const FILM_WIDGET_TITLES = [
  'Films en base',
  'Durée moyenne',
  'Note moyenne',
  'Pays le plus représenté',
  'Film le mieux noté',
  'Film le plus populaire',
  'Film le plus rentable',
  'Film le moins rentable',
];

const GENRE_WIDGET_TITLES = [
  'Genres représentés',
  'Genre dominant',
  'Meilleure note',
  'Meilleure note pondérée',
];

describe('DashboardPage', () => {
  it('renders the dashboard hero and integrates all 12 widgets into the Films and Genres grids', () => {
    // Arrange and act
    render(<DashboardPage />);

    // Assert: title, intro and sections are present.
    expect(screen.getByRole('main')).toBeTruthy();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Tableau de bord des films',
      }),
    ).toBeTruthy();

    const filmsRegion = screen.getByRole('region', { name: 'Films' });
    const genresRegion = screen.getByRole('region', { name: 'Genres' });

    const filmList = within(filmsRegion).getByRole('list');
    const genreList = within(genresRegion).getByRole('list');

    expect(filmList.className).toBe('dashboard-widgets-grid');
    expect(genreList.className).toBe('dashboard-widgets-grid');

    // Assert: all 8 film widgets and 4 genre widgets appear in order inside their section grid.
    const filmHeadings = within(filmList)
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent);
    const genreHeadings = within(genreList)
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent);

    expect(filmHeadings).toEqual(FILM_WIDGET_TITLES);
    expect(genreHeadings).toEqual(GENRE_WIDGET_TITLES);
    expect(screen.getAllByRole('article')).toHaveLength(12);
    expect(screen.getByText('Inception')).toBeTruthy();
    expect(screen.getByText('7,68')).toBeTruthy();
  });

  it('filters visible sections when clicking the section filter buttons', () => {
    // Arrange
    render(<DashboardPage />);
    const allButton = screen.getByRole('button', {
      name: 'Toutes les sections',
    });
    const filmsButton = screen.getByRole('button', { name: 'Films' });
    const genresButton = screen.getByRole('button', { name: 'Genres' });

    // Act: filter to Films only.
    fireEvent.click(filmsButton);

    // Assert: only the 8 film widgets remain visible.
    expect(filmsButton.getAttribute('aria-pressed')).toBe('true');
    expect(allButton.getAttribute('aria-pressed')).toBe('false');
    expect(screen.queryByRole('region', { name: 'Films' })).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Genres' })).toBeNull();
    expect(screen.getAllByRole('article')).toHaveLength(8);

    // Act: filter to Genres only.
    fireEvent.click(genresButton);

    // Assert: only the 4 genre widgets remain visible.
    expect(genresButton.getAttribute('aria-pressed')).toBe('true');
    expect(screen.queryByRole('region', { name: 'Films' })).toBeNull();
    expect(screen.queryByRole('region', { name: 'Genres' })).toBeTruthy();
    expect(screen.getAllByRole('article')).toHaveLength(4);

    // Act: restore all sections.
    fireEvent.click(allButton);

    // Assert: all 12 widgets are visible again.
    expect(allButton.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getAllByRole('article')).toHaveLength(12);
  });

  it('updates every widget together when switching the active dataset', () => {
    // Arrange
    render(<DashboardPage />);
    const select = screen.getByRole('combobox', {
      name: 'Périmètre des données',
    });

    // Act: switch from the full catalog to recent releases.
    fireEvent.change(select, { target: { value: 'recent' } });

    // Assert: film and genre widgets update synchronously to the second snapshot.
    expect(screen.getByText('240')).toBeTruthy();
    expect(screen.getByText('Dune : Troisième partie')).toBeTruthy();
    expect(screen.getByText('France')).toBeTruthy();
    expect(screen.getByText('7,92')).toBeTruthy();
  });

  it('highlights all genre widgets matching a selected genre and clears selection cleanly', () => {
    // Arrange
    render(<DashboardPage />);
    const genresRegion = screen.getByRole('region', { name: 'Genres' });
    const animationButton = within(genresRegion).getByRole('button', {
      name: 'Animation',
    });

    // Act: select "Animation", which is shared by BestRatedGenreWidget and BestWeightedGenreWidget.
    fireEvent.click(animationButton);

    // Assert: two genre widget items are highlighted and announced.
    expect(animationButton.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('status').textContent).toBe(
      '2 widgets affichent le genre Animation',
    );
    const highlighted = genresRegion.querySelectorAll(
      '[data-highlighted="true"]',
    );
    expect(highlighted).toHaveLength(2);

    // Act: click again to toggle off.
    fireEvent.click(animationButton);

    // Assert: no widget stays highlighted.
    expect(animationButton.getAttribute('aria-pressed')).toBe('false');
    expect(
      genresRegion.querySelectorAll('[data-highlighted="true"]'),
    ).toHaveLength(0);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('drops a genre selection when switching to a dataset where that genre is absent', () => {
    // Arrange
    render(<DashboardPage />);
    const genresRegion = screen.getByRole('region', { name: 'Genres' });
    fireEvent.click(
      within(genresRegion).getByRole('button', { name: 'Drame' }),
    );
    expect(screen.getByRole('status').textContent).toBe(
      '1 widget affiche le genre Drame',
    );

    // Act: switch to recent releases, where "Drame" is not among the genre widgets.
    fireEvent.change(
      screen.getByRole('combobox', { name: 'Périmètre des données' }),
      { target: { value: 'recent' } },
    );

    // Assert: highlight resets cleanly rather than pointing to a missing genre.
    expect(screen.queryByRole('status')).toBeNull();
    expect(
      genresRegion.querySelectorAll('[data-highlighted="true"]'),
    ).toHaveLength(0);
  });

  it('propagates loading and error states across all 12 widgets even with an active genre highlight', () => {
    // Arrange: highlight a genre before transitioning to loading/error.
    const { rerender } = render(<DashboardPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Animation' }));

    // Act: loading state
    rerender(<DashboardPage status="loading" />);

    // Assert: every widget enters the loading state and highlights are suppressed.
    expect(screen.getAllByRole('status')).toHaveLength(12);
    expect(
      screen.queryByRole('group', {
        name: 'Comparer un genre entre les widgets',
      }),
    ).toBeNull();
    expect(document.querySelectorAll('[data-highlighted="true"]')).toHaveLength(
      0,
    );

    // Act: error state
    rerender(<DashboardPage status="error" />);

    // Assert: every widget reports the error alert.
    expect(screen.getAllByRole('alert')).toHaveLength(12);
  });

  it('accepts a direct data prop or custom datasets and handles partial or missing genre names', () => {
    // Arrange: custom single dataset with mixed present and null genres.
    const partialGenresData: DashboardData = {
      ...DEFAULT_DASHBOARD_DATASETS[0].data,
      dominantGenre: { genreName: 'Animation', count: 10 },
      bestRatedGenre: { genreName: null, average: null },
      bestWeightedGenre: { genreName: null, weightedRating: null },
    };

    // Act
    const { rerender } = render(<DashboardPage data={partialGenresData} />);
    fireEvent.click(screen.getByRole('button', { name: 'Animation' }));

    // Assert: dataset selector is omitted, only the valid matching genre card is highlighted.
    expect(
      screen.queryByRole('combobox', { name: 'Périmètre des données' }),
    ).toBeNull();
    expect(screen.getByRole('status').textContent).toBe(
      '1 widget affiche le genre Animation',
    );
    expect(document.querySelectorAll('[data-highlighted="true"]')).toHaveLength(
      1,
    );

    // Act: render with all genre names missing.
    rerender(
      <DashboardPage
        data={{
          ...partialGenresData,
          dominantGenre: { genreName: null, count: null },
          bestRatedGenre: { genreName: '   ', average: null },
        }}
      />,
    );
    expect(
      screen.queryByRole('group', {
        name: 'Comparer un genre entre les widgets',
      }),
    ).toBeNull();
    expect(screen.getAllByText('Aucune donnée disponible')).toHaveLength(3);

    // Act: fall back to defaults when an empty datasets array is passed.
    rerender(<DashboardPage datasets={[]} />);
    expect(
      screen.getByRole('combobox', { name: 'Périmètre des données' }),
    ).toBeTruthy();

    // Act: use a caller-provided non-empty datasets list.
    rerender(
      <DashboardPage
        datasets={[
          {
            id: 'custom-one',
            label: 'Jeu personnalisé',
            data: partialGenresData,
          },
        ]}
      />,
    );
    expect(screen.getByText('10')).toBeTruthy();
    expect(
      screen.queryByRole('combobox', { name: 'Périmètre des données' }),
    ).toBeNull();
  });
});
