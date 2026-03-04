import { Module } from '@nestjs/common';
import * as Joi from 'joi';
import { DatabaseModule, LoggerModule, UserOrmModule } from '@app/common';
import { ConfigModule } from '@nestjs/config';
import { BlacklistModule } from './blacklist/blacklist.module';
import { FriendlistModule } from './friendlist/friendlist.module';
import { SocialController } from './social.controller';
import { RequestsModule } from './requests/requests.module';

@Module({
  imports: [
    LoggerModule,
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        DB_HOST: Joi.string().required(),
        DB_PORT: Joi.number().required(),
        DB_USERNAME: Joi.string().required(),
        DB_PASSWORD: Joi.string().required(),
        DB_DATABASE: Joi.string().required(),

        RABBITMQ_URI: Joi.string().required(),
      }),
    }),
    DatabaseModule,
    BlacklistModule,
    FriendlistModule,
    RequestsModule,
  ],
  controllers: [SocialController],
})
export class SocialModule {}
