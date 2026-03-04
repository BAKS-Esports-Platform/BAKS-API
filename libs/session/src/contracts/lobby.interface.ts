import { LobbyData } from '../dto/lobby.dto';

export type TLobby = {
  lobby_id: string;
  name: string;
  owner: string;
  members: string[];
  member_session?: any[];
  type: LobbyTypeEnum;
} & (
  | {
      type: LobbyTypeEnum.cs;
    }
  | {
      type: LobbyTypeEnum.dota;
    }
);

export enum GameTypeEnum {
  rating = 'rating',
  normal = 'normal',
}

export enum MapPullEnum {
  de_ancient = 'de_ancient',
  //de_anubis = 'de_anubis',
  de_dust2 = 'de_dust2',
  de_inferno = 'de_inferno',
  de_mirage = 'de_mirage',
  de_nuke = 'de_nuke',
  de_train = 'de_train',
  de_overpass = 'de_overpass',
  //de_vertigo = 'de_vertigo',
}

export enum LobbyTypeEnum {
  cs = 'cs',
  dota = 'dota',
}

export interface LobbyInterface {
  get_lobby(lobby_id: string): Promise<LobbyData>;
  set_lobby(lobby: TLobby): Promise<LobbyData>;
  remove_lobby(lobby_id: string): Promise<void>;
}

export enum StartTypeEnum {
  solo = 'solo',
  group = 'group',
  team = 'team',
}
