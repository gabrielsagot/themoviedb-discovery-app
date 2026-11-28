import GenreRatingWidget from '../GenreRatingWidget/GenreRatingWidget';
import type { WidgetDataStatus } from '../WidgetCard/WidgetCard';

export interface BestWeightedGenreWidgetProps {
  /**
   * The name of the genre with the best weighted rating, as it must be written
   * (e.g. "Animation"). `null`, `undefined` or a blank name when no genre is
   * known: the widget then says that there is no data.
   */
  genreName?: string | null;
  /**
   * The weighted rating of the genre, on a scale of 0 to 10.
   *
   * The widget does not compute or apply any weighting formula itself: the
   * value is computed upstream according to the weighting formula and genre
   * eligibility rules validated and documented before real integration. `null`
   * or `undefined` when no eligible genre has a valid weighted rating: the
   * widget then shows no data, never a misleading 0. A real weighted rating of
   * 0 is shown as 0,00; any value outside 0 to 10 is rejected as missing data.
   */
  weightedRating?: number | null;
  /**
   * Whether the data is still being fetched (`loading`) or could not be
   * fetched (`error`). Defaults to `ready`.
   */
  status?: WidgetDataStatus;
}

/**
 * The "Meilleure note pondérée" widget of the dashboard: the genre with the
 * best weighted rating, with that rating out of 10 and two decimals.
 */
export default function BestWeightedGenreWidget({
  genreName,
  weightedRating,
  status = 'ready',
}: BestWeightedGenreWidgetProps) {
  return (
    <GenreRatingWidget
      label="Meilleure note pondérée"
      genreName={genreName}
      rating={weightedRating}
      status={status}
    />
  );
}
