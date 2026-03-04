export const timeoutPromise = (seconds: number) =>
  new Promise<void>((res) => setTimeout(res, seconds * 1000));
