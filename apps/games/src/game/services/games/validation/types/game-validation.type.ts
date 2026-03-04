import { UserEntity } from '@app/common';
import { SocketSessionData } from '@ws/session/dto/session.data';

export type GameValidationResult = {
  sessions: SocketSessionData[];
};

export interface GameValidationContext {
  player: UserEntity;
  session?: SocketSessionData;
  result?: GameValidationResult;
}

export interface GameValidationHandler {
  handle(context: GameValidationContext): Promise<GameValidationContext>;
}

export const ValidateHandler = {
  sessionExist: 'sessionExist',
  lobbyExist: 'lobbyExist',
  steamExist: 'steamExist',
  inQueue: 'inQueue',
  validatePack: 'validatePack',
  inQueueReversed: 'inQueueReversed',
  packCancel: 'packCancel',
  lobbyCancel: 'lobbyCancel',
} as const;

export type ValidateHandler =
  (typeof ValidateHandler)[keyof typeof ValidateHandler];
