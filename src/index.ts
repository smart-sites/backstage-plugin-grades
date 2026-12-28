/**
 * Grades.com reviews for Backstage.
 *
 * @packageDocumentation
 */
export { gradesPlugin, EntityGradesCard, GradesCard } from './plugin';
export { GRADES_COMPANY_ANNOTATION, isGradesAvailable } from './components/EntityGradesReviewsCard';
export type { EntityGradesReviewsCardProps } from './components/EntityGradesReviewsCard';
export type { GradesReviewsCardProps } from './components/GradesReviewsCard';
export { gradesApiRef } from './api/GradesApi';
export type { GradesApi } from './api/GradesApi';
export { GradesClient, GradesApiError, DEFAULT_PROXY_PATH } from './api/GradesClient';
export type * from './api/types';
