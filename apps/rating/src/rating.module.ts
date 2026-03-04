import {
  DatabaseModule,
  LangModule,
  LoggerModule,
  UserEntity,
} from '@app/common';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as Joi from 'joi';
import { RatingController } from './rating.controller';
import { RatingService } from './rating.service';

import { RatingEntity } from '@app/common/models/rating.entity';
import { BullModule } from '@nestjs/bull';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SessionModule } from '@ws/session';
import { RatingRpcModule } from './@rpc/rpc.module';
import { RatingRepository } from './repository/rating.repository';
import { NotificationService } from './services/notification.service';
import { MatchResultsProcessor } from './queue/match-result/match-results.processor';
import { IntegrityModule } from './integrity/integrity.module';

@Module({
  imports: [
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
    TypeOrmModule.forFeature([UserEntity, RatingEntity]),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        redis: configService.get('REDIS_URL'),
      }),
    }),
    BullModule.registerQueueAsync({
      name: 'match-results',
    }),
    LoggerModule,
    RatingRpcModule,
    LangModule,
    SessionModule,
    IntegrityModule,
  ],
  controllers: [RatingController],
  providers: [
    RatingService,
    RatingRepository,
    NotificationService,
    MatchResultsProcessor,
  ],
})
export class RatingModule {}
