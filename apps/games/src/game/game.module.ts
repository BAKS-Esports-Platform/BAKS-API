import { Module } from '@nestjs/common';
import { GamesController } from './game.controller';
import { GamesService } from './game.service';
import { SessionModule } from '@ws/session';
import { SessionGameService } from './services/session.service';
import { QueueModule } from './queue/queue.module';
import { GamesPackModule } from '../@redis/pack.module';
import { QueueController } from './queue/queue.controller';
import { CancelGameService } from './services/games/cancel.game';
import { GameReadyService } from './services/games/ready.game';
import { UpdateStageGameService } from './services/games/update_stage.game';
import { StartTournamentGame } from './services/tournaments/start_game.service';
import { TournamentSessionService } from './services/tournaments/t_session.service';
import { ValidationModule } from './services/games/validation/validation.module';
import { DebateGameService } from './services/games/debate.game';
import { GroupGameService } from './services/games/start.game';
import { GamesRpcModule } from '../@rpc/rpc.module';
import { GamesActionService } from './game-action.service';
import { CancelGameHandlerService } from './services/games/handler/cancel-game.handler';
import { NotificationService } from './services/notification/notification.service';

@Module({
  imports: [
    QueueModule,
    GamesRpcModule,
    SessionModule,
    GamesPackModule,
    ValidationModule,
  ],
  controllers: [GamesController, QueueController],
  providers: [
    SessionGameService,
    GamesService,
    GamesActionService,
    GroupGameService,
    CancelGameService,
    DebateGameService,
    UpdateStageGameService,
    GameReadyService,
    StartTournamentGame,
    TournamentSessionService,
    CancelGameHandlerService,
    NotificationService,
  ],
})
export class GameModule {}
