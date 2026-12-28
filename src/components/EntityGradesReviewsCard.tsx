import { Entity } from '@backstage/catalog-model';
import { MissingAnnotationEmptyState, useEntity } from '@backstage/plugin-catalog-react';
import { GradesReviewsCard } from './GradesReviewsCard';

/** The entity annotation that holds the Grades.com business id (uuid). */
export const GRADES_COMPANY_ANNOTATION = 'grades.com/company';

/** True when the entity has a Grades.com business id. */
export function isGradesAvailable(entity: Entity): boolean {
  return Boolean(entity.metadata.annotations?.[GRADES_COMPANY_ANNOTATION]);
}

/** Props of {@link EntityGradesReviewsCard}. */
export interface EntityGradesReviewsCardProps {
  title?: string;
  limit?: number;
}

/** The reviews card for the current catalog entity, from its grades.com/company annotation. */
export function EntityGradesReviewsCard(props: EntityGradesReviewsCardProps) {
  const { entity } = useEntity();
  const companyId = entity.metadata.annotations?.[GRADES_COMPANY_ANNOTATION];
  if (!companyId) {
    return <MissingAnnotationEmptyState annotation={GRADES_COMPANY_ANNOTATION} />;
  }
  return <GradesReviewsCard companyId={companyId} title={props.title} limit={props.limit} />;
}
