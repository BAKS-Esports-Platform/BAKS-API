import { InjectQueue, Process, Processor } from '@nestjs/bull';
import { QueuesEnum } from '../queue/enums/queues.enum';
import { Job, Queue } from 'bull';
import {
  TournamentJobDataType,
  TournamentJobTypeEnum,
  TournamentMathesRunType,
  TournamentQueueAddType,
} from '../queue/services/tournamentMatchesQueue.service';
import { getDifferentDatesMs } from '../utils/getDifferentMs.util';
import { TournamentService } from '../services/tournament.service';
import { TournamentStatusEnum } from '../enums/tournamentStatus.enum';
import { Logger } from '@nestjs/common';
import { TournamentsManager } from '../instances/tournamentsManager';
import { TournamentTypesEnum } from '../enums/tournamentTypes.enum';

@Processor(QueuesEnum.TOURNAMENT_MATCHES_RUN)
export class TournamentGamesProcessor {
  private readonly logger = new Logger(TournamentGamesProcessor.name);

  constructor(
    @InjectQueue(QueuesEnum.TOURNAMENT_MATCHES_RUN)
    private tournamentMatchesQueue: Queue,
    private readonly tournamentsManager: TournamentsManager,
    private readonly tournamentService: TournamentService,
  ) {}

  private async changeTournamentStatus(
    tournament_id: number,
  ): Promise<boolean> {
    this.logger.verbose(
      `Sending request for change status tournament by id: ${tournament_id}`,
    );
    const isStatusChanged = await this.tournamentService.changeTournamentStatus(
      {
        id: tournament_id,
        status: TournamentStatusEnum.on_going,
      },
    );
    if (!isStatusChanged) return false;

    this.logger.verbose(
      `Status for tournament by id: ${tournament_id} was changed`,
    );

    return true;
  }

  private async runMatches(job: Job<TournamentJobDataType>) {
    const { data } = job;

    const runData = data.tournament as TournamentMathesRunType;

    const isStatusChanged = await this.changeTournamentStatus(
      runData.tournament_id,
    );

    if (!isStatusChanged) {
      this.logger.warn(
        `Tournament  by id: ${runData.tournament_id} status not changed!`,
      );
      return await job.retry();
    }

    this.logger.verbose(
      `Tournament  by id: ${runData.tournament_id} status was changed!`,
    );

    await this.tournamentsManager.runInitialMatches(runData.tournament_id);
  }

  @Process()
  async handleJob(job: Job<TournamentJobDataType>) {
    const { data } = job;

    if (data.type === TournamentJobTypeEnum.RUN_MATCHES) {
      this.logger.verbose(
        `Tournament by id: ${data.tournament['tournament_id']} matches start!`,
      );
      await this.runMatches(job);
      return;
    }
    const { id: tournament_id, start_at } =
      data.tournament as TournamentQueueAddType;

    const matchesInfo =
      await this.tournamentService.getTournamentFullInfo(tournament_id);

    if (!matchesInfo) return await job.retry();

    //TODO after added other tournaments change tournamentType in "createInitialGrid"
    const resGrid = await this.tournamentsManager
      .createInitialGrid(matchesInfo, TournamentTypesEnum.SINGLE_ELIMINATION)
      .catch((err) => {
        this.logger.error(
          `Error in create initial grid for tournamen: ${tournament_id}`,
        );
        this.logger.error(err);
        return null;
      });

    if (resGrid === null) return;

    this.logger.verbose(
      `Created initial grid for tournament by id: ${tournament_id}`,
    );

    const rejobData: TournamentJobDataType = {
      type: TournamentJobTypeEnum.RUN_MATCHES,
      tournament: {
        tournament_id,
      },
    };

    const delay = getDifferentDatesMs(start_at);

    await this.tournamentMatchesQueue.add(rejobData, { delay });

    this.logger.verbose(
      `Tournament by id: ${tournament_id} must be runned after ${delay}ms`,
    );
  }
}
