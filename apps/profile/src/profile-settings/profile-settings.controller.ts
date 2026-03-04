import { CurrentUser, JwtGuard, UserEntity } from '@app/common';
import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { UpdateUserSettingDto } from './dto/update-profile-setting.dto';
import { UserSettingsService } from './profile-settings.service';
import { UserPreferenceDto } from './dto/preference.class';

@Controller('profile-settings')
export class UserSettingsController {
  constructor(private readonly userSettingsService: UserSettingsService) {}

  @UseGuards(JwtGuard)
  @Get()
  findAll(@CurrentUser() user: UserEntity) {
    return this.userSettingsService.findPersonal(user);
  }

  @UseGuards(JwtGuard)
  @Patch()
  update(
    @Body() updateUserSettingDto: UpdateUserSettingDto,
    @CurrentUser() user: UserEntity,
  ) {
    return this.userSettingsService.update(user, updateUserSettingDto);
  }

  // @MessagePattern('check_user_exist')
  // async user_exist() {
  //   return true;
  // }

  @Patch('preference')
  @UseGuards(JwtGuard)
  user_preference(
    @Body() config: UserPreferenceDto,
    @CurrentUser() user: UserEntity,
  ) {
    return this.userSettingsService.updatePreference(user, config);
  }
}
