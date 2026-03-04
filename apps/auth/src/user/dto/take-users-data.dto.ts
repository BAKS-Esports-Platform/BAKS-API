import {
  ArrayMaxSize,
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class TakeUsersDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(50)
  @IsNumber({}, { each: true }) // Ensure the array contains numbers
  user!: number[];

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true }) // Each element must be a string
  fields?: string[];

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true }) // Each element must be a string
  relations?: string[];

  @IsOptional()
  @IsBoolean() // Validate the boolean flag
  rpc?: boolean;
}
