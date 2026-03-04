import {
  LangModule,
  LoggerModule,
  MicroservicesBootstrap,
  registerQueues,
} from '@app/common';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ClientsModule } from '@nestjs/microservices';
import * as Joi from 'joi';
import { MailerController } from './mailer.controller';

import { EmailSenderService } from './email-sender.service';
import { MailerMicroController } from './mailer.microservice';
import { ResetPasswordService } from './services/reset-password.mail.service';
import { WelcomeMailService } from './services/welcome.email.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        MAIL_HOST: Joi.string().required(),
        MAIL_PORT: Joi.string().required(),
        MAIL_USER: Joi.string().required(),
        MAIL_PASSWORD: Joi.string().required(),
        MAIL_FROM: Joi.string().required(),

        DB_HOST: Joi.string().required(),
        DB_PORT: Joi.number().required(),
        DB_USERNAME: Joi.string().required(),
        DB_PASSWORD: Joi.string().required(),
        DB_DATABASE: Joi.string().required(),

        RABBITMQ_URI: Joi.string().required(),
      }),
    }),
    LoggerModule,

    LangModule,
    ClientsModule.registerAsync(
      registerQueues([MicroservicesBootstrap.Names.AUTH_SERVICE]),
    ),
  ],
  controllers: [MailerController, MailerMicroController],
  providers: [EmailSenderService, ResetPasswordService, WelcomeMailService],
})
export class MailerModule {}
