/**
 * Filtering conditions for a WHERE clause.
 */
export interface WhereOptions {
  /**
   * Maps column names to filter value(s).
   * Values can be a single string or an array.
   *
   * @example
   * { status: 'active', role: ['admin', 'editor'] }
   */
  search: Record<string, string | string[]>;

  /**
   * The filtering type:
   * - 'AND': Combine conditions with AND.
   * - 'OR': Combine conditions with OR.
   * - 'IN': Use the IN operator (wraps non-array values into an array).
   */
  type: 'AND' | 'OR' | 'IN';
}
