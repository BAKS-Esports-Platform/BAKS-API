import {
  CurrentUser,
  JwtGuard,
  RpcValidationLogFilter,
  UserEntity,
} from '@app/common';
import {
  Controller,
  Get,
  Param,
  Query,
  UseFilters,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { UpdateStorageDto } from './dto/update-profile-storage.dto';
import { FriendsPaginationDto } from './dto/user-friends-pagination.dto';
import { ProfileService } from './profile.service';
import { SearchPaginationDto } from './dto/search.dto';
import { StatisticsService } from './statistics/services/statistics.service';

@Controller('profile')
export class ProfileController {
  constructor(
    private readonly profileService: ProfileService,
    private readonly statisticsService: StatisticsService,
  ) {}

  @Get('profile-passport/:slug')
  @UseGuards(JwtGuard)
  get_user_auth(@Param('slug') slug: string, @CurrentUser() user: UserEntity) {
    return this.profileService.findUserSlug(slug, user);
  }

  @Get('info/:slug')
  async get_user(@Param('slug') slug: string) {
    const user = await this.profileService.findUserSlug(slug);
    const statAggs = await this.statisticsService.getStatisticsAggs(
      user.steam_id,
    );
    user.statistics = statAggs;
    return user;
  }

  @Get('search')
  @UseGuards(JwtGuard)
  search_users(
    @Query() query: SearchPaginationDto,
    @CurrentUser() user: UserEntity,
  ) {
    return this.profileService.findUserLike(query, user);
  }

  @UsePipes(new ValidationPipe({ transform: true }))
  @UseFilters(new RpcValidationLogFilter())
  @EventPattern('update_storage_user')
  async update_avatar(@Payload() storage: UpdateStorageDto) {
    return await this.profileService.update_storage(storage);
  }

  @Get('friends/:slug')
  get_user_friends(
    @Param('slug') slug: string,
    @Query() query: FriendsPaginationDto,
  ) {
    return this.profileService.findUserSlugFriends(slug, query);
  }
}
