import { JwtGuard } from '@app/common';
import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { WhitelistCsvDto, WhitelistDto } from './dto/whitelist.dto';
import { ServerWhitelistService } from './server-whitelist.service';
import { PaginationDto } from '@app/common/contracts/pagination';
import { FileStorageExistGuard } from '@app/common/guards/storage-fille-exist.guard';
import { Permission } from '@app/common/guards/permission.guard';
import { ACCESS } from '@app/common/constants/applications-names.const';

@Controller('server/whitelist')
export class ServerWhitelistController {
  constructor(private readonly whitelistService: ServerWhitelistService) {}

  @Get()
  @UseGuards(JwtGuard, Permission.options('servers', ACCESS.get))
  async getAll(@Query() query: PaginationDto) {
    return await this.whitelistService.get_all(query);
  }

  @Post('/add')
  @UseGuards(JwtGuard, Permission.options('servers', ACCESS.post))
  @UseGuards(JwtGuard)
  async run(@Body() data: WhitelistDto) {
    return await this.whitelistService.add(data);
  }

  @Post('/parse-csv')
  @UseGuards(
    JwtGuard,
    Permission.options('servers', ACCESS.manage),
    FileStorageExistGuard,
  )
  async parse_csv(@Body() data: WhitelistCsvDto) {
    return await this.whitelistService.parse_csv(data);
  }

  @Post('/remove')
  @UseGuards(JwtGuard, Permission.options('servers', ACCESS.delete))
  async stop(@Body() data: WhitelistDto) {
    return await this.whitelistService.remove(data);
  }

  @Post('/readd')
  @UseGuards(JwtGuard, Permission.options('servers', ACCESS.post))
  async reAdd() {
    return await this.whitelistService.reAdd();
  }
}
