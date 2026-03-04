import { HistoryEntity } from "@app/common";

export function mapMatchesToEloAvg(matches: Partial<HistoryEntity[]>) {
  return matches.map((match) => {
    const allPlayers = Object.values(match.stats).flat();
    const eloValues = allPlayers.map((p) =>
      typeof p.elo === 'number' ? p.elo : 0
    );
    const eloAvg =
      eloValues.length > 0
        ? Math.round(eloValues.reduce((sum, e) => sum + e, 0) / eloValues.length)
        : 0;

    return {
      uuid: match.uuid,
      status: match.status,
      teams_names: match.teams_names,
      result: match.result,
      elo_avg: eloAvg,
      created_at:
        typeof match.created_at === 'string'
          ? match.created_at
          : match.created_at.toISOString(),
    };
  });
}