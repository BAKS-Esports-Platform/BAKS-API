import { EntityMetadata } from 'typeorm';

export async function isRelation(
  propertyName: string,
  entityMetadata: EntityMetadata,
): Promise<boolean> {
  const relation = entityMetadata.findRelationWithPropertyPath(propertyName);
  return !!relation; // Return true if the relation exists
}
