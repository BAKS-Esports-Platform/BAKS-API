import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { VerifyEmailDto } from '../dto/firify-email.dto';
import SMTPTransport from 'nodemailer/lib/smtp-transport';

@Injectable()
export class NotificationEmailService {
  private readonly transporter: nodemailer.Transporter<
    SMTPTransport.SentMessageInfo,
    SMTPTransport.Options
  >;

  constructor(private readonly configService: ConfigService) {
    this.transporter = this.getNodemailerTransport();
  }

  private getNodemailerTransport(): nodemailer.Transporter<
    SMTPTransport.SentMessageInfo,
    SMTPTransport.Options
  > {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        type: 'OAuth2',
        user: this.configService.get('SMTP_USER'),
        clientId: this.configService.get('GOOGLE_OAUTH_CLIENT_ID'),
        clientSecret: this.configService.get('GOOGLE_OAUTH_CLIENT_SECRET'),
        refreshToken: this.configService.get('GOOGLE_OAUTH_REFRESH_TOKEN'),
      },
    });
  }

  async send_verify_email({ email, verify_token }: VerifyEmailDto) {
    await this.transporter.sendMail({
      to: email,
      subject: 'Verify Email Address',
      from: this.configService.get('SMTP_USER'),
      text: verify_token, // html mail template
    });
  }
}
