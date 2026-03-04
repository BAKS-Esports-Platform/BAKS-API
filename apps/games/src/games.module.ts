import { Module } from '@nestjs/common';
import { LoggerModule } from '@app/common';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';
import { GameModule } from './game/game.module';
import { GameServerModule } from './game-server/game-server.module';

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

        COOKIE_DOMAIN: Joi.string().required(),
        TOURNAMENT_ACCEPT_DELAY: Joi.string().required(),
        RABBITMQ_URI: Joi.string().required(),

        RABBITMQ_EXTERNAL_URI: Joi.string().required(),
        REDIS_URL: Joi.string().required(),
        READY_PACK_COUNT: Joi.string().required(),
      }),
    }),
    GameModule,
    GameServerModule,
  ],
  controllers: [],
  providers: [],
})
export class GamesModule {}
