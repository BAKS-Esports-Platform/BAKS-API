import { Body, Controller, Post } from '@nestjs/common';
import { ServersService } from './servers.service';
import { EventPattern, MessagePattern, Payload } from '@nestjs/microservices';
import { WhitelistRpcDto } from './dto/whitelist.dto';
import { GameServerApiService } from './api/game-server/game-server.service';
import { RpcHandlers } from '@app/common';

@Controller()
export class ServersController {
  constructor(
    private readonly serversService: ServersService,
    private readonly gameServer: GameServerApiService,
  ) {}

  @MessagePattern(RpcHandlers.Server.ADD_TO_WHITELIST)
  async add_steam_id(@Payload() data: WhitelistRpcDto) {
    return await this.serversService.add(data);
  }

  @MessagePattern(RpcHandlers.Server.START_SERVER)
  async start_game(@Payload() data: { packIdentity: string }) {
    return await this.serversService.startServer(data);
  }

  // @Post('/test')
  // async start_game_test(@Body() data: { packIdentity: string }) {
  //   return await this.serversService.startServer(data);
  // }

  @EventPattern(RpcHandlers.Server.SERVER_GAME_STOP)
  async stop_game(@Payload() data: { gameServerId: string }) {
    return await this.gameServer.stop(data.gameServerId, false);
  }
}
