import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import SMTPTransport from 'nodemailer/lib/smtp-transport';
import { PaymentsEntity } from '../entities/payments.entity';
import { PlanType } from '../scenarios/payment_link/dto/payment_link.dto';

export class Nodemailer {
  private transport: nodemailer.Transporter<SMTPTransport.SentMessageInfo> | null =
    null;
  private options = {
    from: '',
    to: '',
    subject: '',
    html: '',
  };

  constructor(private config: ConfigService) {
    this.createNodemairInstance();
  }

  private createNodemairInstance(): void {
    this.transport = nodemailer.createTransport({
      host: this.config.get<string>('MAIL_HOST'),
      port: this.config.get<number>('MAIL_PORT') as number,
      secure: false,
      auth: {
        user: this.config.get<string>('MAIL_USER'),
        pass: this.config.get<string>('MAIL_PASSWORD'),
      },
    });
  }

  public withTemplate(data: PaymentsEntity) {
    if (data.type === PlanType.MINIMUM) {
      this.options.html = `Привет <b>${data.nickname}</b> <br /><b>Номер заказа:</b> ${data.uid} <br/><b>Тариф:</b> ${data.type} <br/><b>Цена:</b> ${data.amount} <br/> <b>План:</b> <a href='https://drive.google.com/file/d/17Cxutz2SMzFMiMvb-dGXw0MMOlR-rXU0/view?usp=drivesdk'>https://drive.google.com/file/d/17Cxutz2SMzFMiMvb-dGXw0MMOlR-rXU0/view?usp=drivesdk</a><br/><b>Питание:</b> <a href='https://drive.google.com/file/d/1ufwZuRxK9tWB1--2-70915a2GictI6bc/view?usp=drivesdk'>https://drive.google.com/file/d/1ufwZuRxK9tWB1--2-70915a2GictI6bc/view?usp=drivesdk</a><br/>`;
      return this;
    }
    if (data.type === PlanType.STANDART) {
      this.options.html = `Привет <b>${data.nickname}</b> <br /><b>Номер заказа:</b> ${data.uid} <br/><b>Тариф:</b> ${data.type} <br/><b>Цена:</b> ${data.amount} <br/> <b>План:</b> <a href='https://drive.google.com/file/d/17Cxutz2SMzFMiMvb-dGXw0MMOlR-rXU0/view?usp=drivesdk'>https://drive.google.com/file/d/17Cxutz2SMzFMiMvb-dGXw0MMOlR-rXU0/view?usp=drivesdk</a><br/><b>Питание:</b> <a href='https://drive.google.com/file/d/1ufwZuRxK9tWB1--2-70915a2GictI6bc/view?usp=drivesdk'>https://drive.google.com/file/d/1ufwZuRxK9tWB1--2-70915a2GictI6bc/view?usp=drivesdk</a><br/><b>Телеграмм:</b> <a href='https://t.me/+zeaBVrhPTfU3Nzli'>https://t.me/+zeaBVrhPTfU3Nzli</a>`;
      return this;
    }
    this.options.html = `Привет <b>${data.nickname}</b> <br /><b>Номер заказа:</b> ${data.uid} <br/><b>Тариф:</b> ${data.type} <br/><b>Цена:</b> ${data.amount} <br/> <b>План:</b> <a href='https://drive.google.com/file/d/17Cxutz2SMzFMiMvb-dGXw0MMOlR-rXU0/view?usp=drivesdk'>https://drive.google.com/file/d/17Cxutz2SMzFMiMvb-dGXw0MMOlR-rXU0/view?usp=drivesdk</a><br/><b>Питание:</b> <a href='https://drive.google.com/file/d/1ufwZuRxK9tWB1--2-70915a2GictI6bc/view?usp=drivesdk'>https://drive.google.com/file/d/1ufwZuRxK9tWB1--2-70915a2GictI6bc/view?usp=drivesdk</a><br/><b>Телеграмм:</b> <a href='https://t.me/+SJ4fmMPvWDgyZjZi'>https://t.me/+SJ4fmMPvWDgyZjZi</a>`;
    return this;
  }

  public send(to: string, subject: string) {
    this.options.from = this.config.get<string>('MAIL_FROM') as string;
    this.options.to = to;
    this.options.subject = subject;
    return this.transport?.sendMail(this.options);
  }
}
