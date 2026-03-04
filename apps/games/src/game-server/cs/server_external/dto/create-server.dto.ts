import { IsISO31661Alpha2, IsOptional, IsString } from 'class-validator';

export class CreateExternalServerDto {
  @IsString()
  ip: string;

  @IsISO31661Alpha2()
  region: string;

  @IsOptional()
  description?: string;
}
