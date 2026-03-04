import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser, JwtGuard, UserEntity } from '@app/common';
import { FriendlistService } from './friendlist.service';
import { AddFriendDto } from './dto/add-friend.dto';
import {
  BlacklistCheckType,
  BlacklistGuard,
} from '../blacklist/guards/blacklist.guard';
import { RequestGuard } from './guards/request.guard';
import { AcceptDeclineDto } from './dto/accept-decline.dto';
import { FriendlistPagination } from './dto/pagination.dto';
import { CancelDto } from './dto/cancel.dto';

@Controller('friendlist')
export class FriendlistController {
  constructor(private readonly friendlistService: FriendlistService) {}

  @Post()
  @UseGuards(JwtGuard, BlacklistGuard(BlacklistCheckType.cross))
  addPersonToFriendlist(
    @Body() person: AddFriendDto,
    @CurrentUser() user: UserEntity,
  ) {
    return this.friendlistService.addFriend(user, person);
  }

  @Post('accept')
  @HttpCode(200)
  @UseGuards(JwtGuard, RequestGuard)
  acceptFriend(
    @Body() data: AcceptDeclineDto,
    @CurrentUser() user: UserEntity,
  ) {
    return this.friendlistService.acceptRequest(user, data);
  }

  @Post('decline')
  @HttpCode(200)
  @UseGuards(JwtGuard, RequestGuard)
  declineFriend(@Body() data: AcceptDeclineDto) {
    return this.friendlistService.declineRequest(data);
  }

  @Post('cancel')
  @HttpCode(200)
  @UseGuards(JwtGuard)
  cancelFriend(@Body() data: CancelDto, @CurrentUser() user: UserEntity) {
    return this.friendlistService.cancelRequest(user, data);
  }

  @Delete(':id')
  @UseGuards(JwtGuard)
  removePersonFromFriendlist(
    @Param('id') id: string,
    @CurrentUser() user: UserEntity,
  ) {
    return this.friendlistService.deletePersonFromFriendlist(+id, user);
  }

  @Get()
  @UseGuards(JwtGuard)
  getFriendlist(
    @Query() page: FriendlistPagination,
    @CurrentUser() user: UserEntity,
  ) {
    return this.friendlistService.getFriendList(page, user);
  }
}
