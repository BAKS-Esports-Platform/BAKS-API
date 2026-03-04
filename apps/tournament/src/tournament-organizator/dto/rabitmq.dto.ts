import { Json, UserEntity } from '@app/common';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNotEmptyObject,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export enum TourOperOrg {
  org_header = 'org-header',
  org_avatar = 'org-avatar',
}

export enum TourOperComp {
  tour_header = 'tour-header',
  tour_avatar = 'tour-avatar',
}

export class RabitMQStorage {
  @IsString()
  @IsNotEmpty()
  slug: string;

  @IsOptional()
  @IsEnum([TourOperOrg, TourOperComp])
  type: TourOperOrg | TourOperComp;
}

export class RabitGuardDto {
  @IsNotEmptyObject()
  @IsObject()
  @ValidateNested()
  @Type(() => RabitMQStorage)
  params!: RabitMQStorage;

  @IsNotEmptyObject()
  @IsObject()
  user!: UserEntity;

  @IsBoolean()
  @IsNotEmpty()
  rpc: boolean;
}

export class RabitMQupdate extends RabitMQStorage {
  @IsString()
  @IsNotEmpty()
  file: string;
}
