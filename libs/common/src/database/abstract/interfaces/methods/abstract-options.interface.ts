import { CustomQueryOptions } from './atoms/custom-query.interface';
import { LikeSearchOptions } from './atoms/like-search.interface';
import { OrderOptionItem } from './atoms/order-item.interface';
import { WhereOptions } from './atoms/where-search.interface';

/**
 * Generic interface for specifying query options for a repository.
 *
 * @template T The entity type.
 * @template K The keys of T used for joining relations (defaults to all keys of T).
 */
export interface AbstractFindOptions<T, K extends keyof T = keyof T> {
  /**
   * Indicates whether to transform or map the raw query results after execution.
   * For example, setting this flag to true might apply a conversion from raw data to a DTO.
   *
   * @example
   * transform: true
   */
  transform: boolean;

  /**
   * An array of relation keys that should be joined when executing the query.
   * Only the specified relations will be loaded along with the main entity.
   *
   * @example
   * relations: ['avatar', 'profile']
   */
  relations: readonly K[];

  /**
   * Specifies the property key used for language filtering.
   * Typically, this corresponds to a column (e.g., 'lang') that stores the language code.
   *
   * @example
   * language: 'lang'
   */
  language: keyof T;

  /**
   * Specifies the columns to be selected in the query.
   * This can be an array of keys of T or custom strings.
   * If a column name is provided as a simple property (without a dot) and it is not a relation,
   * the query strategy may automatically prefix it with the base alias (e.g., "entity.").
   *
   * @example
   * select: ['id', 'username', 'email']
   *
   * @example
   * select: ['id', 'username', 'profile.createdAt']
   */
  select: (keyof T)[] | string[];

  /**
   * Defines the ordering of the query results.
   * You can supply a single order option or an array of order options.
   * Each order option specifies the column by which to sort and the sort direction.
   *
   * @example
   * order: { column: 'username', order: 'ASC' }
   *
   * @example
   * order: [
   *   { column: 'role', order: 'ASC' },
   *   { column: 'createdAt', order: 'DESC' }
   * ]
   */
  order: OrderOptionItem<T> | OrderOptionItem<T>[];

  /**
   * Specifies search conditions using the LIKE (or ILIKE) operator.
   * The 'search' property is an object mapping column names to one or more search terms.
   * You can control how conditions across columns are combined using the 'type' property,
   * choose between 'LIKE' and 'ILIKE' via the 'operator', and optionally negate conditions using 'not'.
   *
   * @example
   * like: {
   *   search: { username: ['john', 'doe'], email: 'example' },
   *   type: 'OR',
   *   operator: 'ILIKE'
   * }
   */
  like: LikeSearchOptions;

  /**
   * Specifies additional filtering conditions via a WHERE clause.
   * The 'search' property maps column names to filter value(s).
   * Depending on the 'type':
   * - 'AND': Each condition is an equality check combined with AND.
   * - 'OR': Conditions are combined with OR.
   * - 'IN': The IN operator is used; if a value is not an array, it will be wrapped in one.
   *
   * @example
   * where: {
   *   search: { status: 'active', role: ['admin', 'editor'] },
   *   type: 'IN'
   * }
   */
  where: WhereOptions;

  /**
   * Specifies custom modifications to the query builder.
   *
   * @property query - A callback that receives the current query builder and returns a modified query builder.
   *
   * @example
   * // Example: Add a custom join and where clause:
   * const customOptions: CustomQueryOptions<UserEntity> = {
   *   query: qb => qb.leftJoinAndSelect('entity.customRelation', 'custom')
   *                   .andWhere('custom.flag = :flag', { flag: true })
   * };
   */
  customQuery: CustomQueryOptions;
}

export interface AbstractFindOneOptions<T, K extends keyof T = keyof T>
  extends Omit<AbstractFindOptions<T, K>, 'order' | 'like' | 'where'> {
  /**
   * Indicates whether to bypass error handling and return the raw query result.
   * When set to true, the method will skip transforming or mapping any errors,
   * thereby returning the unprocessed or raw value directly.
   *
   * @example
   * skipError: true
   */
  skipError: boolean;
}

export interface AbstractUpdateOptions<T, K extends keyof T = keyof T>
  extends Pick<AbstractFindOptions<T, K>, 'relations' | 'transform'> {}
