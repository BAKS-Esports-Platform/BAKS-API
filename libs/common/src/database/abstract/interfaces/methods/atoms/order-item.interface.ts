/**
 * Ordering criterion for a query.
 *
 * @template T - The entity type.
 */
export interface OrderOptionItem<T> {
  /**
   * The column (or relation field) to sort by.
   * If a simple name is provided (without a dot), it is prefixed with "entity.".
   */
  column: keyof T | string;
  /**
   * The sort direction ('ASC' or 'DESC'). Defaults to 'ASC'.
   */
  order?: 'ASC' | 'DESC';
}
