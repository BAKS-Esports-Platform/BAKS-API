import {
  DatabaseModule,
  LangModule,
  LoggerModule,
  UserOrmModule,
} from '@app/common';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';
import { ProfileRpcModule } from './@rpc/rpc.module';
import { GenProfileController } from './dev-profile-generator/dev-profile-generator.controller';
import { GenProfileService } from './dev-profile-generator/dev-profile-generator.service';
import { UserSettingsModule } from './profile-settings/profile-settings.module';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';
import { ProfileUserRepository } from './repository/profile-user.repository';
import { ScheduleModule } from '@nestjs/schedule';
import { StatisticsModule } from './statistics/statistics.module';

@Module({
  imports: [
    StatisticsModule,
    ScheduleModule.forRoot(),
    UserSettingsModule,
    LoggerModule,
    UserOrmModule,
    ProfileRpcModule,
    LangModule,
    DatabaseModule,
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        DB_HOST: Joi.string().required(),
        DB_PORT: Joi.number().required(),
        DB_USERNAME: Joi.string().required(),
        DB_PASSWORD: Joi.string().required(),
        DB_DATABASE: Joi.string().required(),

        PROFILE_PORT: Joi.number().required(),
        RABBITMQ_URI: Joi.string().required(),
      }),
    }),
  ],
  controllers: [ProfileController, GenProfileController],
  providers: [
    ProfileService,
    GenProfileService,
    ProfileRpcModule,
    ProfileUserRepository,
  ],
})
export class ProfileModule {}
