import { IsNumber } from 'class-validator';

export class AddFriendDto {
  @IsNumber()
  user_id: number;
}
