import { SocketSessionData } from '../dto/session.data';
import { SocketSessionDto } from '../dto/session.dto';
import { Socket } from 'socket.io';

export interface WsSessions {
  getSession(identity: string): SocketSessionData | Promise<SocketSessionData>;
  getSessions(identitys: string[]): Promise<SocketSessionData[]>;
  setSession(identity: string, payload: SocketSessionDto): Promise<any> | void;
  setMultipleSessions(payload: SocketSessionData[]): Promise<void>;
  removeSession(identity?: string): Promise<void>;
  getAllOnlineUser(identity?: string[]): any[] | Promise<any[]>;
}

export type SocketAdditionalParams = {
  session_id: string;
  user_id: number;
  nickname: string;
  conversation_id?: string;
  friend_list?: any;
};

export type SocketWithSessionData = Socket & SocketAdditionalParams;
