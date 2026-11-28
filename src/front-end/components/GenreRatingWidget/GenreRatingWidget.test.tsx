// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import GenreRatingWidget from './GenreRatingWidget';

afterEach(cleanup);

describe('GenreRatingWidget', () => {
  it('renders the default caption class when a caption is provided without a custom class', () => {
    // Arrange and act
    render(
      <GenreRatingWidget
        label="Note test"
        genreName="Animation"
        rating={7.5}
        caption="Indication de test"
      />,
    );

    // Assert: the default caption class is applied and visible.
    const caption = screen.getByText('Indication de test');
    expect(caption.className).toBe('genre-rating-caption');
    expect(screen.getByText('7,50')).toBeTruthy();
  });

  it('omits the caption element when no caption is provided', () => {
    // Arrange and act
    render(
      <GenreRatingWidget
        label="Note test"
        genreName="Animation"
        rating={7.5}
      />,
    );

    // Assert
    const card = screen.getByRole('article', { name: 'Note test' });
    expect(card.querySelector('.genre-rating-caption')).toBeNull();
  });
});
