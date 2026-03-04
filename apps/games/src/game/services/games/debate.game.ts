import { Injectable } from '@nestjs/common';
import { Queue } from 'bull';
import { InjectQueue } from '@nestjs/bull';
import { GameContainersEnum } from '@ws/session';
import { QueueJobBeginData } from '../../queue/contracts/queue.contracts';
import { QUEUE_DELAY } from '../../queue/@constants/queue.constants';

@Injectable()
export class DebateGameService {
  constructor(
    @InjectQueue(GameContainersEnum.begin) public debateQueue: Queue,
  ) {}

  public async startDebate(data: QueueJobBeginData, delay = QUEUE_DELAY) {
    if (data.stage !== 1) {
      const previous_job = `${data.pack}:${data.stage - 1}`;
      const job = await this.debateQueue.getJob(previous_job);
      if (job) {
        await job.remove();
      }
    }
    await this.debateQueue.add(data, {
      delay: delay,
      removeOnComplete: true,
      jobId: `${data.pack}:${data.stage}`,
    });
    return { status: true, start: new Date() };
  }

  public async startJobFromJob(data: QueueJobBeginData, delay = QUEUE_DELAY) {
    await this.debateQueue.add(data, {
      delay: delay,
      removeOnComplete: true,
      jobId: `${data.pack}:${data.stage}`,
    });
  }
}
