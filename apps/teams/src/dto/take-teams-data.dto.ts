import {
  ArrayMaxSize,
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsOptional,
  IsString,
} from 'class-validator';

export class TakeTeamsDto {
  @IsString({ each: true })
  @IsArray()
  @ArrayNotEmpty()
  // @ArrayMaxSize(50)
  teams!: string[];

  @IsOptional()
  @IsString({ each: true })
  @IsArray()
  @ArrayUnique()
  fields?: string[];
}
