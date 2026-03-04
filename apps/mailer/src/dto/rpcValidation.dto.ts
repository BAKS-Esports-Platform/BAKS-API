import {
  EmailServiceType,
  MailerTopics,
} from '@app/common/data-types/enums/mail-theme.enum';
import { Type } from 'class-transformer';
import { IsEnum, ValidateNested } from 'class-validator';
import { Mailer } from '../contracts/email-services.interface';

export class SendMailDto {
  @IsEnum(MailerTopics)
  topic: EmailServiceType;

  @ValidateNested()
  @Type((opts) => {
    const { topic } = opts.object as SendMailDto;
    return Mailer.ContextTypeMap[topic];
  })
  context: Mailer.Core | Mailer.ProfileContext | Mailer.TransactionContext;
}
