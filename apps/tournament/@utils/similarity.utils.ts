export function calculateJaccardSimilarity(str1: string, str2: string) {
  const set1 = new Set(str1.split(''));
  const set2 = new Set(str2.split(''));
  const intersection = new Set([...set1].filter((char) => set2.has(char)));
  const union = new Set([...set1, ...set2]);
  return intersection.size / union.size;
}
