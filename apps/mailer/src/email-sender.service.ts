import {
  EmailServiceType,
  MailerTopics,
} from '@app/common/data-types/enums/mail-theme.enum';
import { Injectable } from '@nestjs/common';
import { Mailer, MailerTopicsMap } from './contracts/email-services.interface';
import { ResetPasswordService } from './services/reset-password.mail.service';
import { WelcomeMailService } from './services/welcome.email.service';

@Injectable()
export class EmailSenderService {
  private services: MailerTopicsMap;

  constructor(
    private rfPassMail: ResetPasswordService,
    private welcomeMail: WelcomeMailService,
    // private notificationEmail: NotificationEmailService,
  ) {
    this.services = {
      [MailerTopics.RESET_PASS]: this.rfPassMail,
      [MailerTopics.VALIDATE_MAIL]: undefined,
      [MailerTopics.WELCOME]: this.welcomeMail,
    };
  }

  async sendEmail<S extends EmailServiceType>(data: {
    topic: S;
    context: Mailer.EmailMethodContextMap[S]['execute'];
  }) {
    const svc = this.services[data.topic];
    return svc.execute(data.context);
  }
}
