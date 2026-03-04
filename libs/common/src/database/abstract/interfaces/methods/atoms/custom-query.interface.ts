import { SelectQueryBuilder } from 'typeorm';

export interface CustomQueryOptions<T = any> {
  query: (qb: SelectQueryBuilder<T>) => SelectQueryBuilder<T>;
}
