import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IEmailService, Mailer } from '../contracts/email-services.interface';
import { Nodemailer } from '../nodemailer/mailer.class';
import * as moment from 'moment';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { MailerTopics } from '@app/common/data-types/enums/mail-theme.enum';
import { pickAttachments } from '../@utils/attach-image-mail.utils';

@Injectable()
export class ResetPasswordService
  implements IEmailService<(typeof MailerTopics)['RESET_PASS']>
{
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

  async execute(context: Mailer.ProfileContext) {
    const lang = I18nContext.current()?.lang ?? context.lang;
    const data = {
      email_title: this.i18nService.t('recover_password.mail.email_title', {
        lang,
      }),
      header_text: this.i18nService.t('recover_password.mail.header_text', {
        lang,
      }),
      welcome_message: this.i18nService.t(
        'recover_password.mail.welcome_message',
        {
          lang,
        },
      ),
      content_heading: this.i18nService.t(
        'recover_password.mail.content_heading',
        {
          lang,
        },
      ),
      paragraph_context: this.i18nService.t(
        'recover_password.mail.paragraph_text',
        {
          lang,
        },
      ),
      action_url: `${this.fe_link}/reset-password?token=${context.token}`,
      button_text: this.i18nService.t('recover_password.mail.button_text', {
        lang,
      }),
      rights_reserved: this.i18nService.t(
        'recover_password.mail.rights_reserved',
        {
          lang,
        },
      ),

      year: moment().format('YYYY'),
    };
    await this.mail.withTemplate('recover_password', data).send(context.email, {
      subject: 'Recover Password',
      attachments: pickAttachments('securityImage'),
    });
    return {
      status: true,
      message: this.i18nService.t('messages.NEWS_SUBSCRIBE', {
        lang: lang,
      }),
    };
  }
}
