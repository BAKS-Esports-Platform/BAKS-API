import { Body, Controller, Post } from '@nestjs/common';
import { Mailer } from './contracts/email-services.interface';
import { EmailSenderService } from './email-sender.service';

@Controller('mailer')
export class MailerController {
  constructor(private readonly emailSenderService: EmailSenderService) {}
  @Post('welcome-message')
  welcome(@Body() email: Mailer.Core) {
    return this.emailSenderService.sendEmail({
      topic: 'welcome',
      context: email,
    });
  }
}
