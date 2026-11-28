import GenreRatingWidget from '../GenreRatingWidget/GenreRatingWidget';
import type { WidgetDataStatus } from '../WidgetCard/WidgetCard';
import './BestRatedGenreWidget.css';

export interface BestRatedGenreWidgetProps {
  /**
   * The name of the genre with the best average rating, as it must be written
   * (e.g. "Animation"). `null`, `undefined` or a blank name when no genre is
   * known: the widget then says that there is no data.
   */
  genreName?: string | null;
  /**
   * The average rating of the movies of that genre, on a scale of 0 to 10. It
   * is the **simple** average: every rated movie of the genre counts once,
   * whatever its number of votes. It is not the weighted rating, which gives
   * more weight to the movies with more votes, and the widget says so.
   *
   * The widget does not compute it: it is computed upstream over the valid
   * ratings of the genre. `null` or `undefined` when the genre has no valid
   * rating: the widget then shows no data, and never a rating of 0. A real
   * average of 0 is a rating, and is shown as 0,00; a value outside 0 to 10 is
   * not a rating of that scale and shows no data.
   */
  average?: number | null;
  /**
   * Whether the data is still being fetched (`loading`) or could not be
   * fetched (`error`). Defaults to `ready`.
   */
  status?: WidgetDataStatus;
}

/**
 * The "Meilleure note" widget of the dashboard: the genre with the best
 * average rating, with that average out of 10. The average is a simple one,
 * and the widget says so under the rating, so that it is not taken for a
 * weighted rating.
 */
export default function BestRatedGenreWidget({
  genreName,
  average,
  status = 'ready',
}: BestRatedGenreWidgetProps) {
  return (
    <GenreRatingWidget
      label="Meilleure note"
      genreName={genreName}
      rating={average}
      caption="Moyenne simple, non pondérée par les votes"
      captionClassName="best-rated-genre-caption"
      status={status}
    />
  );
}
