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
import { TeamPlayerEntity } from './entities/members.entity';
import { TeamEntity } from './entities/team.entity';
import { MembersService } from './members.service';
import { MembersRepo } from './repository/members.repository';
import { TeamRepo } from './repository/team.repository';
import { TeamController } from './team.controller';
import { TeamService } from './team.service';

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
    TypeOrmModule.forFeature([TeamEntity, TeamPlayerEntity]),
    LoggerModule,
    ClientsModule.registerAsync(
      registerQueues([
        MicroservicesBootstrap.Names.AUTH_SERVICE,
        MicroservicesBootstrap.Names.TOURNAMENT_SERVICE,
      ]),
    ),
    LangModule,
  ],
  controllers: [TeamController],
  providers: [TeamService, MembersService, TeamRepo, MembersRepo],
})
export class TeamModule {}
