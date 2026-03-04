import { TournamentParticipant } from '../dto/tournamenData.dto';
import { TournamentGamesEntity } from '../entities/tournamentGames.entity';
import { CommandsType, MemberType, TeamPlayer } from '../types';
import { splitArray } from '../utils/arraySplit.util';

type TournamentTeamsType = Pick<
  TournamentGamesEntity,
  'first_team' | 'first_team_players' | 'second_team' | 'second_team_players'
>;

type UserOrTeamInfo = { id: number; [key: string]: any };

export class TournamentGamesMapper {
  static mapMatchesToShow(
    matches: TournamentGamesEntity[],
    users: UserOrTeamInfo[],
    teamsInfo: UserOrTeamInfo[],
  ) {
    const usersMap = new Map<number, UserOrTeamInfo>(
      (users || []).map((el) => [el.id, el]),
    );

    const teamsMap = new Map<string, UserOrTeamInfo>(
      (teamsInfo || []).map((el) => [el.slug, el]),
    );

    const mapPlayer = (pl: TeamPlayer) => ({
      ...pl,
      user: usersMap.get(pl.id) || null,
    });

    return matches.map((el) => {
      el.first_team.team = teamsMap.get(el.first_team.slug) || null;
      el.first_team_players = el.first_team_players.map(mapPlayer);
      if (el.second_team) {
        el.second_team_players = el.second_team_players.map(mapPlayer);
        el.second_team.team = teamsMap.get(el.second_team.slug) || null;
      }

      return el;
    });
  }

  static mapToGameRunCommands(data: TournamentTeamsType): CommandsType {
    const { first_team, first_team_players, second_team, second_team_players } =
      data;

    const mapToMember = (player: TeamPlayer[]): MemberType[] =>
      player.map((el) => ({
        session: 'not setted',
        steam_id: el.steam_id,
        id: el.id,
      }));

    return {
      first_team: {
        name: first_team.name,
        members: mapToMember(first_team_players),
      },
      second_team: {
        name: second_team.name,
        members: mapToMember(second_team_players),
      },
    };
  }

  // 246 263 224 250 254

  static mapParticipansToMapAndSet(
    participant: TournamentParticipant[],
    teamPlayersCount = 5,
  ) {
    const teamsMap = new Map<string, TeamPlayer[]>();
    const usersWithoutTeamSet = new Set<TeamPlayer>();

    for (let i = 0; i < participant.length; i++) {
      const { team, steam_id, player, confirmed } = participant[i];

      if (!steam_id || !confirmed) continue;

      const playerInfo = { id: player, steam_id };

      if (!team) {
        usersWithoutTeamSet.add(playerInfo);
        continue;
      }

      const currentPlayers = teamsMap.get(team) || [];

      currentPlayers.push(playerInfo);

      teamsMap.set(team, currentPlayers);
    }

    const baseTeamName = 'Team';

    for (const [index, players] of splitArray(
      [...usersWithoutTeamSet],
      teamPlayersCount,
    ).entries()) {
      const finalTeamName = `${baseTeamName}-${index + 1}`;

      teamsMap.set(finalTeamName, players);
    }

    this.fillIncompleteCommands(teamsMap, teamPlayersCount);

    teamsMap.forEach((v, k, m) => {
      if (v?.length < teamPlayersCount) {
        m.delete(k);
      }
    });

    return {
      teamsMap,
    };
  }

  private static fillIncompleteCommands(
    commandsMap: Map<string, TeamPlayer[]>,
    playersCount: number,
  ): void {
    const incompleteCommands = [...commandsMap]
      .filter(([_, players]) => playersCount !== players?.length)
      .sort((p1, p2) => p2[1].length - p1[1].length);

    if (!incompleteCommands?.length) return;

    const commandsCount = incompleteCommands.length;

    for (let i = 0; i < commandsCount; i++) {
      const elementsCount = incompleteCommands.length;
      const incCommand = incompleteCommands[0];

      if (elementsCount <= 1) return;

      this.moveLastTeamPlayers(
        incCommand,
        incompleteCommands,
        commandsMap,
        playersCount - incCommand[1].length,
      );

      commandsMap.set(incCommand[0], incCommand[1]);
      incompleteCommands.shift();
    }
  }

  private static moveLastTeamPlayers(
    currentCommand: [string, TeamPlayer[]],
    incompleteCommands: [string, TeamPlayer[]][],
    commandsMap: Map<string, TeamPlayer[]>,
    needCount: number,
  ) {
    const lastCommand = incompleteCommands[incompleteCommands.length - 1];

    for (const lcPlayer of lastCommand[1]) {
      currentCommand[1].push(lcPlayer);
      needCount -= 1;
      lastCommand[1].shift();

      if (lastCommand[1].length === 0) {
        incompleteCommands.pop();
        commandsMap.delete(lastCommand[0]);
      }

      if (needCount === 0) return;
    }

    if (needCount > 0) {
      if (incompleteCommands.length < 1) return;
      this.moveLastTeamPlayers(
        currentCommand,
        incompleteCommands,
        commandsMap,
        needCount,
      );
    }
  }
}
