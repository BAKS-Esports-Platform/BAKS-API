import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { RedisClient } from '@ws/session/redis/redis.client';
import { GAME_EVENTS_STREAM_KEY } from '../constants';
import { GameEventType } from '../types/gameEvents.types';
import { GameEventsEnum } from '../entities/gameEvent.entity';
import { GameEventsRepository } from '../repositories/gameEvents.repository';

@Injectable()
export class GameEventsCollectCron {
  private logger = new Logger(this.constructor.name);

  constructor(
    private readonly gameEventsRepo: GameEventsRepository,
    private readonly redis: RedisClient,
  ) {}

  //Every 30 seconds
  @Cron('*/30 * * * * *')
  async collectEvents() {
    const events = await this.redis.redisClient.xread(
      'COUNT',
      '30',
      'BLOCK',
      '5000',
      'STREAMS',
      GAME_EVENTS_STREAM_KEY,
      '0',
    );
    if (events === null) {
      this.logger.verbose('Game events in stream not found!');
      return;
    }

    this.logger.verbose('Events get result: ');
    this.logger.verbose(JSON.stringify(events));

    const mappedEvents = this.mapIncomingEvents(events[0][1]);

    await this.gameEventsRepo.saveEvents(mappedEvents.data);

    if (mappedEvents?.ids) {
      await this.redis.redisClient.xdel(
        GAME_EVENTS_STREAM_KEY,
        ...mappedEvents.ids,
      );
    }
  }

  private mapIncomingEvents(events: [id: string, fields: string[]][]) {
    return events.reduce(
      (ac: { ids: string[]; data: GameEventType[] }, [id, data]) => {
        ac.ids.push(id);
        const event = data[1] as GameEventsEnum;
        const dataStr = data[3];
        ac.data.push({ type: event, ...JSON.parse(dataStr) });
        return ac;
      },
      {
        ids: [],
        data: [],
      },
    );
  }
}
