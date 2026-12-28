import { screen } from '@testing-library/react';
import { Entity } from '@backstage/catalog-model';
import { EntityProvider } from '@backstage/plugin-catalog-react';
import { renderInTestApp, TestApiProvider } from '@backstage/test-utils';
import { EntityGradesReviewsCard, GRADES_COMPANY_ANNOTATION, isGradesAvailable } from './EntityGradesReviewsCard';
import { gradesApiRef } from '../api/GradesApi';
import { COMPANY_ID, summary } from '../__fixtures__/summary';

function entity(annotations: Record<string, string> = {}): Entity {
  return {
    apiVersion: 'backstage.io/v1alpha1',
    kind: 'Component',
    metadata: { name: 'patient-portal', annotations },
    spec: { type: 'website', owner: 'team-web', lifecycle: 'production' },
  };
}

describe('EntityGradesReviewsCard', () => {
  it('reads the business id from the grades.com/company annotation', async () => {
    const api = { getSummary: jest.fn(async () => summary) };
    await renderInTestApp(
      <TestApiProvider apis={[[gradesApiRef, api]]}>
        <EntityProvider entity={entity({ [GRADES_COMPANY_ANNOTATION]: COMPANY_ID })}>
          <EntityGradesReviewsCard title="Customer reviews" />
        </EntityProvider>
      </TestApiProvider>,
    );
    expect(await screen.findByText('Customer reviews')).toBeInTheDocument();
    expect(await screen.findByTestId('grades-average')).toHaveTextContent('4.6');
    expect(api.getSummary).toHaveBeenCalledWith(COMPANY_ID, { limit: 5 });
  });

  it('explains the missing annotation instead of calling the API', async () => {
    const api = { getSummary: jest.fn(async () => summary) };
    await renderInTestApp(
      <TestApiProvider apis={[[gradesApiRef, api]]}>
        <EntityProvider entity={entity()}>
          <EntityGradesReviewsCard />
        </EntityProvider>
      </TestApiProvider>,
    );
    expect((await screen.findAllByText(/grades\.com\/company/)).length).toBeGreaterThan(0);
    expect(api.getSummary).not.toHaveBeenCalled();
  });

  it('isGradesAvailable follows the annotation', () => {
    expect(isGradesAvailable(entity({ [GRADES_COMPANY_ANNOTATION]: COMPANY_ID }))).toBe(true);
    expect(isGradesAvailable(entity())).toBe(false);
  });
});
