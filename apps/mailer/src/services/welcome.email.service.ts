import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IEmailService, Mailer } from '../contracts/email-services.interface';
import { Nodemailer } from '../nodemailer/mailer.class';
import * as moment from 'moment';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { MailerTopics } from '@app/common/data-types/enums/mail-theme.enum';

@Injectable()
export class WelcomeMailService
  implements IEmailService<(typeof MailerTopics)['WELCOME']> {
  private mail: Nodemailer;
  private fe_link: string;

  constructor(
    private configService: ConfigService,
    private readonly i18nService: I18nService,
  ) {
    this.mail = new Nodemailer(this.configService);
    this.fe_link =
      this.configService.get<string>('FE_LINK') ?? 'https://baks.gg';
  }

  async execute(context: Mailer.Core) {
    const lang = I18nContext.current()?.lang ?? 'en';
    const data = {
      header_text: this.i18nService.t('welcome.header_text', {
        lang: lang,
      }),
      welcome_message: this.i18nService.t('welcome.welcome_message', {
        lang: lang,
      }),
      content_heading: this.i18nService.t('welcome.content_heading', {
        lang: lang,
      }),
      action_url: 'https://baks.gg',
      button_text: this.i18nService.t('welcome.button_text', {
        lang: lang,
      }),
      content_text: this.i18nService.t('welcome.content_text', {
        lang: lang,
      }),
      footer_text: this.i18nService.t('welcome.footer_text', {
        lang: lang,
      }),
      rights_reserved: this.i18nService.t('welcome.rights_reserved', {
        lang: lang,
      }),
      year: moment().format('YYYY'),
    };
    
    await this.mail.withTemplate('welcome', data).send(context.email, {
      subject: 'Welcome',
    });

    return {
      status: true,
      message: this.i18nService.t('messages.NEWS_SUBSCRIBE', {
        lang: lang,
      }),
    };
  }
}
