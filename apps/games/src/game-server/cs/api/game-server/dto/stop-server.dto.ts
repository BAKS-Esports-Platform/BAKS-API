import { IsUUID } from 'class-validator';

export class StopGameDto {
  @IsUUID()
  server_id: string;
}
