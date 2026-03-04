import { IsNumber } from 'class-validator';

export class AcceptDeclineDto {
  @IsNumber()
  user_id: number;

  request_id: number;
}
