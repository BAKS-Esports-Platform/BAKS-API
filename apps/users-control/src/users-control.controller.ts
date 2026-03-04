import { JwtGuard } from '@app/common';
import { Permission } from '@app/common/guards/permission.guard';
import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UserSearchDto } from './dto/user-search.dto';
import { UsersControlService } from './users-control.service';
import { UserFindAllDto } from './dto/user-all.dto';

@Controller('control-users')
export class UsersControlController {
  constructor(private readonly usersControlService: UsersControlService) {}

  @Get('find-user')
  @UseGuards(JwtGuard, Permission.options('user-control', 2))
  searchUser(@Query() query: UserSearchDto) {
    return this.usersControlService.searchUser(query);
  }

  @Get('all-users')
  @UseGuards(JwtGuard, Permission.options('user-control', 1))
  findAllUser(@Query() query: UserFindAllDto) {
    return this.usersControlService.findAllUser(query);
  }

  @Put('ban-user/:id')
  @UseGuards(JwtGuard, Permission.options('user-control', 8))
  banUser(@Param('id', ParseIntPipe) id: number) {
    console.log('Here');
    return this.usersControlService.banUser(id);
  }
}
