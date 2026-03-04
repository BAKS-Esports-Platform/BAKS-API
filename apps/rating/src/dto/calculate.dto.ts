import { UserEntity } from '@app/common';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsString,
} from 'class-validator';

export class CalculateEloParams {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsNumber({}, { each: true })
  winners: number[]; // Array of IDs representing the winners in the match

  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsNumber({}, { each: true })
  losers: number[]; // Array of IDs representing the losers in the match

  @IsString()
  @IsNotEmpty()
  uuid: string;
}

export class UpdateIntegrity {
  @IsNumber({ allowInfinity: false, allowNaN: false })
  @IsNotEmpty()
  user: number;

  @IsNotEmpty()
  @IsNumber({ allowInfinity: false, allowNaN: false })
  addIntegrity: number;
}

export class RatingUserCreate {
  user: UserEntity;
}
