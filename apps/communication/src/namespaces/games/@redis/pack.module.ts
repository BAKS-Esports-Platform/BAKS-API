import { Module } from '@nestjs/common';
import { PackRedisService } from './pack.service';
import { PackHeapRedisService } from './pack-heap.service';
import { ServerRedisService } from './server.service';
import { CompetitiveStatService } from './competitive_stat.service';

@Module({
  providers: [
    PackRedisService,
    PackHeapRedisService,
    ServerRedisService,
    CompetitiveStatService,
  ],
  exports: [
    PackRedisService,
    PackHeapRedisService,
    ServerRedisService,
    CompetitiveStatService,
  ],
})
export class GamesPackModule {}
