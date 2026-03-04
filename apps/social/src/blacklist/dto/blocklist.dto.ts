import { IsNumber } from 'class-validator';

export class BlocklistDto {
  @IsNumber()
  user_id: number;
}
