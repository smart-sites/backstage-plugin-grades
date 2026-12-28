import { GradesSummary } from '../api/types';

/** Shapes from the Grades.com OpenAPI examples (GET /v1/companies/{company}, /stats, /reviews). */
export const COMPANY_ID = '924b265a-d5eb-4c8a-a88b-753a5aaba92a';

export const companyBody = {
  data: { uuid: COMPANY_ID, name: 'Acme Dental', location_nickname: 'Northside Office' },
};

export const statsBody = {
  data: {
    total: 128,
    average_rating: 4.62,
    ratings: { '1': 3, '2': 2, '3': 5, '4': 18, '5': 100 },
    reviews_total: 134,
    computed_at: '2026-11-12T15:04:05Z',
    by_platform: [
      { platform: 'google', name: 'Google', total: 110, average_rating: 4.7, reviews_total: 114, sources: ['google_maps'] },
      { platform: 'facebook', name: 'Facebook', total: 18, average_rating: 4.1, reviews_total: 20, sources: ['facebook'] },
    ],
  },
};

export const reviewsBody = {
  data: [
    {
      uuid: '9f1c2a64-1b2e-4c7a-9d0e-5a6b7c8d9e01',
      source: 'google',
      source_name: 'Google',
      site: 'google',
      rating: 5,
      text: 'Friendly staff and they fixed my crown the same day.',
      author: 'Maria L.',
      avatar: null,
      published_at: '2026-10-27T14:05:00Z',
      external_url: 'https://maps.google.com/?cid=1234567890',
    },
    {
      uuid: '4b8d0e2f-7a1c-4e3b-8f9a-0c1d2e3f4a52',
      source: 'facebook',
      source_name: 'Facebook',
      site: 'facebook',
      rating: null,
      text: null,
      author: null,
      avatar: null,
      published_at: '2026-10-20T10:00:00Z',
      external_url: null,
    },
  ],
  meta: { next_cursor: null },
};

export const summary: GradesSummary = {
  company: companyBody.data,
  stats: statsBody.data,
  reviews: reviewsBody.data,
};
