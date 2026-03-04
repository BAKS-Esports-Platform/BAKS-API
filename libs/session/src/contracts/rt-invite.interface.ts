import { RtInviteData } from '../dto/rt-invite.dto';
import { LobbyTypeEnum } from './lobby.interface';

type TFrom = {
  nickname: string;
  avatar: string;
  id: string;
};

export type TRtInvite = {
  from: string | TFrom;
  identity: string;
  to: string;
  game: LobbyTypeEnum;
  t: Date;
};

export interface RtInviteInterface {
  set_invite(identity: string, invite: TRtInvite): Promise<void>;
  get_invites(identity: string): Promise<RtInviteData>;
  remove_invite(identity: string, invite: TRtInvite): Promise<void>;
  remove_invite_multiple(identity: string, invite: TRtInvite[]): Promise<void>;
}

export interface RtInviteServiceInterface {
  get_invite(user_id: string, data: any): Promise<TRtInvite>;
}
