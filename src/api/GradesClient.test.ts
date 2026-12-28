import { GradesApiError, GradesClient } from './GradesClient';
import { COMPANY_ID, companyBody, reviewsBody, statsBody } from '../__fixtures__/summary';

const PROXY = 'http://localhost:7007/api/proxy';

function jsonResponse(status: number, body: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => body } as unknown as Response;
}

function setup(options: { proxyPath?: string; status?: number } = {}) {
  const fetch = jest.fn(async (url: string) => {
    if (options.status) return jsonResponse(options.status, { title: 'raw error body' });
    if (url.includes('/stats')) return jsonResponse(200, statsBody);
    if (url.includes('/reviews')) return jsonResponse(200, reviewsBody);
    return jsonResponse(200, companyBody);
  });
  const discoveryApi = { getBaseUrl: jest.fn(async () => PROXY) };
  const configApi = { getOptionalString: jest.fn(() => options.proxyPath) };
  const client = new GradesClient({
    discoveryApi,
    fetchApi: { fetch: fetch as unknown as typeof globalThis.fetch },
    configApi: configApi as any,
  });
  return { client, fetch, discoveryApi };
}

describe('GradesClient', () => {
  it('reads the business, its stats and its newest reviews through the proxy', async () => {
    const { client, fetch, discoveryApi } = setup();
    const summary = await client.getSummary(COMPANY_ID);

    expect(discoveryApi.getBaseUrl).toHaveBeenCalledWith('proxy');
    expect(fetch.mock.calls.map(call => call[0]).sort()).toEqual([
      `${PROXY}/grades/companies/${COMPANY_ID}`,
      `${PROXY}/grades/companies/${COMPANY_ID}/reviews?sort=newest&limit=5`,
      `${PROXY}/grades/companies/${COMPANY_ID}/stats`,
    ]);
    expect(summary.company.name).toBe('Acme Dental');
    expect(summary.stats.average_rating).toBe(4.62);
    expect(summary.reviews).toHaveLength(2);
  });

  it('never sends an Authorization header from the browser', async () => {
    const { client, fetch } = setup();
    await client.getSummary(COMPANY_ID);
    for (const call of fetch.mock.calls as unknown as [string, RequestInit][]) {
      const headers = (call[1]?.headers ?? {}) as Record<string, string>;
      expect(Object.keys(headers).map(h => h.toLowerCase())).not.toContain('authorization');
    }
  });

  it('uses grades.proxyPath and clamps the review limit', async () => {
    const { client, fetch } = setup({ proxyPath: '/reviews-api/' });
    await client.getSummary(COMPANY_ID, { limit: 99 });
    expect(fetch.mock.calls.map(call => call[0])).toContain(
      `${PROXY}/reviews-api/companies/${COMPANY_ID}/reviews?sort=newest&limit=20`,
    );
  });

  it('refuses a business id that is not a uuid without calling the API', async () => {
    const { client, fetch } = setup();
    await expect(client.getSummary('../admin')).rejects.toThrow('is not a Grades.com business id');
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([
    [401, 'refused the API key'],
    [403, 'reviews:read and companies:read'],
    [404, 'grades.com/company annotation'],
    [429, 'rate limiting'],
    [500, 'status 500'],
  ])('turns status %i into a plain message', async (status, text) => {
    const { client } = setup({ status });
    const error = await client.getSummary(COMPANY_ID).catch(e => e);
    expect(error).toBeInstanceOf(GradesApiError);
    expect(error.status).toBe(status);
    expect(error.message).toContain(text);
    expect(error.message).not.toContain('raw error body');
  });
});
