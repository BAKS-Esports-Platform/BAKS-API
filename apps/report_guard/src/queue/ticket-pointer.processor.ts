import {
  OnQueueCompleted,
  OnQueueFailed,
  Process,
  Processor,
} from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { ReportGuardEntity } from '../entities/report_guard.entity';
import { ReportGuardService } from '../report_guard.service';

@Processor('ticket-processing')
export class TicketProcesingProcessor {
  constructor(private readonly reportGuardService: ReportGuardService) {}
  protected readonly logger = new Logger(TicketProcesingProcessor.name);
  @Process()
  async handleCalculate(job: Job<Partial<ReportGuardEntity[]>>) {
    return await this.reportGuardService.count_pointReported(job.data);
  }

  @OnQueueFailed()
  onFailed(job: Job, error: any) {
    this.logger.error(
      `Job COUNT INTEGRITY ${job.id} failed with error ${error.message}`,
    );
  }

  @OnQueueCompleted()
  onCompleted(job: Job) {
    this.logger.log(`Job COUNT INTEGRITY ${job.id} completed successfully`);
  }
}
