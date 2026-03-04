import { GameMapsEnum } from '../enums/gameMaps.enum';
import { GameTypeEnum } from '../enums/gameType.enum';
import { GamePackStatus, MatchStatusEnum } from '../enums/matchStatus.enum';
import { TournamentTypesEnum } from '../enums/tournamentTypes.enum';

export type TournamentGameTeamType = {
  id?: number;
  name: string;
  slug?: string;
  team?;
  score: number;
};

export type TeamPlayer = {
  id: number;
  steam_id: string;
  user?: { id: number; [key: string]: any };
};

export type MemberType = {
  id: number;

  session: string;

  steam_id: string;

  // FOR PACK
  accept?: boolean;
};

type CommandTeamType = {
  name: string;

  members: MemberType[];

  // FOR PACK
  score?: string; // string-number
};

export type CommandsType = {
  first_team: CommandTeamType;

  second_team: CommandTeamType;
};

export type TournamentGameCreateType = {
  tournament_id: number;
  slug: string;
  status?: MatchStatusEnum;
  tournament_type: TournamentTypesEnum;
  round_of: number;
  first_team: TournamentGameTeamType;
  first_team_players: TeamPlayer[];
  second_team?: TournamentGameTeamType;
  second_team_players?: TeamPlayer[];
  createdAt: Date;
};

export type GameRunType = {
  map: GameMapsEnum;

  type: GameTypeEnum;

  generatePassword?: boolean;

  region: string | string[];

  password?: string;

  maxPlayers: number;

  commands: CommandsType;
};

export enum GameStatusEnum {
  INIT = 'init',
  CREATED = 'created',
  STARTED = 'started',
  FINISHED = 'finished',
  FAILED = 'failed',
}

export type GPackType = CommandsType & {
  match_id: string;
  server: string;
  tournament_id: number;
  status: GamePackStatus;
  maps: { map: string; status: boolean }[];
};

export type GameInfoRedisType = {
  status: GameStatusEnum;
  currentPlayers: string;
  id: string;
  mode: GameTypeEnum;
  map: GameMapsEnum;
  maxPlayers: string;
  payload: string;
} & { [team: string]: string };
