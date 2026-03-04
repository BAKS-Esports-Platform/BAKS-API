import {
  DatabaseModule,
  LangModule,
  LoggerModule,
  UserEntity,
} from '@app/common';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as Joi from 'joi';

import { RatingEntity } from '@app/common/models/rating.entity';
import { BullModule } from '@nestjs/bull';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IntegrityProcessor } from '../queue/match-result/integrity.processor';
import { RatingRepository } from '../repository/rating.repository';
import { IntegrityService } from './integrity.service';
import { IntegrityController } from './integrity.controller';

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
      name: 'integrity-update',
    }),
    LoggerModule,
    LangModule,
  ],
  controllers: [IntegrityController],
  providers: [RatingRepository, IntegrityService, IntegrityProcessor],
})
export class IntegrityModule {}
