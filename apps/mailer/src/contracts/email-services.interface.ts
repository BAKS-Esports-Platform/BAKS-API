import {
  EmailServiceType,
  MailerTopics,
} from '@app/common/data-types/enums/mail-theme.enum';
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export namespace Mailer {
  export class Core {
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsOptional()
    nickname?: string;

    @IsString()
    @IsOptional()
    lang: string;
  }
  export class TransactionContext extends Core {
    currency: string;
    amount: string;

    @IsString()
    @IsNotEmpty()
    declare lang: string;
  }
  export class ProfileContext extends Core {
    @IsString()
    @IsNotEmpty()
    token: string;

    @IsString()
    @IsNotEmpty()
    declare lang: string;
  }

  export interface EmailMethodContextMap {
    [MailerTopics.RESET_PASS]: { execute: ProfileContext };
    [MailerTopics.VALIDATE_MAIL]: { execute: ProfileContext };
    [MailerTopics.WELCOME]: { execute: Core };
  }

  export type ContextOf<T extends EmailServiceType> =
    EmailMethodContextMap[T]['execute'];

  export const ContextTypeMap: {
    [K in EmailServiceType]: new () => ContextOf<K>;
  } = {
    [MailerTopics.RESET_PASS]: ProfileContext,
    [MailerTopics.VALIDATE_MAIL]: ProfileContext,
    [MailerTopics.WELCOME]: Core,
  };
}

export interface IEmailService<T extends EmailServiceType> {
  execute(ctx: Mailer.EmailMethodContextMap[T]['execute']);
}

export type MailerTopicsMap = {
  [K in EmailServiceType]: IEmailService<K>;
};
