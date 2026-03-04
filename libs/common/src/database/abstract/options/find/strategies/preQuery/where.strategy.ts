import { WhereOptions } from '@app/common/database/abstract/interfaces';
import { FindOptionsStrategy, StrategyContext } from '../../strategy.interface';

export class WhereStrategy<TEntity>
  implements FindOptionsStrategy<TEntity, 'where'>
{
  key = 'where' as const;

  async setup(
    value: WhereOptions,
    context?: StrategyContext<TEntity>,
  ): Promise<void> {
    if (!context || !value || !value.search || !value.type) return;

    const conditions: string[] = [];
    const parameters: Record<string, any> = {};
    const combineOperator = value.type === 'OR' ? ' OR ' : ' AND ';

    for (const col of Object.keys(value.search)) {
      const qualified = col.includes('.') ? col : `entity.${col}`;
      let condition: string;
      let paramKey = col;
      let paramValue = value.search[col];

      if (value.type === 'IN') {
        if (!Array.isArray(paramValue)) {
          paramValue = [paramValue];
        }
        condition = `${qualified} IN (:...${paramKey})`;
      } else {
        condition = `${qualified} = :${paramKey}`;
      }
      conditions.push(condition);
      parameters[paramKey] = paramValue;
    }

    const clause =
      value.type === 'IN'
        ? conditions.join(' AND ')
        : conditions.join(combineOperator);
    context.builder.andWhere(clause, parameters);
  }
}
