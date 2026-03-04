export const getDifferentDatesMs = (dateStr: string): number => {
  const passedDateMs = Date.parse(dateStr);
  const currentDateMs = Date.parse(new Date().toISOString());

  return passedDateMs - currentDateMs;
};
