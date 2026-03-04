import { CustomQueryOptions } from '@app/common/database/abstract/interfaces';
import { FindOptionsStrategy, StrategyContext } from '../../strategy.interface';

export class CustomQueryStrategy<TEntity>
  implements FindOptionsStrategy<TEntity, 'customQuery'>
{
  key = 'customQuery' as const;

  async setup(
    value: CustomQueryOptions<TEntity>,
    context?: StrategyContext<TEntity>,
  ): Promise<void> {
    if (!context || !value || !value.query) return;
    context.builder = value.query(context.builder);
  }
}
