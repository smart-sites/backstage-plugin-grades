import type { ConfigApi, DiscoveryApi, FetchApi } from '@backstage/core-plugin-api';
import { GradesApi } from './GradesApi';
import { GradesCompany, GradesReview, GradesStats, GradesSummary } from './types';

/** The proxy path used when `grades.proxyPath` is not set. */
export const DEFAULT_PROXY_PATH = '/grades';

const COMPANY_ID = /^[0-9a-fA-F-]{36}$/;

/** An error answer from the Grades.com API, passed through the Backstage proxy. */
export class GradesApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'GradesApiError';
    this.status = status;
  }
}

/** A plain sentence for an error status, never the raw body. */
function messageFor(status: number): string {
  switch (status) {
    case 401:
      return 'Grades.com refused the API key. Check the key set in the Backstage proxy configuration.';
    case 402:
      return 'This Grades.com plan does not include API access.';
    case 403:
      return 'The Grades.com API key does not have the reviews:read and companies:read scopes.';
    case 404:
      return 'Grades.com does not know this business, or the API key cannot see it. Check the grades.com/company annotation.';
    case 429:
      return 'Grades.com is rate limiting requests. Try again in a minute.';
    default:
      return `Grades.com answered with status ${status}.`;
  }
}

/**
 * Talks to the Grades.com Reviews API through the Backstage proxy, so the secret API key stays in the backend
 * configuration and never reaches the browser.
 */
export class GradesClient implements GradesApi {
  private readonly discoveryApi: DiscoveryApi;
  private readonly fetchApi: FetchApi;
  private readonly proxyPath: string;

  constructor(options: { discoveryApi: DiscoveryApi; fetchApi: FetchApi; configApi?: ConfigApi }) {
    this.discoveryApi = options.discoveryApi;
    this.fetchApi = options.fetchApi;
    const configured = options.configApi?.getOptionalString('grades.proxyPath') ?? DEFAULT_PROXY_PATH;
    this.proxyPath = `/${configured.replace(/^\/+|\/+$/g, '')}`;
  }

  async getSummary(companyId: string, options: { limit?: number } = {}): Promise<GradesSummary> {
    if (!COMPANY_ID.test(companyId)) {
      throw new Error(`"${companyId}" is not a Grades.com business id (a uuid).`);
    }
    const limit = Math.min(Math.max(Math.trunc(options.limit ?? 5), 1), 20);
    const company = encodeURIComponent(companyId);

    const [companyBody, statsBody, reviewsBody] = await Promise.all([
      this.get<{ data: GradesCompany }>(`/companies/${company}`),
      this.get<{ data: GradesStats }>(`/companies/${company}/stats`),
      this.get<{ data: GradesReview[] }>(`/companies/${company}/reviews?sort=newest&limit=${limit}`),
    ]);

    return {
      company: companyBody.data,
      stats: statsBody.data,
      reviews: Array.isArray(reviewsBody.data) ? reviewsBody.data : [],
    };
  }

  private async get<T>(path: string): Promise<T> {
    const base = await this.discoveryApi.getBaseUrl('proxy');
    const response = await this.fetchApi.fetch(`${base}${this.proxyPath}${path}`, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new GradesApiError(response.status, messageFor(response.status));
    }
    return (await response.json()) as T;
  }
}
