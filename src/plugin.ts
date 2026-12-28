import {
  configApiRef,
  createApiFactory,
  createComponentExtension,
  createPlugin,
  discoveryApiRef,
  fetchApiRef,
} from '@backstage/core-plugin-api';
import { gradesApiRef } from './api/GradesApi';
import { GradesClient } from './api/GradesClient';

/** The Grades.com plugin for apps on the legacy frontend system. */
export const gradesPlugin = createPlugin({
  id: 'grades',
  apis: [
    createApiFactory({
      api: gradesApiRef,
      deps: { discoveryApi: discoveryApiRef, fetchApi: fetchApiRef, configApi: configApiRef },
      factory: ({ discoveryApi, fetchApi, configApi }) => new GradesClient({ discoveryApi, fetchApi, configApi }),
    }),
  ],
});

/** Reviews card for a catalog entity with the grades.com/company annotation. */
export const EntityGradesCard = gradesPlugin.provide(
  createComponentExtension({
    name: 'EntityGradesCard',
    component: {
      lazy: () => import('./components/EntityGradesReviewsCard').then(m => m.EntityGradesReviewsCard),
    },
  }),
);

/** Reviews card for a Grades.com business id given as a prop, for any page. */
export const GradesCard = gradesPlugin.provide(
  createComponentExtension({
    name: 'GradesCard',
    component: {
      lazy: () => import('./components/GradesReviewsCard').then(m => m.GradesReviewsCard),
    },
  }),
);
