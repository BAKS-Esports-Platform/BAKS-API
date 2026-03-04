import { IsString } from 'class-validator';

export class InviteDto {
  @IsString()
  identity: string;
  @IsString()
  user: string;
}
