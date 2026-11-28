import { useState } from 'react';
import AverageRatingWidget from '../../components/AverageRatingWidget/AverageRatingWidget';
import AverageRuntimeWidget from '../../components/AverageRuntimeWidget/AverageRuntimeWidget';
import BestRatedGenreWidget from '../../components/BestRatedGenreWidget/BestRatedGenreWidget';
import BestWeightedGenreWidget from '../../components/BestWeightedGenreWidget/BestWeightedGenreWidget';
import DominantGenreWidget from '../../components/DominantGenreWidget/DominantGenreWidget';
import GenresCountWidget from '../../components/GenresCountWidget/GenresCountWidget';
import LeastProfitableMovieWidget, {
  type LeastProfitableMovie,
} from '../../components/LeastProfitableMovieWidget/LeastProfitableMovieWidget';
import MostPopularMovieWidget, {
  type MostPopularMovie,
} from '../../components/MostPopularMovieWidget/MostPopularMovieWidget';
import MostProfitableMovieWidget, {
  type MostProfitableMovie,
} from '../../components/MostProfitableMovieWidget/MostProfitableMovieWidget';
import MoviesCountWidget, {
  type MoviesPeriod,
} from '../../components/MoviesCountWidget/MoviesCountWidget';
import TopCountryWidget from '../../components/TopCountryWidget/TopCountryWidget';
import TopRatedMovieWidget, {
  type TopRatedMovie,
} from '../../components/TopRatedMovieWidget/TopRatedMovieWidget';
import type { WidgetDataStatus } from '../../components/WidgetCard/WidgetCard';
import './DashboardPage.css';

/** Precomputed indicators shown by the 12 widgets of the dashboard. */
export interface DashboardData {
  moviesCount: {
    count?: number | null;
    period?: MoviesPeriod;
  };
  averageRuntimeMinutes?: number | null;
  averageRating?: number | null;
  topCountry: {
    countryName?: string | null;
    count?: number | null;
  };
  topRatedMovie?: TopRatedMovie | null;
  mostPopularMovie?: MostPopularMovie | null;
  mostProfitableMovie?: MostProfitableMovie | null;
  leastProfitableMovie?: LeastProfitableMovie | null;
  genresCount?: number | null;
  dominantGenre: {
    genreName?: string | null;
    count?: number | null;
  };
  bestRatedGenre: {
    genreName?: string | null;
    average?: number | null;
  };
  bestWeightedGenre: {
    genreName?: string | null;
    weightedRating?: number | null;
  };
}

/** A named snapshot of dashboard indicators that the user can switch to. */
export interface DashboardDataset {
  id: string;
  label: string;
  data: DashboardData;
}

export interface DashboardPageProps {
  /** Named snapshots available in the scope selector. */
  datasets?: DashboardDataset[];
  /** Direct data override, useful for tests or single-snapshot callers. */
  data?: DashboardData;
  /** Shared fetch status applied to every widget on the page. */
  status?: WidgetDataStatus;
}

type SectionFilter = 'all' | 'films' | 'genres';

const SECTION_FILTERS: { id: SectionFilter; label: string }[] = [
  { id: 'all', label: 'Toutes les sections' },
  { id: 'films', label: 'Films' },
  { id: 'genres', label: 'Genres' },
];

export const DEFAULT_DASHBOARD_DATASETS: DashboardDataset[] = [
  {
    id: 'all',
    label: 'Tout le catalogue (2023–2027)',
    data: {
      moviesCount: { count: 1000, period: { from: 2023, to: 2027 } },
      averageRuntimeMinutes: 108,
      averageRating: 6.78,
      topCountry: { countryName: 'United States of America', count: 420 },
      topRatedMovie: {
        title: 'Inception',
        year: 2010,
        rating: 9.1,
      },
      mostPopularMovie: {
        title: 'Avatar : De feu et de cendres',
        year: 2025,
        popularity: 1036.49,
      },
      mostProfitableMovie: {
        title: 'La La Land',
        year: 2016,
        roi: 69667.36,
      },
      leastProfitableMovie: {
        title: 'The Room',
        year: 2003,
        roi: -100,
      },
      genresCount: 19,
      dominantGenre: { genreName: 'Drame', count: 420 },
      bestRatedGenre: { genreName: 'Animation', average: 7.41 },
      bestWeightedGenre: { genreName: 'Animation', weightedRating: 7.68 },
    },
  },
  {
    id: 'recent',
    label: 'Sorties récentes (2026–2027)',
    data: {
      moviesCount: { count: 240, period: { from: 2026, to: 2027 } },
      averageRuntimeMinutes: 114,
      averageRating: 7.12,
      topCountry: { countryName: 'France', count: 85 },
      topRatedMovie: {
        title: 'Dune : Troisième partie',
        year: 2026,
        rating: 8.9,
      },
      mostPopularMovie: {
        title: 'Super Mario Bros. 2',
        year: 2026,
        popularity: 845.2,
      },
      mostProfitableMovie: {
        title: 'Comédie locale',
        year: 2026,
        roi: 1250,
      },
      leastProfitableMovie: {
        title: 'Projet expérimental',
        year: 2027,
        roi: -45.5,
      },
      genresCount: 14,
      dominantGenre: { genreName: 'Science-Fiction', count: 72 },
      bestRatedGenre: { genreName: 'Documentaire', average: 7.85 },
      bestWeightedGenre: { genreName: 'Animation', weightedRating: 7.92 },
    },
  },
];

