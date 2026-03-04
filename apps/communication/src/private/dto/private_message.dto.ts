import { SingleMessageInterface } from '@ws/session/contracts/message.interface';
import { IsNotEmpty, IsString } from 'class-validator';
export class PrivateMessage implements SingleMessageInterface {
  @IsNotEmpty()
  from: string;

  @IsNotEmpty()
  to: string;

  @IsString()
  message: string;

  createAt: Date = new Date();
}
