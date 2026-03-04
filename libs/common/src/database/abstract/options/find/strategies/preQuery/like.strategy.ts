import { LikeSearchOptions } from '@app/common/database/abstract/interfaces';
import { FindOptionsStrategy, StrategyContext } from '../../strategy.interface';

export class LikeStrategy<TEntity>
  implements FindOptionsStrategy<TEntity, 'like'>
{
  key = 'like' as const;

  async setup(
    value: LikeSearchOptions,
    context?: StrategyContext<TEntity>,
  ): Promise<void> {
    if (!context || !value || !value.search) return;

    const searchObj = value.search;
    const combineType = value.type || 'AND';
    const operator = value.operator || 'LIKE';
    const notClause = value.not ? 'NOT ' : '';

    const conditions: string[] = [];
    const parameters: Record<string, any> = {};
    let paramIndex = 0;

    for (const col of Object.keys(searchObj)) {
      const terms = Array.isArray(searchObj[col])
        ? (searchObj[col] as string[])
        : [searchObj[col] as string];

      const colConditions: string[] = [];
      for (const term of terms) {
        const paramKey = `${col}_${paramIndex++}`;
        const qualified = col.includes('.') ? col : `entity.${col}`;
        colConditions.push(`${qualified} ${notClause}${operator} :${paramKey}`);
        parameters[paramKey] = `%${term}%`;
      }

      const colClause =
        colConditions.length > 1
          ? `(${colConditions.join(' OR ')})`
          : colConditions[0];
      conditions.push(colClause);
    }

    const clause = conditions.join(` ${combineType} `);
    context.builder.andWhere(clause, parameters);
  }
}
