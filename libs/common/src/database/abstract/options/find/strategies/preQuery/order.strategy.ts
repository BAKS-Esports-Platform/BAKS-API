import { OrderOptionItem } from '@app/common/database/abstract/interfaces';
import { isRelation } from '@app/common/utils/relation-orm.utils';
import { FindOptionsStrategy, StrategyContext } from '../../strategy.interface';

export class OrderStrategy<TEntity>
  implements FindOptionsStrategy<TEntity, 'order'>
{
  key = 'order' as const;

  async setup(
    value: OrderOptionItem<TEntity> | OrderOptionItem<TEntity>[],
    context?: StrategyContext<TEntity>,
  ): Promise<void> {
    if (!context || !value) return;
    const orders = Array.isArray(value) ? value : [value];

    let isFirst = true;
    for (const orderItem of orders) {
      const col = String(orderItem.column);
      const direction =
        orderItem.order && orderItem.order.toUpperCase() === 'DESC'
          ? 'DESC'
          : 'ASC';

      // If the column isn't qualified, check if it's a relation.
      let columnQualified = col;
      if (!col.includes('.')) {
        const rel = await isRelation(col, context.metadata);
        if (!rel) {
          columnQualified = `entity.${col}`;
        }
      }

      if (isFirst) {
        context.builder.orderBy(columnQualified, direction);
        isFirst = false;
      } else {
        context.builder.addOrderBy(columnQualified, direction);
      }
    }
  }
}
