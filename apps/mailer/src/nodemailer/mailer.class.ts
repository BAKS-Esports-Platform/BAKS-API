import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import SMTPTransport from 'nodemailer/lib/smtp-transport';
import * as fs from 'fs';
import * as path from 'path';
import * as handlebars from 'handlebars';
import {
  AdditionalEmailSettings,
  AttachmentImage,
} from '../contracts/send-message-options.interface';
import { pickAttachments } from '../@utils/attach-image-mail.utils';

export class Nodemailer {
  private transport: nodemailer.Transporter<SMTPTransport.SentMessageInfo> | null =
    null;
  private options: {
    from: string;
    to: string;
    subject: string;
    html: string;
    attachments: AttachmentImage[];
  } = {
    from: '',
    to: '',
    subject: '',
    html: '',
    attachments: [],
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

  public withTemplate(_template: string, data?: unknown) {
    const filePath = path
      .join(__dirname, `../mailer/src/templates/${_template}/index.html`)
      .replace('dist\\', '');
    const source = fs.readFileSync(filePath, 'utf-8').toString();
    const template = handlebars.compile(source);
    const htmlToSend = template(data);
    this.options.html = htmlToSend;
    return this;
  }

  public async send(to: string, additionalSets?: AdditionalEmailSettings) {
    this.options.from = this.config.get<string>('MAIL_FROM') as string;
    this.options.to = to;
    this.options.subject = additionalSets.subject
      ? additionalSets.subject
      : 'BAKS.gg';

    this.options.attachments = pickAttachments('logoMain');
    if (additionalSets.attachments?.length) {
      this.options.attachments.push(...additionalSets.attachments)
    }

    try {
      return await this.transport.sendMail(this.options);
    } catch (error) {
      throw new Error(`Email sending failed: ${error.message}`);
    }
  }
}
