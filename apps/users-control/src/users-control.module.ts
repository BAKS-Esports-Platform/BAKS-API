import { Module } from '@nestjs/common';
import { UsersControlController } from './users-control.controller';
import { UsersControlService } from './users-control.service';
import * as Joi from 'joi';
import {
  DatabaseModule,
  LangModule,
  LoggerModule,
  UserOrmModule,
} from '@app/common';
import { ConfigModule } from '@nestjs/config';
import { UserControlRPCModule } from './@rpc/rpc.module';
import { AccessPermissionModule } from './acess_permission/access_permission.module';
import { UsersControlRepo } from './repository/access_permission.repository';
@Module({
  imports: [
    LoggerModule,
    UserOrmModule,
    UserControlRPCModule,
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

        PROMOTION_PORT: Joi.number().required(),
        RABBITMQ_URI: Joi.string().required(),
      }),
    }),
    AccessPermissionModule,
  ],
  controllers: [UsersControlController],
  providers: [UsersControlService, UsersControlRepo],
})
export class UsersControlModule {}
