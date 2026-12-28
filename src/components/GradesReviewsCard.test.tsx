import { ComponentProps } from 'react';
import { screen } from '@testing-library/react';
import { renderInTestApp, TestApiProvider } from '@backstage/test-utils';
import { GradesReviewsCard, stars } from './GradesReviewsCard';
import { gradesApiRef, GradesApi } from '../api/GradesApi';
import { GradesApiError } from '../api/GradesClient';
import { COMPANY_ID, summary } from '../__fixtures__/summary';

function renderCard(api: GradesApi, props: Partial<ComponentProps<typeof GradesReviewsCard>> = {}) {
  return renderInTestApp(
    <TestApiProvider apis={[[gradesApiRef, api]]}>
      <GradesReviewsCard companyId={COMPANY_ID} {...props} />
    </TestApiProvider>,
  );
}

describe('GradesReviewsCard', () => {
  it('shows the average rating, the review count, ratings by site and recent reviews', async () => {
    const api = { getSummary: jest.fn(async () => summary) };
    await renderCard(api, { limit: 3 });

    expect(api.getSummary).toHaveBeenCalledWith(COMPANY_ID, { limit: 3 });
    expect(await screen.findByTestId('grades-average')).toHaveTextContent('4.6');
    expect(screen.getByTestId('grades-count')).toHaveTextContent('134 reviews');
    expect(screen.getByText('Acme Dental on Grades.com')).toBeInTheDocument();
    expect(screen.getByText('Google: 4.7 (114)')).toBeInTheDocument();
    expect(screen.getByText('Facebook: 4.1 (20)')).toBeInTheDocument();

    const reviews = screen.getAllByTestId('grades-review');
    expect(reviews).toHaveLength(2);
    expect(reviews[0]).toHaveTextContent('Friendly staff and they fixed my crown the same day.');
    expect(reviews[0]).toHaveTextContent('Maria L. · Google · Oct 27, 2026');
    expect(screen.getByText('View on Google').closest('a')).toHaveAttribute(
      'href',
      'https://maps.google.com/?cid=1234567890',
    );
    // A review without stars, text, author or link still shows its site and date.
    expect(reviews[1]).toHaveTextContent('A reviewer · Facebook · Oct 20, 2026');
    expect(reviews[1].querySelector('a')).toBeNull();
  });

  it('says when there are no reviews yet', async () => {
    const api = {
      getSummary: jest.fn(async () => ({
        ...summary,
        stats: { total: 0, reviews_total: 0, average_rating: null, by_platform: [] },
        reviews: [],
      })),
    };
    await renderCard(api);
    expect(await screen.findByText('No reviews yet.')).toBeInTheDocument();
    expect(screen.getByTestId('grades-average')).toHaveTextContent('-');
    expect(screen.getByTestId('grades-count')).toHaveTextContent('0 reviews');
  });

  it('shows the error message when the API fails', async () => {
    const api = {
      getSummary: jest.fn(async () => {
        throw new GradesApiError(401, 'Grades.com refused the API key. Check the key set in the Backstage proxy configuration.');
      }),
    };
    await renderCard(api);
    expect(await screen.findByText(/Grades.com refused the API key/)).toBeInTheDocument();
  });
});

describe('stars', () => {
  it('rounds to whole stars and handles a missing rating', () => {
    expect(stars(4.62)).toBe('★★★★★');
    expect(stars(4.2)).toBe('★★★★☆');
    expect(stars(1)).toBe('★☆☆☆☆');
    expect(stars(null)).toBe('');
  });
});
