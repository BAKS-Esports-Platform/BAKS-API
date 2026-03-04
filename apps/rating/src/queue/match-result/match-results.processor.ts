import {
  OnQueueCompleted,
  OnQueueFailed,
  Process,
  Processor,
} from '@nestjs/bull';
import { Job } from 'bull';
import { Logger } from '@nestjs/common';
import { RatingService } from '../../rating.service';
import { CalculateEloParams } from '../../dto/calculate.dto';
import { RatingEntity } from '@app/common/models/rating.entity';

@Processor('match-results')
export class MatchResultsProcessor {
  constructor(private readonly ratingService: RatingService) {}
  protected readonly logger = new Logger(MatchResultsProcessor.name);

  @Process()
  async handleUpdateElo(job: Job<CalculateEloParams>): Promise<RatingEntity[]> {
    return await this.ratingService.updateElo(job.data);
  }

  @OnQueueFailed()
  onFailed(job: Job, error: any) {
    this.logger.error(
      `Job MATCH RESULT ${job.id} failed with error ${error.message}`,
    );
  }

  @OnQueueCompleted()
  onCompleted(job: Job) {
    this.logger.log(`Job MATCH RESULT ${job.id} completed successfully`);
  }
}
