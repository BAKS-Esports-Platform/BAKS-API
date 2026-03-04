import {
  DatabaseModule,
  LangModule,
  LoggerModule,
  MicroservicesBootstrap,
  registerQueues,
} from '@app/common';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ClientsModule } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as Joi from 'joi';
import { StorageAdminController } from './admin/storage-admin.controller';
import { StorageAdminService } from './admin/storage-admin.service';
import { StorageEntity } from './entities/storage.entity';
import { StorageRepository } from './repository/storage.repository';
import { StorageController } from './storage.controller';
import { StorageService } from './storage.service';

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
    TypeOrmModule.forFeature([StorageEntity]),
    LoggerModule,
    ClientsModule.registerAsync(
      registerQueues([
        MicroservicesBootstrap.Names.AUTH_SERVICE,
        MicroservicesBootstrap.Names.PROFILE_SERVICE,
        MicroservicesBootstrap.Names.TOURNAMENT_SERVICE,
        MicroservicesBootstrap.Names.TEAM_SERVICE,
      ]),
    ),
    LangModule,
  ],
  controllers: [StorageController, StorageAdminController],
  providers: [StorageAdminService, StorageService, StorageRepository],
})
export class StorageModule {}
