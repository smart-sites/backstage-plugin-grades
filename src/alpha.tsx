import {
  ApiBlueprint,
  configApiRef,
  createFrontendPlugin,
  discoveryApiRef,
  fetchApiRef,
} from '@backstage/frontend-plugin-api';
import { EntityCardBlueprint } from '@backstage/plugin-catalog-react/alpha';
import { gradesApiRef } from './api/GradesApi';
import { GradesClient } from './api/GradesClient';
import { isGradesAvailable } from './components/EntityGradesReviewsCard';

/** The Grades.com API for the new frontend system. */
export const gradesApi = ApiBlueprint.make({
  params: defineParams =>
    defineParams({
      api: gradesApiRef,
      deps: { discoveryApi: discoveryApiRef, fetchApi: fetchApiRef, configApi: configApiRef },
      factory: ({ discoveryApi, fetchApi, configApi }) => new GradesClient({ discoveryApi, fetchApi, configApi }),
    }),
});

/** The reviews card on entity pages with the grades.com/company annotation. */
export const gradesEntityCard = EntityCardBlueprint.make({
  name: 'reviews',
  params: {
    filter: isGradesAvailable,
    loader: () =>
      import('./components/EntityGradesReviewsCard').then(m => <m.EntityGradesReviewsCard />),
  },
});

/**
 * The Grades.com plugin for apps on the new frontend system.
 *
 * @alpha
 */
export default createFrontendPlugin({
  pluginId: 'grades',
  extensions: [gradesApi, gradesEntityCard],
});
