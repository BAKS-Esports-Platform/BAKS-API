const rounds = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048];

export const getInitRound = (teamsCount: number) =>
  rounds.find((el) => el >= teamsCount);

export const getNextRound = (currentRound: number) => currentRound / 2;
