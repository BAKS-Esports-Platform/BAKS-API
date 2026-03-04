import { History, HistoryEntity } from '@app/common';

export function mapMatchToOutcome(slug: string) {
  return (match: HistoryEntity) => {
    const {
      id,
      uuid,
      status,
      teams_names: teamsNames,
      result,
      additional,
      created_at: createdAt,
      users,
      stats,
    } = match;

    const user = users.find((u) => u.slug === slug);
    const teamIndex = teamsNames.findIndex((team) =>
      stats[team].some((p) => p.id === user.id),
    );
    const opponentIndex = 1 - teamIndex;

    const teamScore = +result[teamIndex];
    const opponentScore = +result[opponentIndex];

    const stat = stats[teamsNames[teamIndex]].find((p) => p.id === user.id)!;

    return {
      id,
      uuid,
      status,
      teamsNames,
      result,
      additional,
      createdAt,
      stat,
      outcome: calculateOutcome(teamScore, opponentScore),
    };
  };
}

export function calculateOutcome(
  teamScore: number,
  opponentScore: number,
): History.MatchResult {
  if (teamScore > opponentScore) return History.MatchResult.win;
  if (teamScore < opponentScore) return History.MatchResult.lose;
  return History.MatchResult.tie;
}
