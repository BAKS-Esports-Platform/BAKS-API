import { I18nContext } from 'nestjs-i18n';
import { FindOptionsStrategy, StrategyContext } from '../../strategy.interface';

export class LanguageFilterStrategy<TEntity>
  implements FindOptionsStrategy<TEntity, 'language'>
{
  key = 'language' as const;

  async setup(
    value: keyof TEntity,
    context?: StrategyContext<TEntity>,
  ): Promise<void> {
    if (!context || !value) return;

    const langValue = I18nContext.current().lang;
    const columns = context.metadata.ownColumns.map(
      (column) => column.propertyName,
    );

    if (columns.includes(String(value))) {
      context.builder.andWhere(`entity.${String(value)} = :${String(value)}`, {
        [String(value)]: langValue,
      });
    }
  }
}
