import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { NotificationEmailDto } from './dto/notification-email.dto';
import { NotificationEmailService } from './services/email.service';
import { VerifyEmailDto } from './dto/firify-email.dto';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly emailService: NotificationEmailService) {}

  @EventPattern('notify_email')
  async notify_email(@Payload() data: NotificationEmailDto) {
    console.log('Need implement');
  }

  @EventPattern('email_verify')
  async email_verify(@Payload() data: VerifyEmailDto) {
    await this.emailService.send_verify_email(data);
  }

  @EventPattern('phone_verify')
  async phone_verify(@Payload() data: NotificationEmailDto) {
    console.log('Need implement');
  }
}
