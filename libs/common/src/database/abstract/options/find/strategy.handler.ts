import { I18nService } from 'nestjs-i18n';
import { AbstractFindOptions } from '../../interfaces';
import { SkipErrorStrategy } from './strategies/postQuery/skip-error.strategy';
import { TransformStrategy } from './strategies/postQuery/transform.strategy';
import {
  RelationsAddStrategy,
  LanguageFilterStrategy,
  OrderStrategy,
  SelectPropertiesStrategy,
  LikeStrategy,
  WhereStrategy,
  CustomQueryStrategy,
} from './strategies/preQuery';

import {
  FindOptionsStrategy,
  PostFindStrategy,
  StrategyContext,
} from './strategy.interface';

export function createFindOptionsStrategies<TEntity>(): Array<
  FindOptionsStrategy<TEntity, string>
> {
  return [
    new RelationsAddStrategy<TEntity>(),
    new LanguageFilterStrategy<TEntity>(),
    new OrderStrategy<TEntity>(),
    new SelectPropertiesStrategy<TEntity>(),
    new LikeStrategy<TEntity>(),
    new WhereStrategy<TEntity>(),
    new CustomQueryStrategy<TEntity>(),
  ];
}

export function createPostFindStrategies<TEntity>(
  i18nService: I18nService,
): Array<PostFindStrategy<TEntity, string>> {
  return [
    new SkipErrorStrategy<TEntity>(i18nService),
    new TransformStrategy<TEntity>(),
  ];
}
/**
 * Applies the given strategies to the provided options and context,
 * returning an accumulator with any options that need to be preserved.
 */
export async function applyFindOptionsStrategies<TEntity>(
  options: unknown,
  strategies: Array<FindOptionsStrategy<TEntity, string>>,
  context: StrategyContext<TEntity>,
): Promise<Partial<AbstractFindOptions<TEntity>>> {
  const appliedOptions: Partial<AbstractFindOptions<TEntity>> = {};

  const strategiesToApply = strategies.filter(
    (strategy) => options[strategy.key] !== undefined,
  );

  for (const strategy of strategiesToApply) {
    const key = strategy.key;
    const value = options[key];
    await strategy.setup(value, context);
  }
  return appliedOptions;
}

export async function applyPostProcessStrategies<TEntity>(
  doc: TEntity | null,
  options: unknown,
  strategies: Array<PostFindStrategy<TEntity, string>>,
  context: StrategyContext<TEntity>,
) {
  if (!options) {
    return doc;
  }
  let result = doc;
  for (const strategy of strategies) {
    if (strategy.postProcess && options[strategy.key] !== undefined) {
      result = await strategy.postProcess(result, options[strategy.key]);
      if (!result) break;
    }
  }
  return result;
}
