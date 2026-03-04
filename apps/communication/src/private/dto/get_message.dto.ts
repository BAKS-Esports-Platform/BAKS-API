import { IsNumberString } from 'class-validator';

export class GetPrivateMessage {
  @IsNumberString()
  with_user: string;
}
