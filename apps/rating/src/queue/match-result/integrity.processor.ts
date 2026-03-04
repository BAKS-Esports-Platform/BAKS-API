import { RatingEntity } from '@app/common/models/rating.entity';
import {
  OnQueueCompleted,
  OnQueueFailed,
  Process,
  Processor,
} from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { IntegrityService } from '../../integrity/integrity.service';
import { IntegrityJob } from '../../interfaces/integtiry-queue.interface';

@Processor('integrity-update')
export class IntegrityProcessor {
  constructor(private readonly integrityService: IntegrityService) {}
  protected readonly logger = new Logger(IntegrityProcessor.name);

  @Process()
  async handleUpdateElo(job: Job<IntegrityJob>): Promise<RatingEntity[]> {
    const integrityToUpdate = this.integrityService.calculateIntegrity(
      job.data,
    );
    return await this.integrityService.update_integrity(integrityToUpdate);
  }

  @OnQueueFailed()
  onFailed(job: Job, error: any) {
    this.logger.error(
      `Job UPDATE INTEGRITY ${job.id} failed with error ${error.message}`,
    );
  }

  @OnQueueCompleted()
  onCompleted(job: Job) {
    this.logger.log(`Job UPDATE INTEGRITY ${job.id} completed successfully`);
  }
}
