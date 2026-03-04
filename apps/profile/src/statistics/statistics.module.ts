import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameEventEntity } from './entities/gameEvent.entity';
import { RedisClient } from '@ws/session/redis/redis.client';
import { GameEventsCollectCron } from './crons/gameEventsCollect.cron';
import { GameEventsRepository } from './repositories/gameEvents.repository';
import { StatisticsService } from './services/statistics.service';

@Module({
    imports: [TypeOrmModule.forFeature([GameEventEntity])],
    providers: [RedisClient,
        GameEventsRepository,
        GameEventsCollectCron,
        StatisticsService

    ],
    exports: [GameEventsRepository, StatisticsService]
})
export class StatisticsModule {};