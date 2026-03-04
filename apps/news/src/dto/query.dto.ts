import { IsOptional, IsString, ValidateIf } from 'class-validator';

export class LastNewsDto {
  @ValidateIf((o) => o.category != '')
  @IsOptional()
  @IsString()
  category: string;

  @ValidateIf((o) => o.game != '')
  @IsOptional()
  @IsString()
  game: string;
}
