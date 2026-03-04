import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtGuard } from '@app/common';
import { ServerService } from './server.service';
import { CreateServerDto, IpDto } from './dto/create-server.dto';
import { Permission } from '@app/common/guards/permission.guard';
import { ACCESS } from '@app/common/constants/applications-names.const';

@Controller('server')
export class ServerController {
  constructor(private readonly serverService: ServerService) {}

  @Post()
  @UseGuards(JwtGuard, Permission.options('servers', ACCESS.post))
  async create(@Body() mode: CreateServerDto) {
    return await this.serverService.create(mode);
  }

  @Get('status')
  @UseGuards(JwtGuard, Permission.options('servers', ACCESS.getRaw))
  async get_status(@Body() ip_data: IpDto) {
    return await this.serverService.get_status(ip_data);
  }

  @Post('delete')
  @UseGuards(JwtGuard, Permission.options('servers', ACCESS.delete))
  @UseGuards(JwtGuard)
  async delete_server(@Body() ip_data: IpDto) {
    return await this.serverService.delete_server(ip_data);
  }
}
