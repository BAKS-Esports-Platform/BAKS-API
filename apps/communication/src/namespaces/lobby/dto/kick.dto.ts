import { IsString } from 'class-validator';

export class KickDto {
  @IsString()
  user: string;
}
