import {
  type TGameServerType,
  EGameServerRunStatus,
  TGameServerDataForSave,
} from '@app/common/server/game_server.types';

export class GameServerRedis {
  constructor(private readonly data: TGameServerType) {}

  get server_data(): TGameServerType {
    return this.data;
  }

  get data_for_save(): TGameServerDataForSave {
    return {
      ...this.data,
      payload: JSON.stringify(this.data.payload),
    };
  }

  get run_status(): EGameServerRunStatus {
    return this.data.status;
  }

  get status() {
    return this.data.status;
  }

  get server_id() {
    return this.data.id;
  }

  get server_credentials() {
    return {
      publicIps: this.data.payload.publicIps,
      password: this.data.payload.password,
    };
  }

  get process() {
    if (!this.data.process) {
      return false;
    }
    return this.data.process;
  }

  set process(value: boolean) {
    this.data.process = value;
  }

  get pack() {
    return this.data.pack;
  }

  set pack(value: string) {
    this.data.pack = value;
  }
}
