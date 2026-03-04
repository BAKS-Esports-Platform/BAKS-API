import { PaginationDto } from '@app/common/contracts/pagination';
import { Controller, Get, Query, Body, Post, Param, UseGuards } from '@nestjs/common';
import { HistoryService } from './history.service';
import { UserHistoryDto } from './dto/history-user.dto';
import { JwtGuard } from '@app/common';
import { Permission } from '@app/common/guards/permission.guard';
import { ACCESS } from '@app/common/constants/applications-names.const';

@Controller('history')
export class HistoryController {
  constructor(private readonly historyService: HistoryService) {}

  @UseGuards(JwtGuard, Permission.options('generator', ACCESS.super))
  @Post()
  async create(@Body() body: any) {
    return this.historyService.save(body);
  }

  @Get()
  async findAll(@Query() query: PaginationDto) {
    return this.historyService.findAll(query);
  }

  @Get('user')
  async findUserMatch(@Query() query: UserHistoryDto) {
    return this.historyService.findUserMatchWithOutcome(query);
  }

  @Get('match/:slug')
  async findMatch(@Param('slug') slug: string) {
    return this.historyService.findOne(slug);
  }
}
