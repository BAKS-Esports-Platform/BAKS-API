import { Controller, Get, Logger } from '@nestjs/common';
import { TournamentMatchesQueueService } from '../../queue/services/tournamentMatchesQueue.service';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { TournamentDataDto } from '../../dto/tournamenData.dto';
import { TournamentStatusEnum } from '../../enums/tournamentStatus.enum';

@Controller()
export class TournamentGamesRmqController {
  private logger = new Logger(TournamentGamesRmqController.name);

  constructor(
    private readonly tournamentGamesQueue: TournamentMatchesQueueService,
  ) {}

  @MessagePattern('tournament_status_changed')
  async tournamentConfirmed(@Payload() data: TournamentDataDto) {
    const resp = {
      status: true,
      message: 'Tournament added to queue for run!',
    };

    try {
      if (data.status === TournamentStatusEnum.confirmed) {
        await this.tournamentGamesQueue.addConfirmedTournamentToQueue(data);
        return resp;
      }

      await this.tournamentGamesQueue.removeTournamentFromQueue(data);
      resp.message = 'Tournament was deleted from queue!';
      return resp;
    } catch (error) {
      this.logger.error(error);
      return {
        status: false,
        message: 'Something went wrong!',
        addInfo: error,
      };
    }
  }
}
