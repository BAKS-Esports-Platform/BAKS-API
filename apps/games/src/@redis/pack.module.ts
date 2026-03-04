import { Module, OnModuleInit } from '@nestjs/common';
import { PackRedisService } from './pack.service';
import { PackHeapRedisService } from './pack-heap.service';
import { PackCounterRedisService } from './pack-counter.service';
import { RedisTransactionService } from './transaction.service';

@Module({
  providers: [
    PackHeapRedisService,
    PackRedisService,
    PackCounterRedisService,
    RedisTransactionService,
  ],
  exports: [
    PackHeapRedisService,
    PackRedisService,
    PackCounterRedisService,
    RedisTransactionService,
  ],
})
export class GamesPackModule implements OnModuleInit {
  constructor(private readonly counter: PackCounterRedisService) {}
  async onModuleInit() {
    const counter = await this.counter.getPackId();
    if (!counter) {
      await this.counter.initPackId();
    }
  }
}
