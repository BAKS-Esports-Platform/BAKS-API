import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { GameServerTokenService } from './token.service';
import { AddToken, RemoveToken } from './dto/create-token.dto';
import { JwtGuard } from '@app/common';
import { Permission } from '@app/common/guards/permission.guard';
import { ACCESS } from '@app/common/constants/applications-names.const';

@Controller('server/server-token')
export class GameServerTokenController {
  constructor(private readonly tokenService: GameServerTokenService) {}

  @Post('add')
  @UseGuards(JwtGuard, Permission.options('system', ACCESS.super))
  async add_token(@Body() data: AddToken) {
    return await this.tokenService.add_token(data);
  }

  @Post('remove')
  @UseGuards(JwtGuard, Permission.options('system', ACCESS.super))
  async remove_token(@Body() data: RemoveToken) {
    return await this.tokenService.remove_token(data);
  }
}
