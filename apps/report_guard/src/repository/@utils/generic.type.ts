function isValidDtoArray<T>(
  values: any[],
  requiredKeys: (keyof T)[],
): values is T[] {
  return values.every((item) => {
    return typeof item === 'object' && requiredKeys.every((key) => key in item);
  });
}
