import {
  Body,
  Controller,
  Post,
  UseFilters,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { GamesService } from './game.service';
import {
  CurrentUser,
  JwtGuard,
  RpcHandlers,
  RpcValidationFilter,
  TStage,
  UserEntity,
} from '@app/common';
import { EventPattern, MessagePattern, Payload } from '@nestjs/microservices';
import { QueueJobBeginData } from './queue/contracts/queue.contracts';
import { StartTournamentGame } from './services/tournaments/start_game.service';
import { StartTournamentDto } from '../game/dto/start_tournament.dto';
import { GamesActionService } from './game-action.service';
import { CancelGameDto } from './dto/cancel-game.dto';

@Controller('game')
export class GamesController {
  constructor(
    private readonly gamesService: GamesService,
    private readonly startTournamentGame: StartTournamentGame,
    private readonly gameActionService: GamesActionService,
  ) {}

  @Post('start')
  @UseGuards(JwtGuard)
  async start_game(@CurrentUser() user: UserEntity) {
    return await this.gameActionService.startGame(user);
  }

  @Post('cancel')
  @UseGuards(JwtGuard)
  async cancel_game(@CurrentUser() user: UserEntity) {
    return await this.gameActionService.cancelGameSearch(user);
  }

  @Post('tournament-start')
  async tournamentGame(@Body() payload: StartTournamentDto) {
    return await this.startTournamentGame.start_tournament_game(payload);
  }

  @Post('cancel-game')
  async cancelStart(@Body() payload: CancelGameDto) {
    return await this.gameActionService.cancelGameByPack(payload.packId);
  }

  @EventPattern(RpcHandlers.Games.DELETE_PACK_HEAP)
  delete_pack_heap(@Payload() pack: { pack: string }) {
    this.gamesService.deletePackHeap(pack.pack);
  }

  @MessagePattern(RpcHandlers.Games.UPDATE_STAGE)
  async update_stage(
    @Payload() stage: TStage & { pack_id: string; freeMapCount: number },
  ) {
    await this.gamesService.update_stage(stage);
    return true;
  }

  @MessagePattern(RpcHandlers.Games.START_DEBATE)
  async game_begin(@Body() data: QueueJobBeginData) {
    return await this.gamesService.startDebate(data);
  }

  @UseFilters(new RpcValidationFilter())
  @UsePipes(new ValidationPipe({ transform: true }))
  @MessagePattern(RpcHandlers.Games.START_TOURNAMENT_GAME)
  async start_tournament_game(@Payload() payload: StartTournamentDto) {
    return await this.startTournamentGame.start_tournament_game(payload);
  }

  @UseFilters(new RpcValidationFilter())
  @UsePipes(new ValidationPipe({ transform: true }))
  @MessagePattern(RpcHandlers.Games.GAME_CANCELED)
  async cancelStartRpc(@Body() payload: CancelGameDto) {
    return await this.gameActionService.cancelGameByPack(payload.packId);
  }
}
