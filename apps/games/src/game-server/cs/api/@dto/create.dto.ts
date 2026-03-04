import { IsISO31661Alpha2WithLabel } from '@app/common/decorators/iso31661-alpha2-contains';
import { ConfigTypeEnum } from '@app/common/server/game_server.types';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumberString,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';

export class CreateGameServerName {
  @IsString()
  @MaxLength(20)
  name: string;
}

export class GameServerModeSettings {
  @IsString()
  key: string;
  @IsNotEmpty()
  value: string | number;
}

export class CreateGameServerMode {
  @IsEnum(ConfigTypeEnum)
  name: ConfigTypeEnum;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  label: string;

  @IsArray()
  @ValidateNested({ each: true })
  @ArrayMinSize(1)
  @Type(() => GameServerModeSettings)
  settings: GameServerModeSettings[];

  get rpc_settings(): string {
    const json = this.settings.reduce((accumulator, value) => {
      const returns = {
        ...accumulator,
        [value.key]: value.value,
      };
      return returns;
    }, {});
    return JSON.stringify(json);
  }
}
export class CreateGameServerRegion extends CreateGameServerName {
  @IsISO31661Alpha2WithLabel()
  @IsNotEmpty()
  code: string;
}

export class ConfigCsvDto {
  @IsEnum(ConfigTypeEnum)
  @IsNotEmpty()
  name: ConfigTypeEnum;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  label: string;

  @IsString()
  @IsNotEmpty()
  file_name: string;
}

export class ConfigIdDto {
  @IsNumberString()
  id: string;
}
