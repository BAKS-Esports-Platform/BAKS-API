import { Module } from '@nestjs/common';
import { HistoryController } from './history.controller';
import {
  DatabaseModule,
  LangModule,
  LoggerModule,
  MicroservicesBootstrap,
  registerQueues,
  UserOrmModule,
} from '@app/common';
import { HistoryService } from './history.service';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';
import { HistoryRepoisitory } from './repository/history.repository';
import { UserRepoisitory } from './repository/user.repository';
import { HistoryRpcController } from './historyRpc.controller';
import { ClientsModule } from '@nestjs/microservices';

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
    LoggerModule,
    DatabaseModule,
    UserOrmModule,
    LangModule,
    ClientsModule.registerAsync(
      registerQueues([MicroservicesBootstrap.Names.AUTH_SERVICE]),
    ),
  ],
  controllers: [HistoryController, HistoryRpcController],
  providers: [HistoryService, HistoryRepoisitory, UserRepoisitory],
})
export class HistoryModule {}
