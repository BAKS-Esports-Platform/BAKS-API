import {
  DatabaseModule,
  LoggerModule,
  MicroservicesBootstrap,
  registerQueues,
} from '@app/common';
import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RedisClient } from '@ws/session/redis/redis.client';
import { TournamentsGamesHttpController } from './controllers/http/tournamentGamesHttp.controller';
import { TournamentGamesRmqController } from './controllers/rmq/tournamentGamesRmq.controller';
import { TournamentGamesEntity } from './entities/tournamentGames.entity';
import { TournamentsCommonService } from './instances/tournamentsCommon.service';
import { TournamentsManager } from './instances/tournamentsManager';
import { TournamentGamesProcessor } from './processors/tournamentGames.processor';
import { BullQueueModule } from './queue/bullQueue.module';
import { TournamentMatchesQueueService } from './queue/services/tournamentMatchesQueue.service';
import { TournamentGamesRepository } from './repositories/tournamentGames.repository';
import { GameRunService } from './services/gameRun.service';
import { RedisGameEventsService } from './services/redisGameEvents.service';
import { RedisSubscriberService } from './services/redisSubscriber.service';
import { TeamsService } from './services/teams.service';
import { TournamentService } from './services/tournament.service';
import { TournamentGamesService } from './services/tournamentGames.service';
import { UsersService } from './services/users.service';

@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        redis: config.getOrThrow('REDIS_URL'),
      }),
    }),
    BullQueueModule,
    LoggerModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    DatabaseModule,
    TypeOrmModule.forFeature([TournamentGamesEntity]),
    ClientsModule.registerAsync(
      registerQueues([
        MicroservicesBootstrap.Names.AUTH_SERVICE,
        MicroservicesBootstrap.Names.TOURNAMENT_SERVICE,
        MicroservicesBootstrap.Names.GAME_SERVICE,
        MicroservicesBootstrap.Names.TEAM_SERVICE,
      ]),
    ),
  ],
  providers: [
    TournamentGamesService,
    TournamentGamesRepository,
    GameRunService,
    TournamentGamesProcessor,
    RedisClient,
    RedisSubscriberService,
    RedisGameEventsService,
    TournamentMatchesQueueService,
    TournamentsManager,
    TournamentService,
    TournamentsCommonService,
    UsersService,
    TeamsService,
  ],
  controllers: [TournamentGamesRmqController, TournamentsGamesHttpController],
})
export class TournamentGamesModule {}
