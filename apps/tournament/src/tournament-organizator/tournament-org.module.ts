import {
  CSVparser,
  LangModule,
  MicroservicesBootstrap,
  registerQueues,
} from '@app/common';
import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import { TournamentsEntity } from '../entities/tournament.entity';
import { TournamentsRepository } from '../repository/tournament.repository';
import { AdminTourOrgController } from './admin-tour-org/admin-tour-org.controller';
import { AdminTourOrgService } from './admin-tour-org/admin-tour-org.service';
import { TournamentOrgAdminEntity } from './entities/tournament-org-admins.entity';
import { TournamentOrganizatorEntity } from './entities/tournament-org.entity';
import { TournamentOrgAdmRepo } from './repository/tournament-org-adm.repository';
import { TournamentOrganizatorRepoisitory } from './repository/tournament-org.repository';
import { TournOrgAdminService } from './tournament-org-admin.service';
import { TournamentOrganizatorController } from './tournament-org.controller';
import { TournamentOrganizatorService } from './tournament-org.service';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature([
      TournamentOrganizatorEntity,
      TournamentsEntity,
      TournamentOrgAdminEntity,
    ]),
    LoggerModule,
    ClientsModule.registerAsync(
      registerQueues([MicroservicesBootstrap.Names.AUTH_SERVICE]),
    ),
    LangModule,
  ],
  controllers: [TournamentOrganizatorController, AdminTourOrgController],
  providers: [
    TournamentOrganizatorService,
    TournOrgAdminService,
    AdminTourOrgService,
    TournamentOrganizatorRepoisitory,
    TournamentOrgAdmRepo,
    TournamentsRepository,
    CSVparser,
  ],
  exports: [TournamentOrganizatorService, AdminTourOrgService],
})
export class TournamentOrganizatorModule {}
