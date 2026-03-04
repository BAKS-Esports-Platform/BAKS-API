import {
  EGameServerRunStatus,
  TGameServerType,
} from '@app/common/server/game_server.types';
import { TServerFinishedData } from '../../types/server.types';
import { GamePackDto } from '../pack/pack.dto';

export class GameServerRedis {
  constructor(public data: TGameServerType) {}

  get server_credentials() {
    return {
      publicIps: this.data.payload.publicIps,
      password: this.data.payload.password,
    };
  }

  get finish_score(): TServerFinishedData {
    if (this.data.status !== EGameServerRunStatus.finished) {
      return null;
    }
    return {
      team_score_first_team: this.data.team_score_first_team,
      team_score_second_team: this.data.team_score_second_team,
    };
  }

  combine_data(pack: GamePackDto) {
    if (this.finish_score) {
      pack.data.first_team.score = this.finish_score.team_score_first_team;
      pack.data.second_team.score = this.finish_score.team_score_second_team;
    }
  }
}
