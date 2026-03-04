import { GameGroupData } from '../dto/games/group.dto';
import { GameSoloData } from '../dto/games/solo.dto';

export interface SoloInterface {
  add_solo_session(session: TSoloData): Promise<any>;
  get_solo_session(): Promise<GameSoloData>;
  remove_solo_session(session: TSoloData): Promise<any>;
}

export interface GroupInterface {
  add_group_session(lobby: string): Promise<any>;
  get_group_sessions(): Promise<GameGroupData>;
  remove_group_session(lobby: string): Promise<any>;
}

export interface TeamInterface {
  add_team_session(lobby_id: string): Promise<any>;
  remove_team_session(lobby_id: string): Promise<any>;
  session_team_exist(lobby_id: string): Promise<boolean>;
}

export type TSoloData = {
  session_id: string;
  steam: string;
};
