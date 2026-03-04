import {
  GAME_BEGIN,
  GROUP_SET,
  SOLO_SET,
} from '@ws/session/constants/game.constants';

export const GameContainersEnum = {
  solo: SOLO_SET,
  group: GROUP_SET,
  begin: GAME_BEGIN,
};

export enum EGameTypes {
  tournament = 'tournament',
  regular = 'regular',
}
