import { CreateExternalConfigDto } from '../dto/create-config.dto';
import { RunGameDto, StopGameDto } from '../dto/create-game.dto';
import { CreateExternalServerDto } from '../dto/create-server.dto';
import { AddExternalToken, RemoveExternalToken } from '../dto/create-token.dto';
import { CreateExternalWhitelistDto } from '../dto/create-whitelist.dto';
import type {
  DoneExternalCallback,
  DoneExternalGameStartCallback,
  DoneExternalGameStopCallback,
  ExternalServelTokenResponse,
  ExternalServerConfigStatus,
  ExternalServerStatus,
} from './types';

export interface ExternalServerActions {
  server_add(
    payload: CreateExternalServerDto,
    done: DoneExternalCallback,
  ): Promise<void>;
  server_delete(ip: string, done: DoneExternalCallback): Promise<void>;
  server_status(ip: string): Promise<ExternalServerStatus>;
}

export interface ExternalGameServerActions {
  game_server_run(payload: RunGameDto, done: DoneExternalGameStartCallback);
  game_server_stop(payload: StopGameDto, done: DoneExternalGameStopCallback);
}

export interface ExternalServerConfig {
  game_config_add(
    payload: CreateExternalConfigDto,
    done: DoneExternalCallback,
  ): Promise<void>;
  game_config_get(type: string): Promise<ExternalServerConfigStatus>;
  game_config_delete(type: string, done: DoneExternalCallback): Promise<void>;
}

export interface ExternalServerToken {
  tokens_add(payload: AddExternalToken): Promise<ExternalServelTokenResponse>;
  token_delete(
    payload: RemoveExternalToken,
  ): Promise<ExternalServelTokenResponse>;
}

export interface ExternalServerGlobalSteamIdWhitelist {
  whitelist_add(
    payload: CreateExternalWhitelistDto,
    done: DoneExternalCallback,
  ): Promise<void>;
  whitelist_delete(
    payload: CreateExternalWhitelistDto,
    done: DoneExternalCallback,
  ): Promise<void>;
}
