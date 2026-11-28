import WidgetCard from '../WidgetCard/WidgetCard';
import type { WidgetDataStatus } from '../WidgetCard/WidgetCard';
import WidgetName from '../WidgetName/WidgetName';
import WidgetValue from '../WidgetValue/WidgetValue';
import './GenreRatingWidget.css';

export interface GenreRatingWidgetProps {
  /** The name of the widget, shown as its heading. */
  label: string;
  /**
   * The name of the genre with the best rating, as it must be written (e.g.
   * "Animation"). `null`, `undefined` or a blank name when no genre is known:
   * the widget then says that there is no data.
   */
  genreName?: string | null;
  /**
   * The rating of the genre, on a scale of 0 to 10, already computed upstream.
   * `null` or `undefined` when the genre has no valid rating: the widget then
   * shows no data, and never a misleading 0. A real rating of 0 is shown as
   * 0,00; a value outside 0 to 10 is rejected and shows no data.
   */
  rating?: number | null;
  /** Optional caption shown under the rating to clarify the indicator. */
  caption?: string;
  /** Optional CSS class for the caption element. */
  captionClassName?: string;
  /**
   * Whether the data is still being fetched (`loading`) or could not be
   * fetched (`error`). Defaults to `ready`.
   */
  status?: WidgetDataStatus;
}

// French writes the decimal comma, and genre rating widgets always show two
// decimals: 7,41, 7,68, and 8,00 rather than 8.
const ratingFormat = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Shared component for dashboard widgets that display a genre and its rating
 * out of 10 with two decimals, such as "Meilleure note" and "Meilleure note
 * pondérée".
 */
export default function GenreRatingWidget({
  label,
  genreName,
  rating,
  caption,
  captionClassName = 'genre-rating-caption',
  status = 'ready',
}: GenreRatingWidgetProps) {
  const name = typeof genreName === 'string' ? genreName.trim() : '';
  // NaN and infinities fail the range comparison, so they are rejected too.
  const hasRating = typeof rating === 'number' && rating >= 0 && rating <= 10;

  if (status !== 'ready') {
    return <WidgetCard label={label} status={status} />;
  }
  if (name === '' || !hasRating) {
    return <WidgetCard label={label} status="empty" />;
  }

  return (
    <WidgetCard label={label}>
      <WidgetName>{name}</WidgetName>
      <WidgetValue
        value={ratingFormat.format(rating)}
        unit="/ 10"
        unitLabel="sur 10"
      />
      {caption ? <p className={captionClassName}>{caption}</p> : null}
    </WidgetCard>
  );
}
