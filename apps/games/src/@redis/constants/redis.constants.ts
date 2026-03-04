export const PACK_HEAP = 'pack:heap';
export const PACK_COUNTER = 'pack:counter';
export const PACK_SHARD = 'pack:'; // PACK:packID;
export const TOURNAMENT_PACK_SHARD = 'tournament:';
export const ROUND_NAME = 'match';
export const getTournamentPackId = (tournamentId: number, matchId: string) => {
  return `${TOURNAMENT_PACK_SHARD}${tournamentId}:${ROUND_NAME}:${matchId}`;
};
