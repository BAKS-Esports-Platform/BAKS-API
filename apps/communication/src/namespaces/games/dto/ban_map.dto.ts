import { SocketWithSessionData } from '@ws/session';
import { IsString } from 'class-validator';
import { TGamePack } from '@app/common';

export class BanMapDto {
  @IsString()
  map: string;
}

export class BanMapWithSessionAndPack extends BanMapDto {
  session: SocketWithSessionData;
  pack: TGamePack;
}
