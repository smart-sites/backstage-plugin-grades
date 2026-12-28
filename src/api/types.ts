/** A Grades.com business (location), as returned by GET /v1/companies/{company}. */
export interface GradesCompany {
  uuid: string;
  name: string;
  location_nickname?: string | null;
}

/** Rating statistics of one review platform. */
export interface GradesPlatformStats {
  platform: string;
  name: string;
  total: number;
  average_rating: number | null;
  reviews_total?: number;
}

/** Rating statistics, as returned by GET /v1/companies/{company}/stats. */
export interface GradesStats {
  /** Rated reviews. */
  total: number;
  /** Every review that counts, rated or not. */
  reviews_total?: number;
  average_rating: number | null;
  by_platform?: GradesPlatformStats[];
  computed_at?: string | null;
}

/** One review, as returned by GET /v1/companies/{company}/reviews. */
export interface GradesReview {
  uuid: string;
  /** Stars, 1 to 5; null for a review without stars. */
  rating: number | null;
  text: string | null;
  author: string | null;
  /** Display name of the review platform, such as "Google". */
  source_name: string;
  site: string;
  published_at: string | null;
  external_url: string | null;
}

/** Everything the card shows for one business. */
export interface GradesSummary {
  company: GradesCompany;
  stats: GradesStats;
  reviews: GradesReview[];
}
