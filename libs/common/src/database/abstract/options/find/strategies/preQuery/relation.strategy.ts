import { isRelation } from '@app/common/utils/relation-orm.utils';
import { FindOptionsStrategy, StrategyContext } from '../../strategy.interface';

export class RelationsAddStrategy<TEntity>
  implements FindOptionsStrategy<TEntity, 'relations'>
{
  key = 'relations' as const;

  async setup(
    value: readonly (keyof TEntity)[],
    context?: StrategyContext<TEntity>,
  ): Promise<void> {
    if (!value || value.length === 0 || !context) return;

    for (const relation of value) {
      if (await isRelation(String(relation), context.metadata)) {
        context.builder.leftJoinAndSelect(
          `entity.${String(relation)}`,
          String(relation),
        );
      }
    }
  }
}