/**
 * Collects unique non-empty genre names appearing across the genre widgets so
 * the user can highlight a genre across the cards that feature it.
 */
function collectHighlightedGenreOptions(data: DashboardData): string[] {
  const candidates = [
    data.dominantGenre.genreName,
    data.bestRatedGenre.genreName,
    data.bestWeightedGenre.genreName,
  ];
  const seen = new Set<string>();
  const result: string[] = [];

  for (const candidate of candidates) {
    const trimmed = typeof candidate === 'string' ? candidate.trim() : '';
    if (trimmed !== '' && !seen.has(trimmed)) {
      seen.add(trimmed);
      result.push(trimmed);
    }
  }
  return result;
}

function isGenreHighlighted(
  selectedGenre: string | null,
  genreName: string | null | undefined,
  status: WidgetDataStatus,
): boolean {
  if (selectedGenre === null || status !== 'ready') {
    return false;
  }
  const trimmed = typeof genreName === 'string' ? genreName.trim() : '';
  return trimmed === selectedGenre;
}

export default function DashboardPage({
  datasets,
  data,
  status = 'ready',
}: DashboardPageProps) {
  const availableDatasets = data
    ? [{ id: 'custom', label: 'Catalogue sélectionné', data }]
    : datasets && datasets.length > 0
      ? datasets
      : DEFAULT_DASHBOARD_DATASETS;

  const [selectedDatasetId, setSelectedDatasetId] = useState(
    availableDatasets[0].id,
  );
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>('all');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);

  const activeDataset =
    availableDatasets.find((dataset) => dataset.id === selectedDatasetId) ??
    availableDatasets[0];
  const activeData = activeDataset.data;

  const genreOptions = collectHighlightedGenreOptions(activeData);
  const activeGenre =
    selectedGenre !== null && genreOptions.includes(selectedGenre)
      ? selectedGenre
      : null;

  const genreValues = [
    activeData.dominantGenre.genreName,
    activeData.bestRatedGenre.genreName,
    activeData.bestWeightedGenre.genreName,
  ];
  const highlightedCount = genreValues.filter((name) =>
    isGenreHighlighted(activeGenre, name, status),
  ).length;

  const showFilms = sectionFilter === 'all' || sectionFilter === 'films';
  const showGenres = sectionFilter === 'all' || sectionFilter === 'genres';

  return (
    <main className="app-shell dashboard-page">
      <header className="dashboard-hero">
        <p className="dashboard-eyebrow">TMDB Discovery</p>
        <h1>Tableau de bord des films</h1>
        <p className="dashboard-intro">
          Explorez les données du catalogue : les films, leurs genres et leurs
          pays de production, à partir de la base de données locale.
        </p>
      </header>

      <div
        className="dashboard-controls"
        role="region"
        aria-label="Contrôles du tableau de bord"
      >
        <div
          className="dashboard-filter-group"
          role="group"
          aria-label="Filtrer les sections"
        >
          {SECTION_FILTERS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              className={`dashboard-filter-button${
                sectionFilter === id ? ' dashboard-filter-button-active' : ''
              }`}
              aria-pressed={sectionFilter === id}
              onClick={() => setSectionFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {availableDatasets.length > 1 && (
          <label className="dashboard-dataset-control">
            <span>Périmètre des données</span>
            <select
              aria-label="Périmètre des données"
              value={activeDataset.id}
              onChange={(event) => {
                setSelectedDatasetId(event.target.value);
              }}
            >
              {availableDatasets.map((dataset) => (
                <option key={dataset.id} value={dataset.id}>
                  {dataset.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {showFilms && (
        <section
          className="dashboard-section"
          aria-labelledby="dashboard-films-title"
        >
          <div className="dashboard-section-heading">
            <h2 id="dashboard-films-title">Films</h2>
            <p>Les films qui se distinguent dans notre catalogue</p>
          </div>
          <ul className="dashboard-widgets-grid">
            <li className="dashboard-widget-item">
              <MoviesCountWidget
                count={activeData.moviesCount.count}
                period={activeData.moviesCount.period}
                status={status}
              />
            </li>
            <li className="dashboard-widget-item">
              <AverageRuntimeWidget
                minutes={activeData.averageRuntimeMinutes}
                status={status}
              />
            </li>
            <li className="dashboard-widget-item">
              <AverageRatingWidget
                average={activeData.averageRating}
                status={status}
              />
            </li>
            <li className="dashboard-widget-item">
              <TopCountryWidget
                countryName={activeData.topCountry.countryName}
                count={activeData.topCountry.count}
                status={status}
              />
            </li>
            <li className="dashboard-widget-item">
              <TopRatedMovieWidget
                movie={activeData.topRatedMovie}
                status={status}
              />
            </li>
            <li className="dashboard-widget-item">
              <MostPopularMovieWidget
                movie={activeData.mostPopularMovie}
                status={status}
              />
            </li>
            <li className="dashboard-widget-item">
              <MostProfitableMovieWidget
                movie={activeData.mostProfitableMovie}
                status={status}
              />
            </li>
            <li className="dashboard-widget-item">
              <LeastProfitableMovieWidget
                movie={activeData.leastProfitableMovie}
                status={status}
              />
            </li>
          </ul>
        </section>
      )}

      {showGenres && (
        <section
          className="dashboard-section"
          aria-labelledby="dashboard-genres-title"
        >
          <div className="dashboard-section-heading">
            <h2 id="dashboard-genres-title">Genres</h2>
            <p>Les tendances de notre catalogue</p>
          </div>

          {status === 'ready' && genreOptions.length > 0 && (
            <div className="dashboard-genre-toolbar">
              <span className="dashboard-genre-toolbar-label">
                Mettre un genre en évidence :
              </span>
              <div
                className="dashboard-genre-chips"
                role="group"
                aria-label="Comparer un genre entre les widgets"
              >
                {genreOptions.map((genre) => {
                  const pressed = activeGenre === genre;
                  return (
                    <button
                      key={genre}
                      type="button"
                      className={`dashboard-genre-chip${
                        pressed ? ' dashboard-genre-chip-active' : ''
                      }`}
                      aria-pressed={pressed}
                      onClick={() => setSelectedGenre(pressed ? null : genre)}
                    >
                      {genre}
                    </button>
                  );
                })}
              </div>
              {activeGenre !== null && (
                <p className="dashboard-genre-summary" role="status">
                  {highlightedCount === 1
                    ? `1 widget affiche le genre ${activeGenre}`
                    : `${highlightedCount} widgets affichent le genre ${activeGenre}`}
                </p>
              )}
            </div>
          )}

          <ul className="dashboard-widgets-grid">
            <li className="dashboard-widget-item">
              <GenresCountWidget
                count={activeData.genresCount}
                status={status}
              />
            </li>
            <li
              className="dashboard-widget-item"
              data-highlighted={isGenreHighlighted(
                activeGenre,
                activeData.dominantGenre.genreName,
                status,
              )}
            >
              <DominantGenreWidget
                genreName={activeData.dominantGenre.genreName}
                count={activeData.dominantGenre.count}
                status={status}
              />
            </li>
            <li
              className="dashboard-widget-item"
              data-highlighted={isGenreHighlighted(
                activeGenre,
                activeData.bestRatedGenre.genreName,
                status,
              )}
            >
              <BestRatedGenreWidget
                genreName={activeData.bestRatedGenre.genreName}
                average={activeData.bestRatedGenre.average}
                status={status}
              />
            </li>
            <li
              className="dashboard-widget-item"
              data-highlighted={isGenreHighlighted(
                activeGenre,
                activeData.bestWeightedGenre.genreName,
                status,
              )}
            >
              <BestWeightedGenreWidget
                genreName={activeData.bestWeightedGenre.genreName}
                weightedRating={activeData.bestWeightedGenre.weightedRating}
                status={status}
              />
            </li>
          </ul>
        </section>
      )}
    </main>
  );
}
