import { UserEntity } from '../models';

const BASE_ELO: number = 10000;
const BASE_INTEGRITY: number = 100;
const BASE_STREAK: number = 0;

export const RATING_DEF_CONST = {
  ELO: BASE_ELO,
  INTEGRITY: BASE_INTEGRITY,
  STREAK: BASE_STREAK,
  CREATE: (user: UserEntity) => ({
    elo: BASE_ELO,
    streak: 0,
    user: user,
    last_operation: null,
    integrity: 100,
  }),
};
