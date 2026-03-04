import { Body, Controller, Post, UseGuards, Get, Query } from '@nestjs/common';
import { JwtGuard } from '@app/common';
import { RunGameServerDto } from './dto/run-server.dto';
import { GameServerApiService } from './game-server.service';
import { StopGameDto } from './dto/stop-server.dto';
import { PaginationDto } from '@app/common/contracts/pagination';
import { RunGameServerCompetitiveDto } from './dto/run-competitive.dto';

@Controller('server/game-server')
export class GameServerController {
  constructor(private readonly gameServerService: GameServerApiService) {}

  @Post('/run')
  @UseGuards(JwtGuard)
  async run(@Body() config: RunGameServerDto) {
    return await this.gameServerService.run(config);
  }

  @Post('/run-competitive')
  @UseGuards(JwtGuard)
  async run_competitive(@Body() config: RunGameServerCompetitiveDto) {
    return await this.gameServerService.runCompetitive(config);
  }

  @Post('/stop')
  @UseGuards(JwtGuard)
  async stop(@Body() server: StopGameDto) {
    return await this.gameServerService.stop(server.server_id);
  }

  @Post('/stop-competitive')
  @UseGuards(JwtGuard)
  async stop_competitive(@Body() server: StopGameDto) {
    return await this.gameServerService.stop(server.server_id, false);
  }

  @Get()
  async get_games(@Query() query: PaginationDto) {
    return await this.gameServerService.get_games(query);
  }
}
