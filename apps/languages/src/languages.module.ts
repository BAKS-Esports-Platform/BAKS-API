import {
  CSVparser,
  DatabaseModule,
  LangModule,
  LoggerModule,
  MicroservicesBootstrap,
  registerQueues,
} from '@app/common';
import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ClientsModule } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as Joi from 'joi';
import { FileDownloadService } from '../@utils/file-downloader.utils.service';
import { LanguagesEntity } from './entities/languages.entity';
import { LanguagesController } from './languages.controller';
import { LanguagesService } from './languages.service';
import { LanguagesRepository } from './repository/languages.repository';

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

        STORAGE_URL_ADMIN: Joi.string().uri().required(),
        RABBITMQ_URI: Joi.string().required(),
      }),
    }),
    DatabaseModule,
    TypeOrmModule.forFeature([LanguagesEntity]),
    LoggerModule,
    HttpModule,
    ClientsModule.registerAsync(
      registerQueues([
        MicroservicesBootstrap.Names.AUTH_SERVICE,
        MicroservicesBootstrap.Names.STORAGE_SERVICE,
      ]),
    ),
    LangModule,
  ],
  controllers: [LanguagesController],
  providers: [
    FileDownloadService,
    LanguagesService,
    LanguagesRepository,
    CSVparser,
  ],
})
export class LanguagesModule {}
