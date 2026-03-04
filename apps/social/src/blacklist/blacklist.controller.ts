import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser, JwtGuard, UserEntity } from '@app/common';
import { BlacklistCheckType, BlacklistGuard } from './guards/blacklist.guard';
import { BlocklistDto } from './dto/blocklist.dto';
import { BlacklistService } from './blacklist.service';
import { BlacklistPagination } from './dto/pagination.dto';

@Controller('blacklist')
export class BlacklistController {
  constructor(private readonly blacklistService: BlacklistService) {}

  @Post()
  @UseGuards(JwtGuard, BlacklistGuard(BlacklistCheckType.cross))
  addPersonToBlocklist(
    @Body() person: BlocklistDto,
    @CurrentUser() user: UserEntity,
  ) {
    return this.blacklistService.blockPerson(user, person);
  }

  @Delete(':id')
  @UseGuards(JwtGuard)
  removePersonToBlocklist(
    @Param('id') id: string,
    @CurrentUser() user: UserEntity,
  ) {
    return this.blacklistService.unblockPerson(user, +id);
  }

  @Get()
  @UseGuards(JwtGuard)
  getBlocklist(
    @Query() page: BlacklistPagination,
    @CurrentUser() user: UserEntity,
  ) {
    return this.blacklistService.getBlacklist(page, user);
  }
}
