import { MicroservicesBootstrap, registerQueues } from '@app/common';
import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import {
  TournamentBracketFormatGroup,
  TournamentBracketFormatPlayOff,
  TournamentCompetitiveDutyFormat,
  TournamentGames,
  TournamentRegularGamesGroup,
  TournamentRegularGamesPlayoff,
  TournamentServerRegion,
  TournamentSettingsEntity,
} from './entities/tournament-settings.entity';
import {
  TournamentBracketFormatGroupRepoisitory,
  TournamentBracketFormatPlayOffRepoisitory,
  TournamentCompetitiveDutyFormatRepoisitory,
  TournamentGamesRepoisitory,
  TournamentRegularGamesGroupRepoisitory,
  TournamentRegularGamesPlayoffRepoisitory,
  TournamentServerRegionRepoisitory,
  TournamentSettingsRepoisitory,
} from './repository/tournament-settings.repository';
import { TournamentBusinessCoreService } from './tournament-business-core.service';
import { TournamentBusinessController } from './tournament-business.controller';
import { TournamentBusinessService } from './tournament-business.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TournamentSettingsEntity,
      TournamentGames,
      TournamentCompetitiveDutyFormat,
      TournamentCompetitiveDutyFormat,
      TournamentRegularGamesGroup,
      TournamentRegularGamesPlayoff,
      TournamentServerRegion,
      TournamentBracketFormatGroup,
      TournamentBracketFormatPlayOff,
    ]),
    LoggerModule,
    ClientsModule.registerAsync(
      registerQueues([MicroservicesBootstrap.Names.AUTH_SERVICE]),
    ),
  ],
  controllers: [TournamentBusinessController],
  providers: [
    TournamentBusinessService,
    TournamentBusinessCoreService,
    TournamentSettingsRepoisitory,
    TournamentGamesRepoisitory,
    TournamentServerRegionRepoisitory,
    TournamentCompetitiveDutyFormatRepoisitory,
    TournamentRegularGamesGroupRepoisitory,
    TournamentRegularGamesPlayoffRepoisitory,
    TournamentBracketFormatGroupRepoisitory,
    TournamentBracketFormatPlayOffRepoisitory,
  ],
  exports: [TournamentBusinessService],
})
export class TournamentBusinessModule {}
