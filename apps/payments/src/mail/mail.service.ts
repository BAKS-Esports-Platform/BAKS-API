import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Nodemailer } from './mailer.class';
import { PaymentsEntity } from '../entities/payments.entity';

@Injectable()
export class MailService {
  private mail: Nodemailer;
  constructor(private configService: ConfigService) {
    this.mail = new Nodemailer(this.configService);
  }

  async send(to: string, data: PaymentsEntity) {
    await this.mail.withTemplate(data).send(to, 'Методичка');
  }
}
