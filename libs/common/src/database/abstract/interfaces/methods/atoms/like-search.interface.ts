/**
 * Search conditions using LIKE (or ILIKE) operators.
 */
export interface LikeSearchOptions {
  /**
   * Maps column names to search term(s).
   * E.g., { username: 'john', 'profile.email': 'example' }.
   */
  search: Record<string, string | string[]>;

  /**
   * How to combine conditions across columns.
   * Default is 'AND'; set to 'OR' for alternative matching.
   */
  type?: 'AND' | 'OR';

  /**
   * The operator to use: 'LIKE' for case‑sensitive or 'ILIKE' for case‑insensitive searches.
   * Defaults to 'LIKE'.
   */
  operator?: 'LIKE' | 'ILIKE';

  /**
   * If true, each condition is negated (using NOT LIKE/ILIKE).
   */
  not?: boolean;
}
