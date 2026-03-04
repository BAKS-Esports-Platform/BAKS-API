import { ConfigTypeEnum } from '@app/common/server/game_server.types';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateExternalConfigDto {
  @IsEnum(ConfigTypeEnum)
  type: ConfigTypeEnum;

  @IsOptional()
  description?: string;

  @IsString()
  data: string;
}
