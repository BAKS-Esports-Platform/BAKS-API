export const splitArray = <T>(arr: T[], count: number) => {
  const newArray: T[][] = [];

  for (let i = 0; i < Math.ceil(arr.length / count); i++) {
    newArray[i] = arr.slice(i * count, i * count + count);
  }

  return newArray;
};
