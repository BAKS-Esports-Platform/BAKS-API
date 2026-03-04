import { EntityMetadata, SelectQueryBuilder } from 'typeorm';

export interface StrategyContext<TEntity> {
  builder: SelectQueryBuilder<TEntity>;
  metadata: EntityMetadata;
}

export interface FindOptionsStrategy<
  TEntity,
  TKey extends string,
  TValue = unknown,
> {
  key: TKey;

  setup(value: TValue, context?: StrategyContext<TEntity>);
}

export interface PostFindStrategy<
  TEntity,
  TKey extends string,
  TValue = unknown,
> {
  key: TKey;

  postProcess(
    entries: TEntity | TEntity[] | null,
    value?: TValue,
    context?: StrategyContext<TEntity>,
  );
}
