import { IsNotEmpty, IsString } from 'class-validator';
import { NotificationEmailDto } from './notification-email.dto';

export class VerifyEmailDto extends NotificationEmailDto {
  @IsString()
  @IsNotEmpty()
  verify_token: string;
}
