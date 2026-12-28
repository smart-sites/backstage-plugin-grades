import { ReactNode } from 'react';
import useAsync from 'react-use/esm/useAsync';
import { InfoCard, Link, Progress, WarningPanel } from '@backstage/core-components';
import { useApi } from '@backstage/core-plugin-api';
import { gradesApiRef } from '../api/GradesApi';
import { GradesReview, GradesSummary } from '../api/types';

/** Props of {@link GradesReviewsCard}. */
export interface GradesReviewsCardProps {
  /** The Grades.com business id (uuid). */
  companyId: string;
  /** Card title. Default "Reviews". */
  title?: string;
  /** How many recent reviews to list, 1 to 20. Default 5. */
  limit?: number;
}

/** Five stars for a rating, filled up to the rounded rating. */
export function stars(rating: number | null | undefined): string {
  if (rating === null || rating === undefined) return '';
  const filled = Math.min(5, Math.max(0, Math.round(rating)));
  return '\u2605'.repeat(filled) + '\u2606'.repeat(5 - filled);
}

function formatDate(value: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

const styles = {
  summary: { display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 8 },
  average: { fontSize: 32, fontWeight: 700, lineHeight: 1 },
  stars: { color: '#f5a623', fontSize: 18, letterSpacing: 1 },
  muted: { opacity: 0.7, fontSize: 13 },
  list: { listStyle: 'none', margin: 0, padding: 0 },
  item: { padding: '10px 0', borderTop: '1px solid rgba(127, 127, 127, 0.25)' },
  meta: { fontSize: 13, opacity: 0.75, marginTop: 2 },
  text: { margin: '6px 0 0', fontSize: 14, whiteSpace: 'pre-line' as const },
  platforms: { margin: '4px 0 12px', padding: 0, listStyle: 'none', fontSize: 13, opacity: 0.85 },
};

function ReviewItem({ review }: { review: GradesReview }) {
  const parts = [review.author || 'A reviewer', review.source_name, formatDate(review.published_at)].filter(Boolean);
  return (
    <li style={styles.item} data-testid="grades-review">
      {review.rating !== null && (
        <span style={styles.stars} aria-label={`${review.rating} out of 5 stars`}>
          {stars(review.rating)}
        </span>
      )}
      <div style={styles.meta}>{parts.join(' \u00b7 ')}</div>
      {review.text && <p style={styles.text}>{review.text}</p>}
      {review.external_url && (
        <Link to={review.external_url} target="_blank" rel="noopener noreferrer">
          View on {review.source_name}
        </Link>
      )}
    </li>
  );
}

/** The card body for a loaded summary. */
export function GradesReviewsContent({ summary }: { summary: GradesSummary }) {
  const { stats, reviews } = summary;
  const count = stats.reviews_total ?? stats.total;
  const average = stats.average_rating;
  const platforms = (stats.by_platform ?? []).filter(p => p.total > 0);

  return (
    <div>
      <div style={styles.summary}>
        <span style={styles.average} data-testid="grades-average">
          {average === null ? '-' : average.toFixed(1)}
        </span>
        <span style={styles.stars} aria-hidden="true">
          {stars(average)}
        </span>
        <span style={styles.muted} data-testid="grades-count">
          {count === 1 ? '1 review' : `${count.toLocaleString('en-US')} reviews`}
        </span>
      </div>
      {platforms.length > 1 && (
        <ul style={styles.platforms} aria-label="Ratings by review site">
          {platforms.map(p => (
            <li key={p.platform}>
              {p.name}: {p.average_rating === null ? '-' : p.average_rating.toFixed(1)} ({p.reviews_total ?? p.total})
            </li>
          ))}
        </ul>
      )}
      {reviews.length === 0 ? (
        <p style={styles.muted}>No reviews yet.</p>
      ) : (
        <ul style={styles.list} aria-label="Recent reviews">
          {reviews.map(review => (
            <ReviewItem key={review.uuid} review={review} />
          ))}
        </ul>
      )}
    </div>
  );
}

/** A card with a Grades.com business's average rating, review count and most recent reviews. */
export function GradesReviewsCard(props: GradesReviewsCardProps) {
  const { companyId, title = 'Reviews', limit = 5 } = props;
  const gradesApi = useApi(gradesApiRef);
  const { value, loading, error } = useAsync(
    () => gradesApi.getSummary(companyId, { limit }),
    [gradesApi, companyId, limit],
  );

  let body: ReactNode;
  if (loading) {
    body = <Progress />;
  } else if (error) {
    body = <WarningPanel severity="error" title="Could not load reviews from Grades.com" message={error.message} defaultExpanded />;
  } else if (value) {
    body = <GradesReviewsContent summary={value} />;
  }

  return (
    <InfoCard
      title={title}
      subheader={value ? `${value.company.name} on Grades.com` : undefined}
      deepLink={{ title: 'Open Grades.com', link: 'https://my.grades.com' }}
    >
      {body}
    </InfoCard>
  );
}
