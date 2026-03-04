export function combine_query<T>(field_set: string[], entity: T) {
  const query = {};
  for (const field of field_set) {
    if (!entity.hasOwnProperty(field)) {
      throw new Error(`Field ${field} not found`);
    }
    query[field] = entity[field] ? String(entity[field]) : '';
  }
  return query;
}
