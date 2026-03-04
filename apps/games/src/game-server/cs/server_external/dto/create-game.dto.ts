import { ConfigTypeEnum } from '@app/common/server/game_server.types';
import { MapPullEnum } from '@ws/session/contracts/lobby.interface';
import {
  IsBoolean,
  IsEnum,
  IsISO31661Alpha2,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class RunGameDto {
  @IsOptional()
  @IsNumber()
  lobbyId: number | string;

  @IsString()
  pack: string;

  @IsEnum(MapPullEnum)
  map: MapPullEnum;

  @IsEnum(ConfigTypeEnum)
  type: ConfigTypeEnum;

  @IsNumber()
  maxPlayers: number;

  @IsISO31661Alpha2()
  region: string | string[];

  @IsOptional()
  @IsBoolean()
  generatePassword?: boolean;

  @IsOptional()
  @IsString()
  password?: string;

  @IsNumber({}, { each: true })
  steamIds?: string[];

  @IsOptional()
  commands?: any;
}

export class StopGameDto {
  @IsString()
  gameServerId: string;
}
