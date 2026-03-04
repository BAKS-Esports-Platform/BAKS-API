/**
 * Validates a given value against an enum type. If the value exists in the enum,
 * it returns the valid value. If the value does not exist in the enum,
 * it returns a default enum value provided as an argument.
 *
 * @template T - The enum type to validate against.
 * @param {string} value - The value to validate against the enum.
 * @param {T} enumType - The enum object containing the valid values.
 * @param {T[keyof T]} defaultValue - The default value to return if the given value is not part of the enum.
 * @returns {T[keyof T]} - Returns the validated enum value if it exists; otherwise, returns the provided default value.
 *
 * @example
 * // Given an enum:
 * enum Colors {
 *   Red = 'red',
 *   Blue = 'blue',
 *   Green = 'green',
 * }
 *
 * const result = validateAndRewriteEnum('blue', Colors, Colors.Red);
 * // result will be 'blue'
 *
 * const resultInvalid = validateAndRewriteEnum('yellow', Colors, Colors.Red);
 * // resultInvalid will be 'red' (default value)
 */
export function validateAndRewriteEnum<
  T extends Record<string, string | number>,
>(value: string, enumType: T, defaultValue: T[keyof T]): T[keyof T] {
  const validValues = Object.values(enumType);

  return validValues.includes(value) ? (value as T[keyof T]) : defaultValue;
}
