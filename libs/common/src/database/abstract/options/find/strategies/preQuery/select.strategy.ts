import { isRelation } from '@app/common/utils/relation-orm.utils';
import { FindOptionsStrategy, StrategyContext } from '../../strategy.interface';

export class SelectPropertiesStrategy<TEntity>
  implements FindOptionsStrategy<TEntity, 'select'>
{
  key = 'select' as const;

  async setup(
    value: (keyof TEntity)[] | string[],
    context?: StrategyContext<TEntity>,
  ): Promise<void> {
    if (!context || !value || value.length === 0) return;

    const selectColumns: string[] = [];

    for (const col of value) {
      const colStr = String(col);
      let qualified = colStr;
      if (!colStr.includes('.')) {
        const rel = await isRelation(colStr, context.metadata);
        if (!rel) {
          qualified = `entity.${colStr}`;
        }
      }
      selectColumns.push(qualified);
    }
    context.builder.select(selectColumns);
  }
}
