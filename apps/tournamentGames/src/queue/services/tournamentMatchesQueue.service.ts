import { InjectQueue } from '@nestjs/bull';
import { Injectable, Logger } from '@nestjs/common';
import { Job, Queue } from 'bull';
import { QueuesEnum } from '../enums/queues.enum';
import { getDifferentDatesMs } from '../../utils/getDifferentMs.util';
import { TournamentStatusEnum } from '../../enums/tournamentStatus.enum';

export enum TournamentJobTypeEnum {
  REGISTRATION_ENDED = 'registration_ended',
  RUN_MATCHES = 'run_matches',
}

export type TournamentMathesRunType = {
  tournament_id: number;
};
export type TournamentQueueAddType = {
  start_at: string;
  end_registration: string;
  id: number;
  status: TournamentStatusEnum;
};

export type TournamentJobDataType = {
  type: TournamentJobTypeEnum;
  tournament: TournamentQueueAddType | TournamentMathesRunType;
};

@Injectable()
export class TournamentMatchesQueueService {
  private readonly logger = new Logger(TournamentMatchesQueueService.name);

  constructor(
    @InjectQueue(QueuesEnum.TOURNAMENT_MATCHES_RUN)
    private tournamentMatchesQueue: Queue,
  ) {}

  async removeTournamentFromQueue(
    tournament: TournamentQueueAddType,
  ): Promise<boolean> {
    const { id: tournament_id } = tournament;

    const jobs = await this.tournamentMatchesQueue.getJobs([
      'delayed',
      'active',
      'waiting',
    ]);

    const tournamentJob = jobs.find(
      (el) =>
        (el?.data?.tournament?.['id'] ||
          el?.data?.tournament?.['tournament_id']) == tournament_id,
    );

    if (!tournamentJob) {
      this.logger.warn(
        `Tournament by id: ${tournament_id} in queue not found!`,
      );
      return false;
    }

    await tournamentJob.remove();
    this.logger.verbose(
      `Tournament by id: ${tournament_id} was deleted from queue!`,
    );
  }

  private hasJob(
    tournament_id: string | number,
    jobs: Array<Job<TournamentJobDataType>>,
  ): boolean {
    const hasJob = jobs.some(
      (el) =>
        (el?.data?.tournament?.['id'] ||
          el?.data?.tournament?.['tournament_id']) === tournament_id,
    );

    if (hasJob) {
      this.logger.verbose(
        `Tournament by id: ${tournament_id} already exists in queue!`,
      );
    }

    return hasJob;
  }

  async addConfirmedTournamentToQueue(tournament: TournamentQueueAddType) {
    const queueData: TournamentJobDataType = {
      tournament,
      type: TournamentJobTypeEnum.REGISTRATION_ENDED,
    };

    const jobs = await this.tournamentMatchesQueue.getJobs([
      'delayed',
      'active',
      'waiting',
    ]);

    if (this.hasJob(tournament.id, jobs)) return;

    const delay = getDifferentDatesMs(tournament.end_registration);

    await this.tournamentMatchesQueue.add(queueData, {
      delay: delay > 0 ? delay : undefined,
      removeOnComplete: true,
    });

    this.logger.verbose(
      `Tournament by id: ${tournament.id} was added with ms: ${delay} to run`,
    );
  }
}
