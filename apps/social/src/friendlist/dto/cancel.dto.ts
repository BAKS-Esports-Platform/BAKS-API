import { IsNumber } from 'class-validator';

export class CancelDto {
  @IsNumber()
  request_id: number;
}
