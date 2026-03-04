import { DataDto } from '@app/common/contracts/pagination';

export function extractEntities<TEntity>(
  result: DataDto<TEntity> | TEntity[],
): TEntity[] {
  if (Array.isArray(result)) {
    return result;
  } else {
    return result.data;
  }
}
