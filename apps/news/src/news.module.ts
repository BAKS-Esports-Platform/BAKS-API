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
import { NewsCategoryModule } from './categories/news-category.module';
import { NewsEntity } from './entities/news.entity';
import { NewsGamesModule } from './games/news-games.module';
import { NewsAdminService } from './news-admin.service';
import { NewsController } from './news.controller';
import { NewsRepoisitory } from './news.repository';
import { NewsService } from './news.service';

@Module({
  imports: [
    DatabaseModule,
    TypeOrmModule.forFeature([NewsEntity]),
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        DB_HOST: Joi.string().required(),
        DB_PORT: Joi.number().required(),
        DB_USERNAME: Joi.string().required(),
        DB_PASSWORD: Joi.string().required(),
        DB_DATABASE: Joi.string().required(),

        NEWS_PORT: Joi.number().required(),
        RABBITMQ_URI: Joi.string().required(),
      }),
    }),
    LoggerModule,
    NewsCategoryModule,
    NewsGamesModule,
    ClientsModule.registerAsync(
      registerQueues([MicroservicesBootstrap.Names.AUTH_SERVICE]),
    ),
    LangModule,
  ],
  controllers: [NewsController],
  providers: [NewsService, NewsAdminService, NewsRepoisitory],
})
export class NewsModule {}
