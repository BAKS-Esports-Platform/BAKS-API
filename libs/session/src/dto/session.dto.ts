import { UserEntity } from '@app/common';
import { Exclude } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsString,
} from 'class-validator';

export enum ESessionStatus {
  inGame = 'in_game',
  inQueue = 'in_queue',
  free = 'free',
}

export class SocketSessionDto {
  @IsNumber()
  id: number;

  @IsString()
  session_id: string;

  @IsString()
  nickname: string;

  @IsString()
  avatar: string;

  @IsBoolean()
  connected: boolean;

  @IsString()
  lobby: string;

  @IsString()
  steam_id: string;

  @IsEnum(ESessionStatus)
  status: ESessionStatus = ESessionStatus.free;

  @IsString()
  pack: string;

  @IsString()
  elo: string;

  @IsString()
  integrity: string;

  @IsArray()
  @IsNumber({}, { each: true })
  @Exclude()
  friendlist: number[] = [];

  @IsArray()
  @Exclude()
  friendlist_data: UserEntity[];

  @IsArray()
  @IsNumber({}, { each: true })
  @Exclude()
  blacklist: number[] = [];

  @IsArray()
  @IsNumber({}, { each: true })
  @Exclude()
  blocked: number[] = [];
}
