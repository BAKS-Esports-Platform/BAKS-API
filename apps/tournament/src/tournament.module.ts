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
import { AdminTourController } from './admin-tournament/admin-tournament.controller';
import { adminTourService } from './admin-tournament/admin-tournament.service';
import { TournamentController } from './controllers/tournament.controller';
import { ParticipantEntity } from './entities/participant.entity';
import { TournamentsEntity } from './entities/tournament.entity';
import { ParticipantRepository } from './repository/participants.repository';
import { TournamentsRepository } from './repository/tournament.repository';
import { ParticipantService } from './services/participants.service';
import { TournamentService } from './services/tournament.service';
import { TournamentGamesService } from './services/tournamentGames.service';
import { TournamentSettingsEntity } from './tournament-business/entities/tournament-settings.entity';
import { TournamentSettingsRepoisitory } from './tournament-business/repository/tournament-settings.repository';
import { TournamentBusinessModule } from './tournament-business/tournament-business.module';
import { TournamentOrganizatorEntity } from './tournament-organizator/entities/tournament-org.entity';
import { TournamentOrganizatorRepoisitory } from './tournament-organizator/repository/tournament-org.repository';
import { TournamentOrganizatorModule } from './tournament-organizator/tournament-org.module';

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
    TournamentOrganizatorModule,
    TypeOrmModule.forFeature([
      TournamentsEntity,
      ParticipantEntity,
      TournamentSettingsEntity,
      TournamentOrganizatorEntity,
    ]),
    TournamentBusinessModule,
    LoggerModule,
    ClientsModule.registerAsync(
      registerQueues([
        MicroservicesBootstrap.Names.AUTH_SERVICE,
        MicroservicesBootstrap.Names.TEAM_SERVICE,
        MicroservicesBootstrap.Names.TOURNAMENT_GAMES_SERVICE,
      ]),
    ),
    LangModule,
  ],
  controllers: [TournamentController, AdminTourController],
  providers: [
    adminTourService,
    TournamentService,
    ParticipantService,
    TournamentsRepository,
    ParticipantRepository,
    TournamentOrganizatorRepoisitory,
    TournamentSettingsRepoisitory,
    TournamentGamesService,
  ],
})
export class TournamentModule {}
