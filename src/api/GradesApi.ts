import { createApiRef } from '@backstage/core-plugin-api';
import { GradesSummary } from './types';

/** Reads a Grades.com business's rating and recent reviews. */
export interface GradesApi {
  getSummary(companyId: string, options?: { limit?: number }): Promise<GradesSummary>;
}

/** The API reference of {@link GradesApi}. */
export const gradesApiRef = createApiRef<GradesApi>({
  id: 'plugin.grades.service',
});
