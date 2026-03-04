export function removeClassName(entity) {
  // Create a new plain object with the same properties and values
  const plainObject = {};
  Object.keys(entity).forEach((key) => {
    plainObject[key] = entity[key];
  });
  return plainObject;
}
