import {
  IsBoolean,
  IsIP,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { GameServerRegionEntity } from '../../../entities/region.entity';

export class IpDto {
  @IsIP()
  ip: string;
}

export class CreateServerDto extends IpDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsBoolean()
  prime?: boolean;

  @IsNumber()
  region: number | GameServerRegionEntity;
}
